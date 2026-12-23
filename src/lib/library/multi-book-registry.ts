import fs from 'fs';
import path from 'path';
import sourceManifest from '../../../data/go_sanjeevani/source_manifest.json';
import {
  AnimalSpecies,
  BookChunk,
  BookIngestionJobRecord,
  BookRawPageRecord,
  BookWorkflowStatus,
  KnowledgeConflictRecord,
  KnowledgePassageRecord,
  MultiBookChapterRecord,
  SourceBookRecord,
  VeterinarianReviewedCaseRecord,
} from '../types';
import { GO_SANJEEVANI_CATALOG, SEED_CHAPTERS, SEED_CHUNKS } from '../data/seed-book';

export interface MultiBookRegistryState {
  version: number;
  generatedAt: string;
  books: SourceBookRecord[];
  chapters: MultiBookChapterRecord[];
  ingestionJobs: BookIngestionJobRecord[];
  rawPages: BookRawPageRecord[];
  passages: KnowledgePassageRecord[];
  conflicts: KnowledgeConflictRecord[];
  vetReviewedCases: VeterinarianReviewedCaseRecord[];
}

const LIBRARY_DATA_DIR = path.join(process.cwd(), 'data', 'library');
const REGISTRY_FILE = path.join(LIBRARY_DATA_DIR, 'registry.json');

export function isChunkAlreadyVerified(chunk: BookChunk): boolean {
  const status = chunk.verification_status;
  return Boolean(
    chunk.is_verified === true &&
      (status === 'Published' || status === 'Verified')
  );
}

