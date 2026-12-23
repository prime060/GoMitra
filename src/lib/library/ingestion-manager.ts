import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import {
  AnimalSpecies,
  BookIngestionJobRecord,
  BookRawPageRecord,
  ExtractedQuantityItem,
  KnowledgePassageRecord,
  SourceBookRecord,
} from '../types';
import {
  loadMultiBookRegistry,
  MultiBookRegistryState,
  registerBookInRegistry,
  saveMultiBookRegistry,
} from './multi-book-registry';

export interface RunPdfIngestionOptions {
  pdfPath: string;
  bookId: string;
  title: string;
  author: string;
  publisher?: string;
  originalLanguage: SourceBookRecord['original_language'];
  speciesCovered: AnimalSpecies[];
  topics: string[];
  sourceType: SourceBookRecord['source_type'];
  batchSize?: number;
  startPage?: number;
  maxPages?: number;
  resume?: boolean;
  retryFailed?: boolean;
  simulateInterruptAfter?: number;
  simulateFailPages?: number[];
  ocrEngine?: 'auto' | 'winocr' | 'none';
  registryFilePath?: string;
  stagingBaseDir?: string;
  previewBaseDir?: string;
}

export interface PdfIngestionRunReport {
  bookId: string;
  jobStatus: BookIngestionJobRecord['status'];
  interrupted: boolean;
  pagesProcessedThisRun: number;
  totalPdfPages: number;
  lastCompletedPdfPage: number;
  failedPages: number[];
  duplicatePages: number[];
  peakRssMb: number;
  elapsedSeconds: number;
  externalApiCalls: number;
  estimatedExternalCostUsd: number;
  rawPages: Array<
    BookRawPageRecord & {
      preview_image_path?: string | null;
      detected_tables?: unknown[];
      detected_quantities?: ExtractedQuantityItem[];
    }
  >;
  stagedPassagesCount: number;
}

