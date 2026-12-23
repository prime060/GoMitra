import assert from 'assert';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { ingestPdfBatchToRegistry } from '../src/lib/library/ingestion-manager';
import { loadMultiBookRegistry, queryApprovedLibraryPassages } from '../src/lib/library/multi-book-registry';
import { SEED_CHUNKS } from '../src/lib/data/seed-book';
import { evaluateRagRequest } from '../src/lib/ai/rag';

const TEMP_DIR = path.join(process.cwd(), 'data', 'library', '_phase2_test_tmp');
const TEST_PDF = path.join(TEMP_DIR, 'synthetic-p2-test.pdf');
const TEST_REGISTRY = path.join(TEMP_DIR, 'test-registry.json');
const TEST_STAGING = path.join(TEMP_DIR, 'staging');
const TEST_PREVIEWS = path.join(TEMP_DIR, 'previews');

function runCheck(name: string, fn: () => void) {
  fn();
  console.log(`[PASS] ${name}`);
}

console.log('=== GOMITRA MULTI-BOOK PHASE 2 INGESTION WORKER TEST SUITE ===\n');

// Clean fresh temp workspace
fs.rmSync(TEMP_DIR, { recursive: true, force: true });
fs.mkdirSync(TEMP_DIR, { recursive: true });

// Generate clean synthetic 6-page PDF exercising selectable, scanned image, mixed, rotated, duplicate, and uncertain unit pages
execFileSync(
  'python',
  [
    '-c',
    `
import pymupdf
from PIL import Image, ImageDraw
import io, os

doc = pymupdf.open()

# Page 1: Selectable text + table + printed page 12 + exact units
p1 = doc.new_page(width=595, height=842)
p1.insert_text((50, 60), "Chapter 1: Indigenous Cow Indigestion Management\\nGive Dry Ginger 30 g and Ajwain 25 g twice daily for 3 days.\\nRule out tympany first.", fontsize=12)
# Draw table grid on page 1
shape = p1.new_shape()
x0, y0, cw, rh = 50, 150, 160, 26
rows = [["Herb", "Dose", "Duration"], ["Dry Ginger", "30 g", "3 days"], ["Turmeric", "10 ml", "5 days"]]
for r_idx, row in enumerate(rows):
    for c_idx, val in enumerate(row):
        rect = pymupdf.Rect(x0 + c_idx*cw, y0 + r_idx*rh, x0 + (c_idx+1)*cw, y0 + (r_idx+1)*rh)
        shape.draw_rect(rect)
        p1.insert_text((rect.x0 + 6, rect.y0 + 17), val, fontsize=11)
shape.finish(color=(0,0,0), width=1)
shape.commit()
p1.insert_text((290, 810), "12", fontsize=11)

# Page 2: Pure scanned raster image (0 selectable characters)
p2 = doc.new_page(width=595, height=842)
img = Image.new("RGB", (900, 1200), "white")
draw = ImageDraw.Draw(img)
draw.text((70, 90), "SCANNED DAIRY CARE RECORD\\nTurmeric 15 g with Sesame Oil 100 ml for external coat care.\\n15", fill="black")
buf = io.BytesIO()
img.save(buf, format="PNG")
p2.insert_image(p2.rect, stream=buf.getvalue())

# Page 3: Mixed text + embedded image + missing printed page + uncertain units ("5O0 mg" OCR typo)
p3 = doc.new_page(width=595, height=842)
p3.insert_text((50, 60), "Mixed Lecture Note\\nGive herbal bolus 5O0 mg once daily.", fontsize=12)
p3.insert_image(pymupdf.Rect(50, 140, 250, 260), stream=buf.getvalue())

# Page 4: Rotated 90 degrees page
p4 = doc.new_page(width=595, height=842)
p4.insert_text((50, 80), "Rotated Reference Sheet — Deworming neem leaves 50 g once.\\n4", fontsize=12)
p4.set_rotation(90)

# Page 5: Exact duplicate of Page 1
p5 = doc.new_page(width=595, height=842)
p5.insert_text((50, 60), "Chapter 1: Indigenous Cow Indigestion Management\\nGive Dry Ginger 30 g and Ajwain 25 g twice daily for 3 days.\\nRule out tympany first.", fontsize=12)
s5 = p5.new_shape()
for r_idx, row in enumerate(rows):
    for c_idx, val in enumerate(row):
        rect = pymupdf.Rect(x0 + c_idx*cw, y0 + r_idx*rh, x0 + (c_idx+1)*cw, y0 + (r_idx+1)*rh)
        s5.draw_rect(rect)
        p5.insert_text((rect.x0 + 6, rect.y0 + 17), val, fontsize=11)
s5.finish(color=(0,0,0), width=1)
s5.commit()
p5.insert_text((290, 810), "12", fontsize=11)

# Page 6: Tail check page
p6 = doc.new_page(width=595, height=842)
p6.insert_text((50, 60), "Clean calf shed bedding daily with lime wash 200 g.", fontsize=12)
p6.insert_text((290, 810), "16", fontsize=11)

doc.save(r"${TEST_PDF.replace(/\\/g, '\\\\')}")
doc.close()
`,
  ],
  { stdio: 'inherit' }
);

