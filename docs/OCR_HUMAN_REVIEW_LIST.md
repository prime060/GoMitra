# GO SANJEEVANI – OCR ERROR AUDIT & HUMAN VERIFICATION QUEUE

This report lists every missing page, overlapping scan, truncated section, illegible token (`[అస్పష్టం]`), suspicious unit/measurement, duplicate page scan, and systematic OCR glyph error identified in `merged_1.pdf`. Per project rules, **unclear or unverified text is never guessed or silently corrected** and remains gated out of authoritative treatment generation until human review completes.

## Review Workflow Statuses
1. `Extracted` – Raw Telugu OCR text preserved verbatim from `merged_1.pdf`; awaiting translation & clinical review.
2. `Needs Review` – Contains missing pages, overlapping scan artifacts, `[అస్పష్టం]` tokens, truncated headings, or unit/dosage anomalies requiring physical-book check.
3. `Reviewed` – Checked against the physical page scan and English/Hindi translations drafted.
4. `Verified` – Approved by a veterinarian/domain reviewer for medical & linguistic accuracy.
5. `Published` – Active in the GoMitra RAG knowledge base (`is_verified = true`, `review_status = 'published'`).

## 1. Remaining Physically Damaged / Missing Pages (Unavailable)
> *Note: Physical-book verifications resolved `Sec 3.9.03` (pp. 177–178), `Sec 4.10.5` (p. 314), and Chapter 5 `Tables 22–25, 31, 32/32.B, 36`. The remaining book pages listed below are physically damaged or missing and stay blocked as `Needs Review`.*

| Item / Range | Affected Content | Impact | Status / Action |
| :--- | :--- | :--- | :--- |
| **Book pp. 320–321** (PDF pp. 404–405, `gm8_small.pdf`) | End of `4.10.9` (PPH/Lochia), **`4.11.1` Milk Fever (Hypocalcaemia)** (mostly lost), **`4.11.2` Hypomagnesemia** (partial), start of **`4.11.3` Ketosis** | Double-exposed overlapping print; incomplete doses and missing Milk Fever remedies | Physically damaged / gated from AI treatment advice |
| **Book pp. 322–323** (gap between `gm8` p. 321 & `gm9` p. 324) | Remainder of `4.11.1` / `4.11.2` and start of `4.11.3` (`Ketosis`) | Completely absent from PDF | Physically damaged / gated from AI treatment advice |
| **Book pp. 388–392** | **Chapter 5 Tables 26–30** | Physically damaged / unavailable | Remain flagged `Needs Review`; gated from AI treatment advice |
| **Book pp. 395–398** | **Chapter 5 Tables 33–35** | Physically damaged / unavailable | Remain flagged `Needs Review`; gated from AI treatment advice |
| **Book pp. 400–419** | **Chapter 5 Tables 37–54** (Anthelmintics, etc.) | Physically damaged / unavailable | Remain flagged `Needs Review`; gated from AI treatment advice |

## 2. Explicit `[అస్పష్టం]` (Illegible), Faded-Scan `[...]` & Resolved Physical Verifications
- **RESOLVED — Book Page 314** (PDF `398–399`, `gm8_small.pdf`, Sec `4.10.5`): Verified from physical book — `[అస్పష్టం]` is **`అత్తిపత్తి రసం`** (*Mimosa pudica* juice); full treatment lines verified (`బొటన వ్రేలు పిడికిలిలో...`, `కడిమి (RING)`, `ఇంగువ 10 గ్రా॥ + ఆవుపాలు 1 లీటరు + నల్ల తుమ్మ ఆకు పసరు`, `ఉలవలు అరకిలో`).
- **RESOLVED — Book Pages 177–178** (`Sec 3.9.02` & `Sec 3.9.03`): Verified from physical book — full `3.9.02` (`p. 177`) treatments plus restored heading, symptoms (`సమస్య`), causes (`కారణాలు`), and all treatment sections of **`3.9.03 శోషరస గ్రంథులు, శోషరసనాళముల వాపు (LYMPHADENOMA & LYMPHANGITIS)`**.
- **RESOLVED — Chapter 5 Recovered Tables (`pp. 384–387, 393, 394, 399`)**: Verified from physical book — **`Table 22`** (Nervine Stimulants), **`Table 23`** (Sedatives & Tranquilizers), **`Table 24`** (Local & General Anaesthetics), **`Table 25`** (NSAIDs), **`Table 31`** (Heat Inducers), **`Table 32` & `32.B`** (Ecbolics-Uterine Cleansers & Prolapse), and **`Table 36`** (Galactogogues & Milk Fat Enhancers).
- **REMAINING FAINT — Book Page 316** (PDF `400–401`, `gm8_small.pdf`, Sec `4.10.7`): Faint scan (`కొన్ని పదాలు మసకగా ఉన్నాయి`) — `2. [అస్పష్టం] 50...`, `3. ఖర్జూరపురపు గింజలో సగ భాగాన్ని [అస్పష్టం]`, `[గ్రా॥]`
- **REMAINING FAINT — Book Page 317** (PDF `401–402`, `gm8_small.pdf`, Sec `4.10.7`): Faint scan (`కొన్ని భాగాలు మసకగా ఉన్నాయి`) — `తమలపాకులుాకులు గానీ, బాడితిత ఆకులు గానీ... [అస్పష్టం]`, `పెనిడ్యూర్ర్ ఎల్ ఎ [48] ...`, plus bracketed faint readings `[నీటిలో]`, `[త్రాగించాలి]`, `[గోరువెచ్చటి]`, `[2 మి.లీ.]`, `[తీయాలి]`
- **REMAINING OVERLAP — Book Pages 320–321** (PDF `404–406`, `gm8_small.pdf`, Secs `4.10.9`, `4.11.1`, `4.11.2`, `4.11.3`): Double-exposed overlapping scan (`రెండు పేజీల అక్షరాలుాలు ఒకదానిపై ఒకటి కలిసిపోయి (double-exposed/overlapping)`). Only partial fragments recovered.