export function buildBaselineGoSanjeevaniState(): MultiBookRegistryState {
  const goSanjeevaniBookId = 'book-go-sanjeevani';
  const now = new Date('2026-12-18T00:00:00Z').toISOString();

  const verifiedCount = SEED_CHUNKS.filter(isChunkAlreadyVerified).length;
  const unverifiedCatalogEntries = GO_SANJEEVANI_CATALOG.filter(
    entry => entry.verification_status !== 'Published' && entry.verification_status !== 'Verified'
  );

  const book: SourceBookRecord = {
    book_id: goSanjeevaniBookId,
    title: sourceManifest.book_title_en,
    title_en: sourceManifest.book_title_en,
    title_te: sourceManifest.book_title_te,
    title_hi: 'गो - संजीवनी',
    author: sourceManifest.author_en,
    author_en: sourceManifest.author_en,
    author_te: sourceManifest.author_te,
    publisher: sourceManifest.publisher_en,
    original_language: 'te',
    total_pdf_pages: sourceManifest.total_pdf_pages,
    printed_page_count: sourceManifest.book_pages_present_count,
    missing_page_ranges: sourceManifest.missing_book_page_ranges,
    species_covered: ['indigenous_cow', 'crossbred_cow', 'cattle_general'],
    breeds_covered: ['Ongole', 'Gir', 'Sahiwal', 'Punganur', 'Indigenous Desi Cattle'],
    topics: Array.from(
      new Set(
        SEED_CHUNKS.map(c => c.category).filter((x): x is string => Boolean(x))
      )
    ),
    source_type: 'physical_ocr_verified',
    source_collection: 'go_sanjeevani',
    source_filename: sourceManifest.source_filename,
    upload_date: now,
    ocr_status: 'COMPLETE',
    verification_status: 'VERIFIED',
    approval_status: 'APPROVED_FOR_USE',
    is_active_for_rag: true,
    rights_status: 'owner_supplied',
    permitted_use: 'owner_authorized_rag',
    version: 1,
    verified_passage_count: verifiedCount,
    needs_review_passage_count: unverifiedCatalogEntries.length,
    notes: 'Preserved baseline Go Sanjeevani verified & unverified status without auto-approving flagged items.',
  };

  const chapters: MultiBookChapterRecord[] = SEED_CHAPTERS.map(ch => ({
    chapter_uid: `${goSanjeevaniBookId}::ch-${ch.chapter_number}`,
    book_id: goSanjeevaniBookId,
    chapter_number: ch.chapter_number,
    title: ch.title_en,
    title_en: ch.title_en,
    title_te: ch.title_te,
    title_hi: ch.title_hi,
    description: ch.description,
    printed_page_start: ch.page_start,
    printed_page_end: ch.page_end,
  }));

  const verifiedPassages: KnowledgePassageRecord[] = SEED_CHUNKS.map(chunk => {
    const verified = isChunkAlreadyVerified(chunk);
    const workflowStatus: BookWorkflowStatus = verified ? 'APPROVED_FOR_USE' : 'NEEDS_REVIEW';
    return {
      passage_uid: `${goSanjeevaniBookId}::${chunk.knowledge_id || chunk.id}`,
      book_id: goSanjeevaniBookId,
      book_title: sourceManifest.book_title_en,
      source_collection: 'go_sanjeevani',
      chapter_uid: `${goSanjeevaniBookId}::ch-${chunk.chapter_number || 1}`,
      chapter_number: chunk.chapter_number ?? null,
      section_code: chunk.section_code,
      section_title: chunk.section_title,
      section_title_en: chunk.section_title_en,
      section_title_te: chunk.section_title_te,
      section_title_hi: chunk.section_title_hi,
      printed_page_number: chunk.page_number,
      printed_page_end: chunk.page_end ?? chunk.page_number,
      pdf_page_number: chunk.pdf_pages && chunk.pdf_pages.length > 0 ? chunk.pdf_pages[0] : null,
      pdf_pages: chunk.pdf_pages || [],
      source_filename: chunk.source_filename || sourceManifest.source_filename,
      original_language: 'te',
      original_language_text: chunk.verbatim_te || chunk.content_te,
      extracted_text: chunk.verbatim_te || chunk.content_te,
      translated_en: chunk.content_en,
      translated_hi: chunk.content_hi,
      translated_te: chunk.content_te,
      applicable_species: chunk.applicable_species || ['indigenous_cow', 'crossbred_cow', 'cattle_general'],
      applicable_breeds: chunk.applicable_breeds || [],
      age_group: 'all',
      treatment_systems: chunk.treatment_systems || [],
      symptoms_addressed: chunk.symptoms_addressed,
      target_conditions: chunk.target_conditions,
      ingredients: chunk.ingredients,
      preparation_steps: chunk.preparation_steps,
      dosage_and_administration: chunk.dosage_and_administration,
      contraindications: chunk.contraindications,
      ocr_flags: chunk.ocr_flags || [],
      ocr_review_status: chunk.verification_status || (verified ? 'Published' : 'Needs Review'),
      workflow_status: workflowStatus,
      is_active_for_rag: verified,
      preserves_legacy_id: chunk.id,
    };
  });

  // Explicitly preserve flagged / damaged / unverified catalog records as inactive NEEDS_REVIEW
  const unverifiedPassages: KnowledgePassageRecord[] = unverifiedCatalogEntries.map(entry => ({
    passage_uid: `${goSanjeevaniBookId}::${entry.knowledge_id}`,
    book_id: goSanjeevaniBookId,
    book_title: sourceManifest.book_title_en,
    source_collection: 'go_sanjeevani',
    chapter_uid: `${goSanjeevaniBookId}::ch-${entry.chapter_number}`,
    chapter_number: entry.chapter_number,
    section_code: entry.section_code,
    section_title: entry.topic_te,
    section_title_te: entry.topic_te,
    printed_page_number: entry.book_page_start,
    printed_page_end: entry.book_page_end,
    pdf_page_number: entry.pdf_pages[0] ?? null,
    pdf_pages: entry.pdf_pages,
    source_filename: entry.source_filename,
    original_language: 'te',
    original_language_text: entry.preview_te || '',
    extracted_text: entry.preview_te || '',
    translated_te: entry.preview_te || '',
    applicable_species: ['indigenous_cow', 'crossbred_cow', 'cattle_general'],
    applicable_breeds: [],
    age_group: 'all',
    treatment_systems: entry.treatment_systems,
    symptoms_addressed: [],
    target_conditions: [],
    ingredients: [],
    preparation_steps: [],
    ocr_flags: entry.ocr_flags,
    ocr_review_status: entry.verification_status,
    workflow_status: 'NEEDS_REVIEW',
    is_active_for_rag: false, // STRICTLY BLOCKED until manually reviewed & verified
    preserves_legacy_id: entry.knowledge_id,
  }));

  return {
    version: 1,
    generatedAt: now,
    books: [book],
    chapters,
    ingestionJobs: [],
    rawPages: [],
    passages: [...verifiedPassages, ...unverifiedPassages],
    conflicts: [],
    vetReviewedCases: [],
  };
}

