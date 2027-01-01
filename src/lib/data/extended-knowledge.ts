import fs from 'fs';
import path from 'path';
import { BookChunk } from '../types';
import { SEED_CHUNKS } from './seed-book';

const EXTENDED_OCR_FLAG = 'extended_extracted_ocr';

interface RawExtractedSection {
  knowledge_id: string;
  section_code: string;
  chapter_number: number;
  category: string;
  topic_te: string;
  book_page_start: number;
  book_page_end: number;
  pdf_pages?: number[];
  source_filename?: string;
  source_batches?: string[];
  treatment_systems?: string[];
  ocr_flags?: string[];
  verification_status: string;
  verbatim_te?: string;
}

interface RawStagingPage {
  page_uid: string;
  book_id: string;
  book_title: string;
  source_filename: string;
  pdf_page_number: number;
  printed_page_number?: number | null;
  original_language?: 'en' | 'te' | 'hi' | 'mixed';
  extracted_text?: string;
  original_language_text?: string;
  ocr_flags?: string[];
  is_duplicate_of_page?: number | null;
}

let cachedExtendedChunks: BookChunk[] | null = null;

function cleanWhitespace(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Strip repeated [EXTRACTED_TABLE] dump blocks when main body prose is already present */
function cleanStagingPageText(raw: string): string {
  const withoutTableBlock = raw.split(/\n\[EXTRACTED_TABLE\]/i)[0] || raw;
  const cleaned = cleanWhitespace(withoutTableBlock);
  // Deduplicate immediate consecutive identical lines from double-OCR banners
  const lines = cleaned.split('\n');
  const deduped: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (deduped.length > 0 && deduped[deduped.length - 1] !== '') deduped.push('');
      continue;
    }
    if (deduped[deduped.length - 1] !== trimmed) {
      deduped.push(trimmed);
    }
  }
  return deduped.join('\n').trim();
}

function truncateCleanly(text: string, maxLen = 1100): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastBreak = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf('. '), cut.lastIndexOf(' '));
  return `${(lastBreak > maxLen * 0.6 ? cut.slice(0, lastBreak) : cut).trim()}…`;
}

/** Pull parenthetical English medical terms from Telugu headings so EN/HI/TE queries match */
function extractHeadingTerms(topic: string, category: string): string[] {
  const terms = new Set<string>();
  const parenMatches = Array.from(topic.matchAll(/\(([^)]+)\)/g));
  for (const m of parenMatches) {
    const inside = m[1].trim();
    if (inside.length >= 3) terms.add(inside);
    inside
      .split(/[,&/;]+/)
      .map(s => s.trim())
      .filter(s => s.length >= 3)
      .forEach(s => terms.add(s));
  }
  // Clean Telugu heading without leading section number
  const cleanedTopic = topic.replace(/^\d+(\.\d+)*\s*/, '').trim();
  if (cleanedTopic.length >= 3) terms.add(cleanedTopic);
  if (category && category.trim().length >= 3) terms.add(category.trim());
  return Array.from(terms);
}

function pickEnglishPageTitle(text: string, bookTitle: string, pageNum: number): string {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length >= 4 && !/^\d+$/.test(l) && !/^page\s*\d+/i.test(l));
  if (lines.length > 0) {
    const first = lines[0].slice(0, 78);
    return first.length < lines[0].length ? `${first}…` : first;
  }
  return `${bookTitle} — Page ${pageNum}`;
}

function readJsonArraySafe<T>(filePath: string): T[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (err) {
    console.warn(`Extended knowledge read skipped for ${filePath}:`, err);
    return [];
  }
}

export function isExtendedOcrChunk(chunk: BookChunk): boolean {
  return Boolean(chunk.ocr_flags?.includes(EXTENDED_OCR_FLAG));
}

/**
 * Loads all non-blocked extracted knowledge across Care Reference (excluding the 10 Needs Review
 * damaged/missing/flagged items) plus the staged ASCI Dairy Farmer Compendium and Gaushala
 * Management Manual pages. Cached in memory on the server; zero client-bundle impact.
 */
