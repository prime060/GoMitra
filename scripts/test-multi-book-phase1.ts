import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  addChaptersToBookInRegistry,
  buildBaselineGoSanjeevaniState,
  loadMultiBookRegistry,
  queryApprovedLibraryPassages,
  registerBookInRegistry,
  stageRawPassageInRegistry,
} from '../src/lib/library/multi-book-registry';
import { GO_SANJEEVANI_CATALOG, SEED_CHAPTERS, SEED_CHUNKS } from '../src/lib/data/seed-book';
import { evaluateRagRequest } from '../src/lib/ai/rag';

function runCheck(name: string, fn: () => void) {
  fn();
  console.log(`[PASS] ${name}`);
}

console.log('=== GOMITRA MULTI-BOOK PHASE 1 MIGRATION & COMPATIBILITY TESTS ===\n');

runCheck('1. Migration 006 SQL is strictly additive and non-destructive to 001–005 tables', () => {
  const migSql = fs.readFileSync(
    path.join(process.cwd(), 'supabase', 'migrations', '006_multi_book_library.sql'),
    'utf8'
  );
  const rollbackSql = fs.readFileSync(
    path.join(process.cwd(), 'supabase', 'migrations', '006_multi_book_library_rollback.sql'),
    'utf8'
  );

  // Ensure no destructive commands against existing 001–005 tables
  assert(!/drop\s+table\s+if\s+exists\s+public\.(book_chunks|book_chapters|book_documents|book_pages|cows|health_records|farmer_case_knowledge)/i.test(migSql));
  assert(!/delete\s+from|truncate\s+/i.test(migSql));

  // Ensure required additive tables, constraints, species & isolation exist
  assert(migSql.includes('create table if not exists public.source_books'));
  assert(migSql.includes('create table if not exists public.multi_book_chapters'));
  assert(migSql.includes('unique (book_id, chapter_number)'));
  assert(migSql.includes('create table if not exists public.book_raw_pages'));
  assert(migSql.includes('unique (book_id, pdf_page_number, split_half)'));
  assert(migSql.includes('create table if not exists public.knowledge_passages'));
  assert(migSql.includes('create table if not exists public.knowledge_conflicts'));
  assert(migSql.includes('create table if not exists public.veterinarian_reviewed_cases'));
  assert(migSql.includes('source_books_active_requires_approval'));
  assert(migSql.includes('knowledge_passages_active_requires_approval'));
  assert(migSql.includes("when bc.is_verified and bc.review_status in ('Verified', 'Published')"));
  assert(migSql.includes("'indigenous_cow'") && migSql.includes("'buffalo'") && migSql.includes("'goat'") && migSql.includes("'sheep'"));

  // Rollback strictly targets 006 tables only
  assert(rollbackSql.includes('drop table if exists public.knowledge_passages'));
  assert(rollbackSql.includes('drop table if exists public.source_books'));
  assert(!rollbackSql.includes('public.book_chunks'));
  assert(!rollbackSql.includes('public.cows'));
});

runCheck('2. Baseline Go Sanjeevani registry preserves exact verification counts & verbatim fields', () => {
  const baseline = buildBaselineGoSanjeevaniState();
  assert.strictEqual(baseline.books.length, 1, 'Seed baseline contains ONLY Go Sanjeevani');

  const persisted = loadMultiBookRegistry();
  const activeBooks = persisted.books.filter(b => b.is_active_for_rag);
  assert.strictEqual(activeBooks.length, 1, 'Only Go Sanjeevani may be active in persisted registry');
  assert.strictEqual(activeBooks[0].book_id, 'book-go-sanjeevani');

  const gsBook = baseline.books[0];
  assert.strictEqual(gsBook.book_id, 'book-go-sanjeevani');
  assert.strictEqual(gsBook.source_collection, 'go_sanjeevani');
  assert.strictEqual(gsBook.approval_status, 'APPROVED_FOR_USE');
  assert.strictEqual(gsBook.is_active_for_rag, true);
  assert.strictEqual(gsBook.verified_passage_count, SEED_CHUNKS.length);

  const expectedUnverified = GO_SANJEEVANI_CATALOG.filter(
    e => e.verification_status !== 'Published' && e.verification_status !== 'Verified'
  ).length;
  assert.strictEqual(gsBook.needs_review_passage_count, expectedUnverified);

  // Verify unverified Go Sanjeevani catalog entries remain strictly inactive
  const inactiveGsPassages = baseline.passages.filter(p => !p.is_active_for_rag);
  assert.strictEqual(inactiveGsPassages.length, expectedUnverified);
  assert(inactiveGsPassages.every(p => p.workflow_status === 'NEEDS_REVIEW'));

  // Verify verified passage retains exact original Telugu wording & printed/PDF page identity
  const pMastitis = baseline.passages.find(p => p.section_code === '4.13.6');
  const seedMastitis = SEED_CHUNKS.find(c => c.section_code === '4.13.6');
  assert(pMastitis && seedMastitis);
  assert.strictEqual(pMastitis.printed_page_number, seedMastitis.page_number);
  assert.strictEqual(pMastitis.book_id, 'book-go-sanjeevani');
  assert.strictEqual(pMastitis.book_title, 'Go - Sanjeevani');
  assert.strictEqual(pMastitis.original_language, 'te');
  assert.strictEqual(pMastitis.original_language_text, seedMastitis.verbatim_te || seedMastitis.content_te);
});

