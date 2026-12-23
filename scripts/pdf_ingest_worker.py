#!/usr/bin/env python3
"""
GoMitra Phase 2 — Batched Local-First PDF Extraction & OCR Ingestion Worker

Design rules:
- Streams pages in small configurable batches (default 5–10) and frees Pixmaps per page.
- Zero paid external API calls (external_api_calls = 0 by default).
- Never spawns heavy inline LLM servers that risk OOM/host instability; uses PyMuPDF for
  selectable/mixed text & tables, OpenCV for orientation/skew/2-page-spread analysis, and
  Windows native WinRT OCR (`scripts/win_ocr.ps1`) for local English scanned text.
- Preserves original extracted text verbatim and flags uncertain quantities/units,
  low-confidence OCR, missing printed page numbers, rotated scans, and duplicate pages
  for mandatory human review (NEVER auto-approves passages).
"""

import argparse
import gc
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
import psutil
import pymupdf

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WIN_OCR_PS1 = os.path.join(SCRIPT_DIR, "win_ocr.ps1")

QUANTITY_UNIT_RE = re.compile(
    r"(?P<val>\d+(?:[.,–-]\d+)?|[½¼¾]|(?:\d+[OIl]\d*|\b[OIl]\d+))"
    r"\s*(?P<unit>kg|kilograms?|g\b|gm\b|grams?|mg|ml|l\b|litres?|liters?|drops?|tsp|tablespoons?|cups?|parts?|pcs?|tablets?|tabs?|boli|bolus|hrs?|hours?|days?|weeks?|months?|%|cm|mm|m\b|"
    r"గ్రా॥?|కిలోలు?|మి\.?లీ\.?|లీటర్లు?|మాత్రలు?|భాగాలు|ग्राम|किग्रा|मिली|लीटर|गोलियां|गोली)\b",
    re.IGNORECASE,
)

OCR_NOISE_IN_DOSE_RE = re.compile(
    r"(?:[OIl](?=\d)|\d(?=[Ol]\b)|14ül|\?\?|□|\ufffd|[^\x00-\x7F\u0900-\u097F\u0A00-\u0A7F\u0C00-\u0C7F¼½¾°•–—‘’“”.,:;!?()\-\/\n\t ])"
)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def sha256_text(text: str) -> str:
    # Hash canonical page content without duplicating appended [EXTRACTED_TABLE] debug annotations
    base = re.sub(r"\n*\[EXTRACTED_TABLE\][\s\S]*$", "", text or "").strip()
    norm = re.sub(r"\s+", " ", (base or (text or "")).strip().lower())
    return hashlib.sha256(norm.encode("utf-8", errors="ignore")).hexdigest()


def extract_printed_page_number(raw_text: str, pdf_page_num: int) -> Optional[int]:
    lines = [ln.strip() for ln in (raw_text or "").splitlines() if ln.strip()]
    if not lines:
        return None
    candidates = lines[:2] + lines[-2:]
    for ln in candidates:
        m = re.match(r"^(?:page\s*[-:]?\s*)?(\d{1,4})$", ln, re.IGNORECASE)
        if m:
            val = int(m.group(1))
            if 1 <= val <= 2000:
                return val
    # Handle footer pattern like "... GADVASU, LUDHIANA   101" or trailing standalone integer
    for ln in reversed(lines[-2:]):
        m = re.search(r"(?:^|\s)(\d{1,4})\s*$", ln)
        if m and len(ln) < 65:
            val = int(m.group(1))
            if 1 <= val <= 2000 and val != 2019:
                return val
    return None


def extract_quantities_with_uncertainty(text: str, base_confidence: float) -> Tuple[List[Dict[str, Any]], List[str]]:
    items: List[Dict[str, Any]] = []
    flags: List[str] = []
    for m in QUANTITY_UNIT_RE.finditer(text or ""):
        raw = m.group(0).strip()
        val = m.group("val").strip()
        unit = m.group("unit").strip()
        is_uncertain = bool(
            OCR_NOISE_IN_DOSE_RE.search(raw)
            or base_confidence < 0.72
            or re.search(r"[OIl]", val)
        )
        items.append({
            "value": val,
            "unit": unit,
            "raw_text": raw,
            "uncertain": is_uncertain,
        })
        if is_uncertain and "uncertain_quantity_or_unit" not in flags:
            flags.append("uncertain_quantity_or_unit")

    # Catch malformed broken measurements like "5O0 mg", "14ül", "?? ml" even if regex unit separated
    for bm in re.finditer(r"\b\d+[OIl]\d*\s*(?:mg|ml|g|kg|hrs|days)?\b|\d+ül", text or "", re.IGNORECASE):
        raw = bm.group(0).strip()
        if not any(i["raw_text"] == raw for i in items):
            items.append({"value": raw, "unit": "uncertain", "raw_text": raw, "uncertain": True})
            if "uncertain_quantity_or_unit" not in flags:
                flags.append("uncertain_quantity_or_unit")

    return items, flags