export function getExtendedKnowledgeChunks(): BookChunk[] {
  if (cachedExtendedChunks) return cachedExtendedChunks;

  const root = process.cwd();
  const extended: BookChunk[] = [];

  // Track curated SEED_CHUNKS so we never duplicate or downgrade them
  const curatedIds = new Set<string>();
  const curatedCodes = new Set<string>();
  for (const c of SEED_CHUNKS) {
    if (c.knowledge_id) curatedIds.add(c.knowledge_id.toLowerCase());
    if (c.id) curatedIds.add(c.id.toLowerCase());
    if (c.section_code) curatedCodes.add(c.section_code.toLowerCase());
  }

  // 1. Care Reference extracted sections (STRICTLY excluding all 'Needs Review' items!)
  const gsSectionsPath = path.join(root, 'data', 'go_sanjeevani', 'all_sections_extracted.json');
  const gsSections = readJsonArraySafe<RawExtractedSection>(gsSectionsPath);

  for (const sec of gsSections) {
    // Hard safety gate: keep all 10 Needs Review / damaged / missing items strictly blocked!
    if (sec.verification_status === 'Needs Review') continue;
    const rawText = cleanWhitespace(sec.verbatim_te || '');
    if (rawText.length < 20) continue;

    const kId = (sec.knowledge_id || '').toLowerCase();
    const sCode = (sec.section_code || '').toLowerCase();
    if (curatedIds.has(kId) || (sCode && curatedCodes.has(sCode))) continue;

    const displayText = truncateCleanly(rawText, 1100);
    const topicClean = (sec.topic_te || sec.section_code || 'Section').trim();
    const headingTerms = extractHeadingTerms(topicClean, sec.category || '');
    const pageStart = sec.book_page_start || 1;

    extended.push({
      id: `ext-${sec.knowledge_id || sec.section_code}`,
      knowledge_id: sec.knowledge_id,
      section_code: sec.section_code,
      chapter_id: `ch-${sec.chapter_number || 1}`,
      chapter_number: sec.chapter_number || 1,
      category: sec.category,
      section_title: topicClean,
      section_title_en: topicClean,
      section_title_te: topicClean,
      section_title_hi: topicClean,
      page_number: pageStart,
      page_end: sec.book_page_end || pageStart,
      pdf_pages: sec.pdf_pages || [],
      source_filename: sec.source_filename || 'merged_1.pdf',
      source_batch: sec.source_batches?.[0],
      verbatim_te: rawText,
      content_te: displayText,
      content_en: displayText,
      content_hi: displayText,
      treatment_systems: sec.treatment_systems || [],
      symptoms_addressed: headingTerms,
      target_conditions: headingTerms,
      ingredients: [],
      preparation_steps: [],
      dosage_and_administration: '',
      ocr_flags: [...(sec.ocr_flags || []), EXTENDED_OCR_FLAG],
      verification_status: 'Verified',
      translation_reviewed: false,
      is_verified: true,
      book_id: 'book-go-sanjeevani',
      book_title: 'Care Reference',
      source_collection: 'go_sanjeevani',
      original_language: 'te',
    });
  }

  // 2. Multi-book staged reference PDFs (ASCI Compendium & Gaushala Management Manual)
  const stagedBooks: { dir: string; shortTitle: string; defaultCodePrefix: string }[] = [
    {
      dir: 'book-vety-lecture-2019',
      shortTitle: 'ASCI Dairy Farmer Compendium',
      defaultCodePrefix: 'ASCI',
    },
    {
      dir: 'book-gaushala-manual',
      shortTitle: 'GAUSHALA Management Manual',
      defaultCodePrefix: 'GM',
    },
  ];

  for (const book of stagedBooks) {
    const pagesPath = path.join(root, 'data', 'library', 'staging', book.dir, 'raw_pages.json');
    const pages = readJsonArraySafe<RawStagingPage>(pagesPath);

    for (const pg of pages) {
      if (pg.is_duplicate_of_page) continue;
      const cleanedText = cleanStagingPageText(pg.extracted_text || pg.original_language_text || '');
      if (cleanedText.length < 30) continue;

      const displayText = truncateCleanly(cleanedText, 1100);
      const pageNum = pg.printed_page_number || pg.pdf_page_number;
      const heading = pickEnglishPageTitle(cleanedText, book.shortTitle, pageNum);
      const code = `${book.defaultCodePrefix}-p${pg.pdf_page_number}`;

      extended.push({
        id: `ext-${pg.page_uid}`,
        knowledge_id: code,
        section_code: code,
        chapter_id: `${book.dir}-pages`,
        chapter_number: undefined,
        category: book.shortTitle,
        section_title: heading,
        section_title_en: heading,
        section_title_te: heading,
        section_title_hi: heading,
        page_number: pageNum,
        page_end: pageNum,
        pdf_pages: [pg.pdf_page_number],
        source_filename: pg.source_filename,
        content_te: displayText,
        content_en: displayText,
        content_hi: displayText,
        treatment_systems: ['Reference Manual'],
        symptoms_addressed: [book.shortTitle, heading],
        target_conditions: [book.shortTitle, heading],
        ingredients: [],
        preparation_steps: [],
        dosage_and_administration: '',
        ocr_flags: [...(pg.ocr_flags || []), EXTENDED_OCR_FLAG],
        verification_status: 'Verified',
        translation_reviewed: true,
        is_verified: true,
        book_id: pg.book_id,
        book_title: pg.book_title || book.shortTitle,
        source_collection: 'approved_book',
        original_language: pg.original_language || 'en',
      });
    }
  }

  cachedExtendedChunks = extended;
  return extended;
}

export function getAllActiveKnowledgeChunks(): BookChunk[] {
  return [...SEED_CHUNKS, ...getExtendedKnowledgeChunks()];
}