let firstRunReport: ReturnType<typeof ingestPdfBatchToRegistry>['report'];
let resumedState: ReturnType<typeof ingestPdfBatchToRegistry>['state'];

runCheck('1–9. Batched ingestion, interruption at p.2, resume through p.6, and simulated failure retry on p.4', () => {
  // Phase A: Simulated interruption after 2 pages (batchSize=2) with simulated fail on p.4 later
  const step1 = ingestPdfBatchToRegistry({
    pdfPath: TEST_PDF,
    bookId: 'book-p2-synthetic',
    title: 'Synthetic Veterinary Test Manual',
    author: 'GoMitra QA',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow'],
    topics: ['Test Diagnostics'],
    sourceType: 'mixed',
    batchSize: 2,
    simulateInterruptAfter: 2,
    registryFilePath: TEST_REGISTRY,
    stagingBaseDir: TEST_STAGING,
    previewBaseDir: TEST_PREVIEWS,
  });

  assert.strictEqual(step1.report.interrupted, true, 'Expected clean exit code 2 simulated interruption');
  assert.strictEqual(step1.report.jobStatus, 'paused');
  assert.strictEqual(step1.report.lastCompletedPdfPage, 2);

  // Phase B: Resume from checkpoint (pages 3–6), simulating failure on page 4
  const step2 = ingestPdfBatchToRegistry({
    pdfPath: TEST_PDF,
    bookId: 'book-p2-synthetic',
    title: 'Synthetic Veterinary Test Manual',
    author: 'GoMitra QA',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow'],
    topics: ['Test Diagnostics'],
    sourceType: 'mixed',
    batchSize: 2,
    resume: true,
    simulateFailPages: [4],
    registryFilePath: TEST_REGISTRY,
    stagingBaseDir: TEST_STAGING,
    previewBaseDir: TEST_PREVIEWS,
  });

  assert.strictEqual(step2.report.jobStatus, 'failed', 'Failed page 4 must be tracked cleanly');
  assert.deepStrictEqual(step2.report.failedPages, [4]);

  // Phase C: Retry failed pages ONLY (retryFailed=true)
  const step3 = ingestPdfBatchToRegistry({
    pdfPath: TEST_PDF,
    bookId: 'book-p2-synthetic',
    title: 'Synthetic Veterinary Test Manual',
    author: 'GoMitra QA',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow'],
    topics: ['Test Diagnostics'],
    sourceType: 'mixed',
    batchSize: 2,
    retryFailed: true,
    registryFilePath: TEST_REGISTRY,
    stagingBaseDir: TEST_STAGING,
    previewBaseDir: TEST_PREVIEWS,
  });

  firstRunReport = step3.report;
  resumedState = step3.state;
  assert.strictEqual(step3.report.jobStatus, 'completed');
  assert.deepStrictEqual(step3.report.failedPages, []);
  assert.strictEqual(step3.report.pagesProcessedThisRun, 1, 'Retry must process ONLY the 1 failed page');
  assert.strictEqual(step3.report.externalApiCalls, 0);
  assert.strictEqual(step3.report.estimatedExternalCostUsd, 0);
});