export function loadMultiBookRegistry(customFilePath?: string): MultiBookRegistryState {
  const targetFile = customFilePath || REGISTRY_FILE;
  try {
    if (fs.existsSync(targetFile)) {
      const raw = fs.readFileSync(targetFile, 'utf8');
      const parsed = JSON.parse(raw) as MultiBookRegistryState;
      if (parsed && Array.isArray(parsed.books) && Array.isArray(parsed.passages)) {
        return parsed;
      }
    }
  } catch {
    // fallback to clean seed
  }

  const baseline = buildBaselineGoSanjeevaniState();
  saveMultiBookRegistry(baseline, targetFile);
  return baseline;
}

export function saveMultiBookRegistry(state: MultiBookRegistryState, customFilePath?: string): void {
  const targetFile = customFilePath || REGISTRY_FILE;
  fs.mkdirSync(path.dirname(targetFile), { recursive: true });
  fs.writeFileSync(targetFile, JSON.stringify(state, null, 2), 'utf8');
}

export function registerBookInRegistry(
  state: MultiBookRegistryState,
  input: {
    book_id: string;
    title: string;
    author: string;
    publisher?: string;
    edition?: string;
    publication_year?: number | null;
    original_language: SourceBookRecord['original_language'];
    total_pdf_pages: number;
    species_covered: AnimalSpecies[];
    breeds_covered?: string[];
    topics: string[];
    source_type: SourceBookRecord['source_type'];
    source_filename: string;
    file_sha256?: string;
    rights_status?: SourceBookRecord['rights_status'];
    notes?: string;
  }
): { state: MultiBookRegistryState; book: SourceBookRecord } {
  if (state.books.some(b => b.book_id === input.book_id)) {
    throw new Error(`Book ID "${input.book_id}" already exists in registry.`);
  }

  // New books MUST enter at UPLOADED with is_active_for_rag = false (never auto-approved)
  const book: SourceBookRecord = {
    book_id: input.book_id,
    title: input.title,
    author: input.author,
    publisher: input.publisher,
    edition: input.edition,
    publication_year: input.publication_year ?? null,
    original_language: input.original_language,
    total_pdf_pages: input.total_pdf_pages,
    species_covered: input.species_covered,
    breeds_covered: input.breeds_covered || [],
    topics: input.topics,
    source_type: input.source_type,
    source_collection: 'approved_book',
    source_filename: input.source_filename,
    file_sha256: input.file_sha256,
    upload_date: new Date().toISOString(),
    ocr_status: 'PENDING',
    verification_status: 'UPLOADED',
    approval_status: 'UPLOADED',
    is_active_for_rag: false,
    rights_status: input.rights_status || 'owner_supplied',
    permitted_use: 'owner_authorized_rag',
    version: 1,
    verified_passage_count: 0,
    needs_review_passage_count: 0,
    notes: input.notes,
  };

  return {
    state: {
      ...state,
      books: [...state.books, book],
    },
    book,
  };
}

export function addChaptersToBookInRegistry(
  state: MultiBookRegistryState,
  bookId: string,
  chapters: {
    chapter_number: number;
    title: string;
    printed_page_start?: number | null;
    printed_page_end?: number | null;
    pdf_page_start?: number | null;
    pdf_page_end?: number | null;
  }[]
): MultiBookRegistryState {
  if (!state.books.some(b => b.book_id === bookId)) {
    throw new Error(`Unknown book_id "${bookId}".`);
  }

  const nextChapters = [...state.chapters];
  for (const ch of chapters) {
    const chapterUid = `${bookId}::ch-${ch.chapter_number}`;
    if (nextChapters.some(existing => existing.chapter_uid === chapterUid)) {
      throw new Error(`Duplicate chapter ${ch.chapter_number} for book "${bookId}".`);
    }
    nextChapters.push({
      chapter_uid: chapterUid,
      book_id: bookId,
      chapter_number: ch.chapter_number,
      title: ch.title,
      printed_page_start: ch.printed_page_start ?? null,
      printed_page_end: ch.printed_page_end ?? null,
      pdf_page_start: ch.pdf_page_start ?? null,
      pdf_page_end: ch.pdf_page_end ?? null,
    });
  }

  return { ...state, chapters: nextChapters };
}