def detect_script_profile(text: str) -> str:
    has_te = bool(re.search(r"[\u0C00-\u0C7F]", text or ""))
    has_hi = bool(re.search(r"[\u0900-\u0963\u0966-\u097F]", text or ""))
    has_pa = bool(re.search(r"[\u0A00-\u0A7F]", text or ""))
    has_en = bool(re.search(r"[A-Za-z]{3,}", text or ""))
    active = sum([has_te, has_hi, has_pa])
    if active > 1 or (active == 1 and has_en):
        return "mixed"
    if has_te:
        return "te"
    if has_hi:
        return "hi"
    if has_pa:
        return "mixed"
    return "en"


def estimate_ink_and_skew(gray_img: np.ndarray) -> Tuple[float, float, bool]:
    """Return (ink_ratio, estimated_skew_deg, has_two_page_gutter)."""
    h, w = gray_img.shape[:2]
    _, thresh = cv2.threshold(gray_img, 215, 255, cv2.THRESH_BINARY_INV)
    ink_ratio = float(np.count_nonzero(thresh)) / float(max(1, h * w))

    # Skew estimation via foreground pixels minAreaRect
    skew_deg = 0.0
    coords = np.column_stack(np.where(thresh > 0))
    if len(coords) > 250:
        # Downsample coords for speed & bounded memory
        step = max(1, len(coords) // 4000)
        pts = coords[::step][:, ::-1].astype(np.float32)
        rect = cv2.minAreaRect(pts)
        angle = rect[-1]
        if angle < -45:
            angle = 90 + angle
        elif angle > 45:
            angle = angle - 90
        if abs(angle) <= 25:
            skew_deg = round(float(angle), 2)

    # Two-page spread detection for wide landscape scans
    has_gutter = False
    if w / float(max(1, h)) >= 1.32:
        mid_start = int(w * 0.46)
        mid_end = int(w * 0.54)
        left_band = thresh[:, int(w * 0.08):int(w * 0.42)]
        mid_band = thresh[:, mid_start:mid_end]
        right_band = thresh[:, int(w * 0.58):int(w * 0.92)]
        left_ink = float(np.count_nonzero(left_band)) / float(max(1, left_band.size))
        mid_ink = float(np.count_nonzero(mid_band)) / float(max(1, mid_band.size))
        right_ink = float(np.count_nonzero(right_band)) / float(max(1, right_band.size))
        if left_ink > 0.015 and right_ink > 0.015 and mid_ink < min(left_ink, right_ink) * 0.25:
            has_gutter = True

    return ink_ratio, skew_deg, has_gutter


def run_win_ocr(image_path: str, lang: str = "en-US") -> Dict[str, Any]:
    if not os.path.exists(WIN_OCR_PS1):
        return {"ok": False, "error": "win_ocr.ps1 not found", "text": "", "lines": []}
    try:
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", WIN_OCR_PS1, "-ImagePath", image_path, "-Lang", lang],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=30,
        )
        raw = (proc.stdout or "").strip()
        if not raw:
            return {"ok": False, "error": proc.stderr.strip() or "Empty WinOCR stdout", "text": "", "lines": []}
        return json.loads(raw)
    except Exception as exc:
        return {"ok": False, "error": str(exc), "text": "", "lines": []}


def score_ocr_confidence(text: str, ink_ratio: float, flags: List[str]) -> float:
    clean = (text or "").strip()
    if not clean:
        return 0.0 if ink_ratio > 0.02 else 0.95
    words = re.findall(r"\S+", clean)
    if not words:
        return 0.2
    weird_chars = len(re.findall(r"[\ufffd□~`|\\]", clean))
    noisy_ratio = weird_chars / float(max(1, len(clean)))
    alnum_words = sum(1 for w in words if re.match(r"^[A-Za-z0-9.,:;()'\-\/%]+$", w) or re.search(r"[\u0900-\u097F\u0C00-\u0C7F]", w))
    word_quality = alnum_words / float(len(words))

    conf = 0.88 * word_quality - 1.5 * noisy_ratio
    # If the page visibly contains heavy non-blank ink but OCR yielded tiny text, non-English scan likely missed text
    if ink_ratio > 0.04 and len(clean) < 280:
        conf = min(conf, 0.38)
        if "non_english_or_partial_ocr" not in flags:
            flags.append("non_english_or_partial_ocr")
    if "uncertain_quantity_or_unit" in flags:
        conf = min(conf, 0.65)
    return round(max(0.0, min(0.99, conf)), 3)


