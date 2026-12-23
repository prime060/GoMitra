/**
 * Go Sanjeevani Knowledge Base Ingestion & Embedding Pipeline
 *
 * Usage:
 *   node_modules\.bin\sucrase-node.cmd scripts/ingest-go-sanjeevani.ts          # Dry-run & data validation
 *   node_modules\.bin\sucrase-node.cmd scripts/ingest-go-sanjeevani.ts --apply  # Upsert to Supabase (+ Gemini embeddings if GEMINI_API_KEY set)
 */
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SEED_CHAPTERS, SEED_CHUNKS } from '../src/lib/data/seed-book';

const DATA_DIR = path.join(process.cwd(), 'data', 'go_sanjeevani');

async function main() {
  const applyMode = process.argv.includes('--apply');

  const manifest = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'source_manifest.json'), 'utf8'));
  const rawPages = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'raw_book_pages.json'), 'utf8'));
  const extractedSections = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'all_sections_extracted.json'), 'utf8')
  );

  // Hydrate verbatim_te onto verified chunks from extractedSections
  const extractedMap = new Map<string, any>(
    extractedSections.map((s: any) => [s.knowledge_id, s])
  );
  const hydratedChunks = SEED_CHUNKS.map(chunk => {
    const ext = extractedMap.get(chunk.knowledge_id || chunk.id);
    return {
      ...chunk,
      verbatim_te: chunk.verbatim_te || ext?.verbatim_te || chunk.content_te,
      ocr_flags: chunk.ocr_flags || ext?.ocr_flags || [],
    };
  });

  console.log('=== GO SANJEEVANI KNOWLEDGE INGESTION VALIDATION ===');
  console.log('Source Document:', manifest.book_title_en, `(${manifest.source_filename})`);
  console.log('Raw Book Pages Archived:', rawPages.length);
  console.log('Extracted Sections / Tables:', extractedSections.length);
  console.log('Chapters Configured:', SEED_CHAPTERS.length);
  console.log('Verified & Published Chunks Ready for RAG:', hydratedChunks.length);
  console.log(
    'Needs Review Queue Count:',
    extractedSections.filter((s: any) => s.verification_status === 'Needs Review').length
  );

  if (!applyMode) {
    console.log('\nDry-run complete. Pass --apply with Supabase env vars configured to sync to Supabase.');
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || supabaseUrl.includes('your-project')) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for --apply');
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const geminiKey = process.env.GEMINI_API_KEY;
  const genAI = geminiKey && !geminiKey.includes('your-gemini') ? new GoogleGenerativeAI(geminiKey) : null;
  const embedModel = genAI ? genAI.getGenerativeModel({ model: 'text-embedding-004' }) : null;

  // 1. Upsert Book Document
  const { data: docData, error: docErr } = await supabase
    .from('book_documents')
    .upsert(
      {
        title_te: manifest.book_title_te,
        title_en: manifest.book_title_en,
        author_te: manifest.author_te,
        author_en: manifest.author_en,
        publisher_te: manifest.publisher_te,
        publisher_en: manifest.publisher_en,
        source_filename: manifest.source_filename,
        total_pdf_pages: manifest.total_pdf_pages,
        book_pages_present_count: manifest.book_pages_present_count,
        missing_book_page_ranges: manifest.missing_book_page_ranges,
      },
      { onConflict: 'source_filename' }
    )
    .select('id')
    .single();

  if (docErr) throw docErr;
  const documentId = docData.id;

  // 2. Upsert Chapters 1-5 and obtain UUID map
  const chapterUuidMap = new Map<number, string>();
  for (const ch of SEED_CHAPTERS) {
    const { data: chRow, error: chErr } = await supabase
      .from('book_chapters')
      .upsert(
        {
          document_id: documentId,
          chapter_number: ch.chapter_number,
          title_te: ch.title_te,
          title_en: ch.title_en,
          title_hi: ch.title_hi,
          description: ch.description,
          description_te: ch.description_te,
          description_hi: ch.description_hi,
          page_start: ch.page_start,
          page_end: ch.page_end,
        },
        { onConflict: 'chapter_number' }
      )
      .select('id')
      .single();
    if (chErr) throw chErr;
    chapterUuidMap.set(ch.chapter_number, chRow.id);
  }

  // 3. Upsert Raw Book Pages in batches of 50
  for (let i = 0; i < rawPages.length; i += 50) {
    const batch = rawPages.slice(i, i + 50).map((p: any) => ({
      document_id: documentId,
      book_page: p.book_page,
      book_page_end: p.book_page_end,
      pdf_pages: p.pdf_pages,
      source_filename: p.source_filename,
      source_batch: p.source_batch,
      ocr_review_status: p.ocr_review_status,
      ocr_flags: p.ocr_flags,
      verbatim_te: p.verbatim_te,
    }));
    const { error } = await supabase
      .from('book_pages')
      .upsert(batch, { onConflict: 'source_filename,book_page' });
    if (error) throw error;
  }

  // 4. Upsert All 284 Extracted Book Sections
  for (let i = 0; i < extractedSections.length; i += 50) {
    const batch = extractedSections.slice(i, i + 50).map((s: any) => ({
      document_id: documentId,
      knowledge_id: s.knowledge_id,
      section_code: s.section_code,
      chapter_number: s.chapter_number,
      category: s.category,
      topic_te: s.topic_te,
      book_page_start: s.book_page_start,
      book_page_end: s.book_page_end,
      pdf_pages: s.pdf_pages,
      source_filename: s.source_filename,
      source_batches: s.source_batches,
      treatment_systems: s.treatment_systems,
      related_tables: s.related_tables,
      ocr_flags: s.ocr_flags,
      verification_status: hydratedChunks.some(h => h.knowledge_id === s.knowledge_id)
        ? 'Published'
        : s.verification_status,
      verbatim_te: s.verbatim_te,
    }));
    const { error } = await supabase
      .from('extracted_book_sections')
      .upsert(batch, { onConflict: 'knowledge_id' });
    if (error) throw error;
  }

  // 5. Upsert Verified & Published Book Chunks (+ 768-dim Embeddings when Gemini API key is active)
  for (const chunk of hydratedChunks) {
    let embedding: number[] | null = null;
    if (embedModel) {
      const embedInput = `${chunk.section_title_en}\n${chunk.section_title_te}\n${chunk.symptoms_addressed.join(', ')}\n${chunk.content_en}\n${chunk.content_te}`;
      const res = await embedModel.embedContent(embedInput);
      embedding = res.embedding.values;
    }

    const { error } = await supabase.from('book_chunks').upsert(
      {
        knowledge_id: chunk.knowledge_id,
        section_code: chunk.section_code,
        chapter_id: chapterUuidMap.get(chunk.chapter_number || 1),
        chapter_number: chunk.chapter_number,
        category: chunk.category,
        subcategory: chunk.subcategory,
        section_title: chunk.section_title,
        section_title_en: chunk.section_title_en,
        section_title_te: chunk.section_title_te,
        section_title_hi: chunk.section_title_hi,
        page_number: chunk.page_number,
        page_end: chunk.page_end,
        pdf_pages: chunk.pdf_pages,
        source_filename: chunk.source_filename || 'merged_1.pdf',
        source_batch: chunk.source_batch,
        verbatim_te: chunk.verbatim_te,
        content_te: chunk.content_te,
        content_en: chunk.content_en,
        content_hi: chunk.content_hi,
        treatment_systems: chunk.treatment_systems || [],
        symptoms_addressed: chunk.symptoms_addressed,
        target_conditions: chunk.target_conditions,
        ingredients: chunk.ingredients,
        ingredients_te: chunk.ingredients_te || [],
        ingredients_hi: chunk.ingredients_hi || [],
        preparation_steps: chunk.preparation_steps,
        preparation_steps_te: chunk.preparation_steps_te || [],
        preparation_steps_hi: chunk.preparation_steps_hi || [],
        dosage_and_administration: chunk.dosage_and_administration,
        dosage_te: chunk.dosage_te,
        dosage_hi: chunk.dosage_hi,
        contraindications: chunk.contraindications,
        contraindications_te: chunk.contraindications_te,
        contraindications_hi: chunk.contraindications_hi,
        red_flag_triggers: chunk.red_flag_triggers || [],
        related_sections: chunk.related_sections || [],
        follow_up_questions: chunk.follow_up_questions || {},
        ocr_flags: chunk.ocr_flags || [],
        translation_reviewed: true,
        review_status: 'Published',
        is_verified: true,
        ...(embedding ? { embedding } : {}),
      },
      { onConflict: 'knowledge_id' }
    );
    if (error) throw error;
  }

  console.log('Successfully synced Go Sanjeevani knowledge base to Supabase!');
}

main().catch(err => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