export function ingestPdfBatchToRegistry(opts: RunPdfIngestionOptions): {
  report: PdfIngestionRunReport;
  state: MultiBookRegistryState;
} {
  if (!fs.existsSync(opts.pdfPath)) {
    throw new Error(`PDF file not found: ${opts.pdfPath}`);
  }

  const workerScript = path.join(process.cwd(), 'scripts', 'pdf_ingest_worker.py');
  const stagingDir = path.join(
    opts.stagingBaseDir || path.join(process.cwd(), 'data', 'library', 'staging'),
    opts.bookId
  );
  const previewDir = path.join(
    opts.previewBaseDir || path.join(process.cwd(), 'data', 'library', 'previews'),
    opts.bookId
  );

  const args = [
    workerScript,
    '--pdf',
    opts.pdfPath,
    '--book-id',
    opts.bookId,
    '--book-title',
    opts.title,
    '--source-filename',
    path.basename(opts.pdfPath),
    '--output-dir',
    stagingDir,
    '--preview-dir',
    previewDir,
    '--batch-size',
    String(opts.batchSize ?? 5),
    '--start-page',
    String(opts.startPage ?? 1),
    '--ocr-engine',
    opts.ocrEngine || 'auto',
  ];

  if (opts.maxPages && opts.maxPages > 0) {
    args.push('--max-pages', String(opts.maxPages));
  }
  if (opts.resume) {
    args.push('--resume');
  }
  if (opts.retryFailed) {
    args.push('--retry-failed');
  }
  if (opts.simulateInterruptAfter && opts.simulateInterruptAfter > 0) {
    args.push('--simulate-interrupt-after', String(opts.simulateInterruptAfter));
  }
  if (opts.simulateFailPages && opts.simulateFailPages.length > 0) {
    args.push('--simulate-fail-pages', opts.simulateFailPages.join(','));
  }

  let interrupted = false;
  let workerStdout = '';
  try {
    workerStdout = execFileSync('python', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  } catch (err: any) {
    // Exit code 2 represents intentional simulated interruption after saving checkpoint
    if (err && typeof err.status === 'number' && err.status === 2) {
      interrupted = true;
      workerStdout = (err.stdout || '').toString();
    } else {
      throw err;
    }
  }

  const parsedSummary = JSON.parse(workerStdout.trim().split('\n').pop() || '{}');
  const checkpoint = JSON.parse(fs.readFileSync(path.join(stagingDir, 'checkpoint.json'), 'utf8'));
  const rawPages = JSON.parse(fs.readFileSync(path.join(stagingDir, 'raw_pages.json'), 'utf8')) as Array<
    BookRawPageRecord & {
      preview_image_path?: string | null;
      detected_tables?: unknown[];
      detected_quantities?: ExtractedQuantityItem[];
    }
  >;

  let state = loadMultiBookRegistry(opts.registryFilePath);

  if (!state.books.some(b => b.book_id === opts.bookId)) {
    const registered = registerBookInRegistry(state, {
      book_id: opts.bookId,
      title: opts.title,
      author: opts.author,
      publisher: opts.publisher,
      original_language: opts.originalLanguage,
      total_pdf_pages: parsedSummary.total_pdf_pages || checkpoint.total_pdf_pages || 1,
      species_covered: opts.speciesCovered,
      topics: opts.topics,
      source_type: opts.sourceType,
      source_filename: path.basename(opts.pdfPath),
      file_sha256: checkpoint.file_sha256,
    });
    state = registered.state;
  }

  // Upsert job record idempotently
  const jobRecord: BookIngestionJobRecord = {
    job_id: checkpoint.job_id,
    book_id: opts.bookId,
    status:
      checkpoint.status === 'paused'
        ? 'paused'
        : checkpoint.status === 'failed'
        ? 'failed'
        : 'completed',
    batch_size: checkpoint.batch_size,
    last_completed_pdf_page: checkpoint.last_completed_pdf_page,
    total_pdf_pages: checkpoint.total_pdf_pages,
    failed_pages: checkpoint.failed_pages || [],
    duplicate_pages: checkpoint.duplicate_pages || [],
    estimated_cost_usd: 0,
    actual_api_calls: 0,
    created_at: checkpoint.created_at,
    updated_at: checkpoint.updated_at,
  };
  state.ingestionJobs = [
    ...state.ingestionJobs.filter(j => j.job_id !== jobRecord.job_id),
    jobRecord,
  ];

  // Upsert raw pages idempotently (no duplicates on re-run)
  const rawPageMap = new Map<string, BookRawPageRecord>(
    state.rawPages.map(p => [p.page_uid, p])
  );
  for (const rp of rawPages) {
    rawPageMap.set(rp.page_uid, {
      page_uid: rp.page_uid,
      book_id: rp.book_id,
      book_title: rp.book_title,
      source_filename: rp.source_filename,
      pdf_page_number: rp.pdf_page_number,
      split_half: rp.split_half || 'full',
      printed_page_number: rp.printed_page_number ?? null,
      detected_orientation_deg: rp.detected_orientation_deg,
      extraction_method: rp.extraction_method,
      original_language: rp.original_language,
      original_language_text: rp.original_language_text,
      extracted_text: rp.extracted_text,
      ocr_confidence: rp.ocr_confidence ?? null,
      ocr_flags: rp.ocr_flags || [],
      content_sha256: rp.content_sha256,
      is_duplicate_of_page: rp.is_duplicate_of_page ?? null,
      review_status: rp.review_status,
      workflow_status: 'NEEDS_REVIEW', // Strictly held before human verification
    });
  }
  state.rawPages = Array.from(rawPageMap.values());

  // Stage candidate passages idempotently (EVERY newly ingested passage stays NEEDS_REVIEW + inactive)
  const passageMap = new Map<string, KnowledgePassageRecord>(
    state.passages.map(p => [p.passage_uid, p])
  );

  let bookNewPassagesCount = 0;
  for (const rp of rawPages) {
    if (rp.is_duplicate_of_page) continue; // Duplicate pages tracked on rawPages without duplicating passages
    if (!rp.extracted_text || rp.extracted_text.trim().length < 5) {
      // Still stage empty/unrecognized scanned page with image flag so human reviewer sees missing OCR page
    }
    const splitTag = rp.split_half && rp.split_half !== 'full' ? `-${rp.split_half}` : '';
    const passageUid = `${opts.bookId}::pdf-${rp.pdf_page_number}${splitTag}`;

    const candidate: KnowledgePassageRecord = {
      passage_uid: passageUid,
      book_id: opts.bookId,
      book_title: opts.title,
      source_collection: 'approved_book',
      chapter_number: null,
      section_title: `${opts.title} (PDF p. ${rp.pdf_page_number}${rp.printed_page_number ? ` / Book p. ${rp.printed_page_number}` : ''})`,
      printed_page_number: rp.printed_page_number ?? null,
      printed_page_end: rp.printed_page_number ?? null,
      pdf_page_number: rp.pdf_page_number,
      pdf_pages: [rp.pdf_page_number],
      source_filename: path.basename(opts.pdfPath),
      original_language: rp.original_language,
      original_language_text: rp.original_language_text,
      extracted_text: rp.extracted_text,
      applicable_species: opts.speciesCovered,
      applicable_breeds: [],
      age_group: 'all',
      treatment_systems: [],
      symptoms_addressed: [],
      target_conditions: [],
      ingredients: [],
      preparation_steps: [],
      extracted_quantities: rp.detected_quantities || [],
      ocr_confidence: rp.ocr_confidence ?? null,
      ocr_flags: rp.ocr_flags || [],
      ocr_review_status: rp.review_status,
      workflow_status: 'NEEDS_REVIEW',
      is_active_for_rag: false, // Mandatory Phase 2 guardrail: NEVER auto-activate
    };
    passageMap.set(passageUid, candidate);
    bookNewPassagesCount++;
  }
  state.passages = Array.from(passageMap.values());

  // Update book status accurately without activating for RAG or mutating Go Sanjeevani
  state.books = state.books.map(b => {
    if (b.book_id !== opts.bookId) return b;
    const isComplete = jobRecord.status === 'completed' && jobRecord.last_completed_pdf_page >= b.total_pdf_pages;
    return {
      ...b,
      ocr_status:
        jobRecord.failed_pages.length > 0
          ? 'FAILED'
          : isComplete
          ? 'COMPLETE'
          : 'IN_PROGRESS',
      verification_status: isComplete ? 'NEEDS_REVIEW' : 'EXTRACTION_COMPLETE',
      approval_status: 'NEEDS_REVIEW',
      is_active_for_rag: false, // Strictly locked inactive until human approval
      needs_review_passage_count: bookNewPassagesCount,
      verified_passage_count: 0,
    };
  });

  saveMultiBookRegistry(state, opts.registryFilePath);

  const report: PdfIngestionRunReport = {
    bookId: opts.bookId,
    jobStatus: jobRecord.status,
    interrupted,
    pagesProcessedThisRun: parsedSummary.pages_processed_this_run || 0,
    totalPdfPages: jobRecord.total_pdf_pages,
    lastCompletedPdfPage: jobRecord.last_completed_pdf_page,
    failedPages: jobRecord.failed_pages,
    duplicatePages: jobRecord.duplicate_pages,
    peakRssMb: parsedSummary.peak_rss_mb || 0,
    elapsedSeconds: parsedSummary.elapsed_seconds || 0,
    externalApiCalls: 0,
    estimatedExternalCostUsd: 0,
    rawPages,
    stagedPassagesCount: bookNewPassagesCount,
  };

  return { report, state };
}