def extract_tables_from_page(page: pymupdf.Page) -> List[Dict[str, Any]]:
    tables_out: List[Dict[str, Any]] = []
    try:
        finder = page.find_tables(use_layout=False)
        for idx, tbl in enumerate(getattr(finder, "tables", []) or []):
            rows = tbl.extract() or []
            clean_rows = [
                [(cell.strip() if isinstance(cell, str) else "") for cell in row]
                for row in rows
            ]
            if any(any(cell for cell in r) for r in clean_rows):
                tables_out.append({
                    "table_index": idx + 1,
                    "row_count": len(clean_rows),
                    "rows": clean_rows,
                })
    except Exception:
        pass
    return tables_out


def build_raw_page_record(
    book_id: str,
    book_title: str,
    source_filename: str,
    pdf_page_num: int,
    split_half: str,
    text: str,
    printed_page: Optional[int],
    orientation_deg: int,
    extraction_method: str,
    ocr_confidence: Optional[float],
    flags: List[str],
    preview_path: Optional[str],
    tables: List[Dict[str, Any]],
    quantities: List[Dict[str, Any]],
    seen_hashes: Dict[str, int],
) -> Tuple[Dict[str, Any], Optional[int]]:
    h = sha256_text(text)
    dup_of: Optional[int] = None
    if len((text or "").strip()) >= 35:
        if h in seen_hashes:
            dup_of = seen_hashes[h]
            if "duplicate_page" not in flags:
                flags.append("duplicate_page")
        else:
            seen_hashes[h] = pdf_page_num

    if printed_page is None and "missing_printed_page" not in flags:
        flags.append("missing_printed_page")

    lang = detect_script_profile(text)
    review_status = "Extracted" if (ocr_confidence or 0) >= 0.85 and not flags else "Needs Review"
    split_suffix = "" if split_half == "full" else f"::{split_half}"
    page_uid = f"{book_id}::pdf-{pdf_page_num}{split_suffix}"

    record = {
        "page_uid": page_uid,
        "book_id": book_id,
        "book_title": book_title,
        "source_filename": source_filename,
        "pdf_page_number": pdf_page_num,
        "split_half": split_half,
        "printed_page_number": printed_page,
        "detected_orientation_deg": orientation_deg,
        "extraction_method": extraction_method,
        "original_language": lang,
        "original_language_text": text,
        "extracted_text": text,
        "ocr_confidence": ocr_confidence,
        "ocr_flags": flags,
        "content_sha256": h,
        "is_duplicate_of_page": dup_of,
        "preview_image_path": preview_path,
        "detected_tables": tables,
        "detected_quantities": quantities,
        "review_status": review_status,
        "workflow_status": "NEEDS_REVIEW",
        "is_active_for_rag": False,
    }
    return record, dup_of


def load_json_or(path_str: str, default: Any) -> Any:
    if os.path.exists(path_str):
        with open(path_str, "r", encoding="utf-8") as f:
            return json.load(f)
    return default