export function stageRawPassageInRegistry(
  state: MultiBookRegistryState,
  input: {
    book_id: string;
    chapter_number?: number | null;
    section_code?: string;
    section_title: string;
    printed_page_number?: number | null;
    pdf_page_number: number;
    original_language_text: string;
    extracted_text: string;
    applicable_species: AnimalSpecies[];
    applicable_breeds?: string[];
    ocr_confidence?: number | null;
    ocr_flags?: string[];
  }
): { state: MultiBookRegistryState; passage: KnowledgePassageRecord } {
  const book = state.books.find(b => b.book_id === input.book_id);
  if (!book) throw new Error(`Cannot stage passage for unknown book "${input.book_id}".`);

  const suffix = input.section_code || `pdf-${input.pdf_page_number}-${state.passages.length + 1}`;
  const passageUid = `${book.book_id}::${suffix}`;

  // Always enters unverified/inactive — Phase 1 strictly forbids auto-activating new passages
  const passage: KnowledgePassageRecord = {
    passage_uid: passageUid,
    book_id: book.book_id,
    book_title: book.title,
    source_collection: book.source_collection,
    chapter_uid: input.chapter_number ? `${book.book_id}::ch-${input.chapter_number}` : undefined,
    chapter_number: input.chapter_number ?? null,
    section_code: input.section_code,
    section_title: input.section_title,
    printed_page_number: input.printed_page_number ?? null,
    pdf_page_number: input.pdf_page_number,
    pdf_pages: [input.pdf_page_number],
    source_filename: book.source_filename,
    original_language: book.original_language,
    original_language_text: input.original_language_text,
    extracted_text: input.extracted_text,
    applicable_species: input.applicable_species,
    applicable_breeds: input.applicable_breeds || [],
    age_group: 'all',
    treatment_systems: [],
    symptoms_addressed: [],
    target_conditions: [],
    ingredients: [],
    preparation_steps: [],
    ocr_confidence: input.ocr_confidence ?? null,
    ocr_flags: input.ocr_flags || [],
    ocr_review_status: 'Extracted',
    workflow_status: 'NEEDS_REVIEW',
    is_active_for_rag: false,
  };

  return {
    state: {
      ...state,
      passages: [...state.passages, passage],
      books: state.books.map(b =>
        b.book_id === book.book_id
          ? { ...b, needs_review_passage_count: b.needs_review_passage_count + 1 }
          : b
      ),
    },
    passage,
  };
}

export function queryApprovedLibraryPassages(
  state: MultiBookRegistryState,
  filters?: {
    species?: AnimalSpecies;
    breed?: string;
    bookId?: string;
    sourceCollection?: 'go_sanjeevani' | 'approved_book';
  }
): KnowledgePassageRecord[] {
  const activeBookIds = new Set(
    state.books
      .filter(b => b.approval_status === 'APPROVED_FOR_USE' && b.is_active_for_rag === true)
      .map(b => b.book_id)
  );

  return state.passages.filter(p => {
    if (!activeBookIds.has(p.book_id)) return false;
    if (p.workflow_status !== 'APPROVED_FOR_USE' || !p.is_active_for_rag) return false;
    if (filters?.bookId && p.book_id !== filters.bookId) return false;
    if (filters?.sourceCollection && p.source_collection !== filters.sourceCollection) return false;
    if (filters?.species && !p.applicable_species.includes(filters.species)) return false;
    if (filters?.breed && p.applicable_breeds.length > 0) {
      const target = filters.breed.toLowerCase();
      if (!p.applicable_breeds.some(b => b.toLowerCase().includes(target))) return false;
    }
    return true;
  });
}