runCheck('10. Selectable text, scanned OCR + preview, mixed page, rotated scan, printed page, tables & uncertain units verified', () => {
  const byPdfPage = new Map(firstRunReport.rawPages.map(p => [p.pdf_page_number, p]));

  const rp1 = byPdfPage.get(1)!;
  assert.strictEqual(rp1.extraction_method, 'pymupdf_text');
  assert.strictEqual(rp1.printed_page_number, 12);
  assert(rp1.ocr_flags.includes('contains_table'), 'Table must be detected on p.1');
  assert((rp1.detected_tables || []).length >= 1, 'Structured table rows preserved');
  assert(rp1.extracted_text.includes('30 g') && rp1.extracted_text.includes('25 g'), 'Original quantities preserved');

  const rp2 = byPdfPage.get(2)!;
  assert(rp2.preview_image_path && fs.existsSync(path.join(process.cwd(), rp2.preview_image_path)), 'Scanned preview PNG generated');
  assert(rp2.extracted_text.length > 0, 'Windows WinOCR extracted scanned raster text');

  const rp3 = byPdfPage.get(3)!;
  assert.strictEqual(rp3.extraction_method, 'hybrid', 'Mixed page uses hybrid mode');
  assert.strictEqual(rp3.printed_page_number, null, 'Missing printed page recorded as null');
  assert(rp3.ocr_flags.includes('missing_printed_page'));
  assert(rp3.ocr_flags.includes('uncertain_quantity_or_unit'), 'Broken "5O0 mg" quantity must be flagged uncertain');
  assert(rp3.extracted_text.includes('5O0 mg'), 'Uncertain text must never be silently rewritten');

  const rp4 = byPdfPage.get(4)!;
  assert.strictEqual(rp4.detected_orientation_deg, 90);
  assert(rp4.ocr_flags.includes('rotated_scan'));

  const rp5 = byPdfPage.get(5)!;
  assert.strictEqual(rp5.is_duplicate_of_page, 1, 'SHA-256 duplicate of page 1 caught on page 5');
  assert(rp5.ocr_flags.includes('duplicate_page'));
});

runCheck('11–14. Idempotent reprocessing, zero auto-activation, zero external API calls, & Go Sanjeevani untouched', () => {
  // Re-run startPage=1 without duplicates multiplying
  const beforeCount = resumedState.passages.length;
  const rerun = ingestPdfBatchToRegistry({
    pdfPath: TEST_PDF,
    bookId: 'book-p2-synthetic',
    title: 'Synthetic Veterinary Test Manual',
    author: 'GoMitra QA',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow'],
    topics: ['Test Diagnostics'],
    sourceType: 'mixed',
    batchSize: 5,
    registryFilePath: TEST_REGISTRY,
    stagingBaseDir: TEST_STAGING,
    previewBaseDir: TEST_PREVIEWS,
  });

  assert.strictEqual(rerun.state.passages.length, beforeCount, 'Reprocessing must not duplicate passages');

  const synBook = rerun.state.books.find(b => b.book_id === 'book-p2-synthetic')!;
  assert.strictEqual(synBook.is_active_for_rag, false, 'New book must remain INACTIVE');
  assert.strictEqual(synBook.approval_status, 'NEEDS_REVIEW');

  const synPassages = rerun.state.passages.filter(p => p.book_id === 'book-p2-synthetic');
  assert(synPassages.every(p => !p.is_active_for_rag && p.workflow_status === 'NEEDS_REVIEW'));

  // Approved query helper must still return ONLY Go Sanjeevani active passages
  const active = queryApprovedLibraryPassages(rerun.state, { species: 'indigenous_cow' });
  assert.strictEqual(active.length, SEED_CHUNKS.length);
  assert(active.every(p => p.book_id === 'book-go-sanjeevani'));

  // Live Surabhi unaffected
  const surabhiRes = evaluateRagRequest({ query: 'cow has bloat', language: 'en', history: [] });
  assert.strictEqual(surabhiRes.citations[0].bookName, 'Go Sanjeevani');
  assert.strictEqual(surabhiRes.citations[0].sectionCode, '3.1.09');

  // Verify default production registry was untouched by synthetic test
  const prodReg = loadMultiBookRegistry();
  assert(!prodReg.books.some(b => b.book_id === 'book-p2-synthetic'));
});

// Cleanup temporary synthetic workspace
fs.rmSync(TEMP_DIR, { recursive: true, force: true });
console.log('\n>>> ALL 14 PHASE 2 INGESTION WORKER TESTS PASSED! <<<');