## 3. Dosage / Unit & Terminology Anomalies Requiring Physical Book Verification
| Book Page | Source Batch | Flag Type | Verbatim OCR Snippet | Human Review Question |
| :--- | :--- | :--- | :--- | :--- |
| `163` | `gm4_small.pdf` | Unusual liquid medium (`చనుబాలలోో` in `3.8.05`) | `దానిమ్మిమ్మ మొగ్గలు 10 గ్రా॥ా ॥ చనుబాలలోో రంగరించి` | Confirm whether physical book prints `చనుబాలలో` or another word/milk term |
| `237` | `gm6_small.pdf` | Double volume unit (`10 మి.లీ. లీటర్ల నీటిలో` in `3.14.12`) | `CALENDULA... 1 మి.లీ. 10 మి.లీ. లీటర్ల నీటిలో కలిపి` | Confirm whether physical book says `10 లీటర్ల నీటిలో` or `10 మి.లీ.` / `100 మి.లీ.` |
| `34–35` | `gm1_gm3_batch` | Duplicate scan of `2.8.3` (Tetanus) | PDF pp. 31–32 vs PDF p. 34 (`టెట్వ్యాక్` vs `టెటాక్స్`, minor `హైపరికం` variants) | Confirm canonical printed product spelling |

## 4. Systematic Telugu OCR Glyph-Doubling & Line-Wrap Artifacts
- **Scope:** Algorithmic scan of all 404 body pages detected **6067** Telugu syllable-duplication tokens (e.g., `వ్యాధిధి`, `రాకుండాాకుండా`, `ఆకులుాకులు`, `బొప్పాయియి`) and **5249** doubled vowel-sign tokens (e.g., `లోో`, `కుు`).
- **Preservation Policy:** Original `verbatim_te` strings remain **unmodified** in the archival `book_pages` / `extracted_text` layer. Only human-reviewed entries promoted to `Verified`/`Published` receive clean editorial display Telugu alongside the preserved raw OCR reference.

## 5. English Medical & Heading Spelling Variants Observed in Source Text
Examples preserved from source OCR/print for awareness during search/indexing: `INTESTIANAL` (3.1.14), `TORTION` (3.1.14), `DIALATATION` (3.2.06), `PHALENGEAL POLYPS` (3.1.03), `SPERMIUREA` (3.7.03), `UROLITHIOSIS` (3.7.05), `BALONITIS` (3.7.02), `BALANTEDIOSIS` (3.8.10), `EPHYMERAL FEVER` (3.11.1), `INFECTIOU BOVINE RHINOTRACHITIS` (3.11.5), `JHONES DISEASE` (3.12.7), `TRYPANASOMIASIS` (3.13.1), `THEILERIASIS` (3.13.3), `EHRLICHIOSIS` (3.13.5), `PREGNENCY` (4.6.1), `SALPHINGITIS` (4.5.4), `ENGORGMENT` (4.13.2), `MAMITIS` (4.13.3).