runCheck('3. Multi-book registration isolates chapter IDs, keeps new books inactive & preserves species separation', () => {
  let state = buildBaselineGoSanjeevaniState();

  // Register an additional cattle manual (in-memory only — does NOT mutate saved disk registry or activate for RAG)
  const regCow = registerBookInRegistry(state, {
    book_id: 'book-gaushala-test',
    title: 'Gaushala Management Manual (Draft Registration)',
    author: 'Test Compiler',
    original_language: 'en',
    total_pdf_pages: 357,
    species_covered: ['indigenous_cow', 'cattle_general'],
    breeds_covered: ['Gir', 'Sahiwal'],
    topics: ['Gaushala Management'],
    source_type: 'mixed',
    source_filename: 'gaushala.pdf',
  });
  state = regCow.state;

  // Must enter strictly inactive & UPLOADED
  assert.strictEqual(regCow.book.approval_status, 'UPLOADED');
  assert.strictEqual(regCow.book.is_active_for_rag, false);

  // Chapter 1 & Section 1.01 in new book must NOT collide with Go Sanjeevani
  state = addChaptersToBookInRegistry(state, 'book-gaushala-test', [
    { chapter_number: 1, title: 'Gaushala Setup', printed_page_start: 1, pdf_page_start: 1 },
  ]);
  const stagedCattle = stageRawPassageInRegistry(state, {
    book_id: 'book-gaushala-test',
    chapter_number: 1,
    section_code: '1.01',
    section_title: '1.01 Clean Shed Floor Slope',
    printed_page_number: 1,
    pdf_page_number: 5,
    original_language_text: 'Keep shed drainage slope 1:40.',
    extracted_text: 'Keep shed drainage slope 1:40.',
    applicable_species: ['indigenous_cow', 'cattle_general'],
    applicable_breeds: ['Gir'],
  });
  state = stagedCattle.state;

  // Register a separate goat book to verify species boundary
  const regGoat = registerBookInRegistry(state, {
    book_id: 'book-goat-test',
    title: 'Goat Health Field Notes',
    author: 'Livestock Vet',
    original_language: 'en',
    total_pdf_pages: 120,
    species_covered: ['goat'],
    topics: ['Goat Care'],
    source_type: 'selectable_text',
    source_filename: 'goat-notes.pdf',
  });
  state = regGoat.state;

  const goatPassage = stageRawPassageInRegistry(state, {
    book_id: 'book-goat-test',
    chapter_number: 1,
    section_code: 'G-1',
    section_title: 'Goat Deworming Schedule',
    pdf_page_number: 12,
    original_language_text: 'Goat only deworming note.',
    extracted_text: 'Goat only deworming note.',
    applicable_species: ['goat'],
  });
  state = goatPassage.state;

  // Active RAG query MUST ONLY return verified Go Sanjeevani passages — never the newly staged books!
  const activeCowPassages = queryApprovedLibraryPassages(state, { species: 'indigenous_cow' });
  assert.strictEqual(activeCowPassages.length, SEED_CHUNKS.length);
  assert(activeCowPassages.every(p => p.book_id === 'book-go-sanjeevani'));

  // Buffalo & Goat queries must NOT receive indigenous_cow-only Go Sanjeevani passages automatically
  const activeGoatPassages = queryApprovedLibraryPassages(state, { species: 'goat' });
  assert.strictEqual(activeGoatPassages.length, 0, 'Unapproved goat book & cow-only passages must not leak into goat RAG');

  const activeBuffaloPassages = queryApprovedLibraryPassages(state, { species: 'buffalo' });
  assert.strictEqual(activeBuffaloPassages.length, 0, 'Cattle-scoped passages must stay separate from buffalo queries');
});

runCheck('4. Existing Go Sanjeevani retrieval & citations work identically (backward compatibility)', () => {
  const bloatRes = evaluateRagRequest({ query: 'cow has bloat', language: 'en', history: [] });
  assert.strictEqual(bloatRes.kind, 'grounded_answer');
  assert.strictEqual(bloatRes.citations[0].sectionCode, '3.1.09');
  assert.strictEqual(bloatRes.citations[0].bookName, 'Go Sanjeevani');
  assert.strictEqual(bloatRes.citations[0].page, 60);

  const mastitisTe = evaluateRagRequest({ query: 'పొదుగు వాపు', language: 'te', history: [] });
  assert.strictEqual(mastitisTe.kind, 'grounded_answer');
  assert.strictEqual(mastitisTe.citations[0].sectionCode, '4.13.6');
  assert.strictEqual(mastitisTe.citations[0].bookName, 'గో-సంజీవని');
  assert.strictEqual(mastitisTe.citations[0].page, 344);

  const tbl25 = evaluateRagRequest({ query: 'Table 25 Melonex Plus full details', language: 'en', history: [] });
  assert.strictEqual(tbl25.kind, 'grounded_answer');
  assert.strictEqual(tbl25.citations[0].sectionCode, 'Table-25');
  assert.strictEqual(SEED_CHAPTERS.length, 5);
});

console.log('\n>>> ALL MULTI-BOOK PHASE 1 MIGRATION & COMPATIBILITY CHECKS PASSED! <<<');