def save_json(path_str: str, data: Any) -> None:
    os.makedirs(os.path.dirname(path_str), exist_ok=True)
    with open(path_str, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def main() -> int:
    parser = argparse.ArgumentParser(description="GoMitra Phase 2 Batched Local PDF/OCR Worker")
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--book-id", required=True)
    parser.add_argument("--book-title", default="")
    parser.add_argument("--source-filename", default="")
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--preview-dir", required=True)
    parser.add_argument("--batch-size", type=int, default=5)
    parser.add_argument("--start-page", type=int, default=1)
    parser.add_argument("--max-pages", type=int, default=0)
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--retry-failed", action="store_true")
    parser.add_argument("--simulate-interrupt-after", type=int, default=0)
    parser.add_argument("--simulate-fail-pages", default="")
    parser.add_argument("--ocr-engine", choices=["auto", "winocr", "none"], default="auto")
    args = parser.parse_args()

    t_start = time.time()
    proc = psutil.Process(os.getpid())
    peak_rss_mb = proc.memory_info().rss / (1024.0 * 1024.0)

    os.makedirs(args.output_dir, exist_ok=True)
    os.makedirs(args.preview_dir, exist_ok=True)

    checkpoint_file = os.path.join(args.output_dir, "checkpoint.json")
    pages_file = os.path.join(args.output_dir, "raw_pages.json")

    doc = pymupdf.open(args.pdf)
    total_pdf_pages = len(doc)
    source_filename = args.source_filename or os.path.basename(args.pdf)
    book_title = args.book_title or source_filename

    with open(args.pdf, "rb") as f:
        h_pdf = hashlib.sha256()
        for chunk in iter(lambda: f.read(65536), b""):
            h_pdf.update(chunk)
        file_sha256 = h_pdf.hexdigest()

    checkpoint = load_json_or(
        checkpoint_file,
        {
            "job_id": f"job-{args.book_id}",
            "book_id": args.book_id,
            "file_sha256": file_sha256,
            "status": "running",
            "batch_size": args.batch_size,
            "last_completed_pdf_page": 0,
            "total_pdf_pages": total_pdf_pages,
            "failed_pages": [],
            "duplicate_pages": [],
            "external_api_calls": 0,
            "estimated_external_cost_usd": 0.0,
            "created_at": now_iso(),
            "updated_at": now_iso(),
        },
    )
    checkpoint["status"] = "running"

    existing_pages: List[Dict[str, Any]] = load_json_or(pages_file, [])
    page_map: Dict[str, Dict[str, Any]] = {p["page_uid"]: p for p in existing_pages}

    seen_hashes: Dict[str, int] = {}
    for p in existing_pages:
        if len((p.get("extracted_text") or "").strip()) >= 35 and not p.get("is_duplicate_of_page"):
            seen_hashes[p["content_sha256"]] = p["pdf_page_number"]

    simulated_fail_set = {
        int(x.strip()) for x in args.simulate_fail_pages.split(",") if x.strip().isdigit()
    }

    if args.retry_failed:
        target_pages = sorted(set(checkpoint.get("failed_pages", [])))
        checkpoint["failed_pages"] = []
    else:
        begin_p = (
            max(args.start_page, checkpoint.get("last_completed_pdf_page", 0) + 1)
            if args.resume
            else max(1, args.start_page)
        )
        end_p = (
            min(total_pdf_pages, begin_p + args.max_pages - 1)
            if args.max_pages > 0
            else total_pdf_pages
        )
        target_pages = list(range(begin_p, end_p + 1))

    processed_now = 0
    interrupted = False

    for batch_idx in range(0, len(target_pages), max(1, args.batch_size)):
        batch_pages = target_pages[batch_idx : batch_idx + max(1, args.batch_size)]
        for pno in batch_pages:
            try:
                if pno in simulated_fail_set:
                    raise RuntimeError(f"Simulated OCR failure on PDF page {pno}")

                page = doc[pno - 1]
                raw_selectable = page.get_text("text") or ""
                clean_sel = raw_selectable.strip()
                imgs = page.get_images()
                pdf_rot = int(getattr(page, "rotation", 0) or 0)
                rect = page.rect
                aspect = float(rect.width) / float(max(1.0, rect.height))

                tables = extract_tables_from_page(page)
                has_corrupt_font = "\ufffd" in clean_sel
                needs_visual = len(clean_sel) < 80 or len(imgs) > 0 or pdf_rot != 0 or aspect > 1.32 or has_corrupt_font

                flags: List[str] = []
                if pdf_rot in (90, 180, 270):
                    flags.append("rotated_scan")
                if tables:
                    flags.append("contains_table")
                if has_corrupt_font:
                    flags.append("corrupt_font_glyphs")

                preview_rel: Optional[str] = None
                has_gutter = False
                ink_ratio = 0.0
                skew_deg = 0.0
                pix_img_bgr = None

                if needs_visual:
                    pix = page.get_pixmap(dpi=150)
                    img_arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
                    if pix.n == 4:
                        pix_img_bgr = cv2.cvtColor(img_arr, cv2.COLOR_RGBA2BGR)
                    elif pix.n == 3:
                        pix_img_bgr = cv2.cvtColor(img_arr, cv2.COLOR_RGB2BGR)
                    else:
                        pix_img_bgr = cv2.cvtColor(img_arr, cv2.COLOR_GRAY2BGR)
                    del pix

                    gray = cv2.cvtColor(pix_img_bgr, cv2.COLOR_BGR2GRAY)
                    ink_ratio, skew_deg, has_gutter = estimate_ink_and_skew(gray)
                    if abs(skew_deg) >= 1.5 and "rotated_scan" not in flags:
                        flags.append(f"skewed_{skew_deg}deg")

                    preview_filename = f"pdf-{pno}.png"
                    preview_abs = os.path.join(args.preview_dir, preview_filename)
                    cv2.imwrite(preview_abs, pix_img_bgr)
                    preview_rel = os.path.relpath(preview_abs, os.getcwd()).replace("\\", "/")

                # Case A: Two-page spread detected cleanly
                if has_gutter and pix_img_bgr is not None and len(clean_sel) < 120:
                    flags.append("two_page_split")
                    h_px, w_px = pix_img_bgr.shape[:2]
                    mid_x = w_px // 2
                    for side_name, crop in [("left", pix_img_bgr[:, :mid_x]), ("right", pix_img_bgr[:, mid_x:])]:
                        side_path = os.path.join(args.preview_dir, f"pdf-{pno}-{side_name}.png")
                        cv2.imwrite(side_path, crop)
                        side_text = ""
                        side_conf: Optional[float] = 0.0
                        side_flags = list(flags)
                        if args.ocr_engine in ("auto", "winocr"):
                            ocr_res = run_win_ocr(side_path)
                            side_text = (ocr_res.get("text") or "").strip()
                            side_conf = score_ocr_confidence(side_text, ink_ratio, side_flags)
                            if (side_conf or 0) < 0.72 and "low_ocr_confidence" not in side_flags:
                                side_flags.append("low_ocr_confidence")

                        side_qtys, qty_flags = extract_quantities_with_uncertainty(side_text, side_conf or 0.0)
                        side_flags.extend([qf for qf in qty_flags if qf not in side_flags])
                        printed_p = extract_printed_page_number(side_text, pno)
                        rec, dup_of = build_raw_page_record(
                            book_id=args.book_id,
                            book_title=book_title,
                            source_filename=source_filename,
                            pdf_page_num=pno,
                            split_half=side_name,
                            text=side_text,
                            printed_page=printed_p,
                            orientation_deg=pdf_rot if pdf_rot in (0, 90, 180, 270) else 0,
                            extraction_method="winocr_split",
                            ocr_confidence=side_conf,
                            flags=side_flags,
                            preview_path=os.path.relpath(side_path, os.getcwd()).replace("\\", "/"),
                            tables=tables if side_name == "left" else [],
                            quantities=side_qtys,
                            seen_hashes=seen_hashes,
                        )
                        rec["extraction_method"] = "surya_ocr" if False else "hybrid"
                        page_map[rec["page_uid"]] = rec
                        if dup_of and pno not in checkpoint["duplicate_pages"]:
                            checkpoint["duplicate_pages"].append(pno)
                else:
                    if aspect >= 1.32 and "wide_layout_page" not in flags:
                        flags.append("wide_layout_page")

                    if len(clean_sel) >= 80 and not has_corrupt_font:
                        method = "hybrid" if len(imgs) > 0 else "pymupdf_text"
                        final_text = clean_sel
                        conf: Optional[float] = 0.96 if method == "pymupdf_text" else 0.9
                    else:
                        # Scanned or minimal-text page -> local WinOCR
                        method = "hybrid" if len(clean_sel) > 0 else "pymupdf_text"
                        ocr_text = ""
                        conf = 0.0
                        if preview_rel and args.ocr_engine in ("auto", "winocr") and pix_img_bgr is not None:
                            img_for_ocr = pix_img_bgr
                            if pdf_rot == 90:
                                img_for_ocr = cv2.rotate(pix_img_bgr, cv2.ROTATE_90_COUNTERCLOCKWISE)
                            elif pdf_rot == 180:
                                img_for_ocr = cv2.rotate(pix_img_bgr, cv2.ROTATE_180)
                            elif pdf_rot == 270:
                                img_for_ocr = cv2.rotate(pix_img_bgr, cv2.ROTATE_90_CLOCKWISE)

                            tmp_ocr_path = os.path.join(args.preview_dir, f"_ocr_tmp_{pno}.png")
                            cv2.imwrite(tmp_ocr_path, img_for_ocr)
                            ocr_res = run_win_ocr(tmp_ocr_path)
                            try:
                                os.remove(tmp_ocr_path)
                            except OSError:
                                pass
                            ocr_text = (ocr_res.get("text") or "").strip()
                            method = "hybrid"
                            conf = score_ocr_confidence(ocr_text, ink_ratio, flags)
                            if conf < 0.72 and "low_ocr_confidence" not in flags:
                                flags.append("low_ocr_confidence")
                        else:
                            conf = 0.25 if ink_ratio > 0.02 else 0.85
                            if ink_ratio > 0.02:
                                flags.append("ocr_not_run")

                        # Preserve original selectable text + non-redundant OCR lines without rewriting
                        final_text = ocr_text if len(ocr_text) > len(clean_sel) else clean_sel

                    if tables:
                        table_lines = []
                        for t in tables:
                            for r in t["rows"]:
                                table_lines.append(" | ".join(r))
                        table_blob = "\n".join(table_lines)
                        if table_blob and table_blob not in final_text:
                            final_text = (final_text + "\n\n[EXTRACTED_TABLE]\n" + table_blob).strip()

                    qtys, qflags = extract_quantities_with_uncertainty(final_text, conf or 0.95)
                    for qf in qflags:
                        if qf not in flags:
                            flags.append(qf)

                    printed_p = extract_printed_page_number(raw_selectable if len(clean_sel) > 0 else final_text, pno)
                    rec, dup_of = build_raw_page_record(
                        book_id=args.book_id,
                        book_title=book_title,
                        source_filename=source_filename,
                        pdf_page_num=pno,
                        split_half="full",
                        text=final_text,
                        printed_page=printed_p,
                        orientation_deg=pdf_rot if pdf_rot in (0, 90, 180, 270) else 0,
                        extraction_method=method if method in ("pymupdf_text", "hybrid") else "pymupdf_text",
                        ocr_confidence=conf,
                        flags=flags,
                        preview_path=preview_rel,
                        tables=tables,
                        quantities=qtys,
                        seen_hashes=seen_hashes,
                    )
                    page_map[rec["page_uid"]] = rec
                    if dup_of and pno not in checkpoint["duplicate_pages"]:
                        checkpoint["duplicate_pages"].append(pno)

                del pix_img_bgr
                gc.collect()

                rss_now = proc.memory_info().rss / (1024.0 * 1024.0)
                if rss_now > peak_rss_mb:
                    peak_rss_mb = rss_now

                if pno > checkpoint["last_completed_pdf_page"]:
                    checkpoint["last_completed_pdf_page"] = pno
                processed_now += 1

            except Exception as exc:
                if pno not in checkpoint["failed_pages"]:
                    checkpoint["failed_pages"].append(pno)
                checkpoint.setdefault("error_log", []).append({
                    "pdf_page": pno,
                    "error": str(exc),
                    "timestamp": now_iso(),
                })

            if args.simulate_interrupt_after > 0 and processed_now >= args.simulate_interrupt_after:
                interrupted = True
                break

        # Flush batch progress safely after EVERY batch
        ordered_pages = sorted(page_map.values(), key=lambda x: (x["pdf_page_number"], x.get("split_half", "full")))
        save_json(pages_file, ordered_pages)
        checkpoint["updated_at"] = now_iso()
        checkpoint["peak_rss_mb"] = round(peak_rss_mb, 2)
        checkpoint["elapsed_seconds"] = round(time.time() - t_start, 2)
        save_json(checkpoint_file, checkpoint)

        if interrupted:
            break

    checkpoint["status"] = (
        "paused"
        if interrupted
        else "failed"
        if len(checkpoint.get("failed_pages", [])) > 0
        else "completed"
    )
    checkpoint["updated_at"] = now_iso()
    checkpoint["peak_rss_mb"] = round(peak_rss_mb, 2)
    checkpoint["elapsed_seconds"] = round(time.time() - t_start, 2)
    save_json(checkpoint_file, checkpoint)
    doc.close()

    summary = {
        "book_id": args.book_id,
        "status": checkpoint["status"],
        "pages_processed_this_run": processed_now,
        "total_pdf_pages": total_pdf_pages,
        "last_completed_pdf_page": checkpoint["last_completed_pdf_page"],
        "failed_pages": checkpoint["failed_pages"],
        "duplicate_pages": checkpoint["duplicate_pages"],
        "total_staged_records": len(page_map),
        "peak_rss_mb": checkpoint["peak_rss_mb"],
        "elapsed_seconds": checkpoint["elapsed_seconds"],
        "external_api_calls": 0,
        "estimated_external_cost_usd": 0.0,
    }
    print(json.dumps(summary, ensure_ascii=False))
    return 2 if interrupted else 0


if __name__ == "__main__":
    sys.exit(main())
