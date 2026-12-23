-- ============================================================================
-- GOMITRA MIGRATION 006: Scalable Multi-Book Knowledge Library Architecture
-- Strictly ADDITIVE & BACKWARD-COMPATIBLE (Phase 1 Foundation)
--
-- Guarantees:
--  1. Zero destructive alters, drops, or renames on existing 001–005 tables.
--  2. Preserves all Go Sanjeevani records, citations & actual verification status
--     (never auto-marks 'Needs Review' or 'Extracted' items as Verified/Approved).
--  3. Unique per-book chapter and passage identities (`book_id`, `chapter_uid`, `passage_uid`).
--  4. Priority cattle/breed applicability + isolated species arrays (cow/buffalo/goat/sheep).
--  5. Strict isolation between Go Sanjeevani, additional books, community cases,
--     and veterinarian-reviewed cases.
-- ============================================================================

create extension if not exists "vector";
create extension if not exists "pgcrypto";

-- 1. Multi-Book Workflow, Source Collection & Species Enums (additive only)
do $$
begin
    if not exists (select 1 from pg_type where typname = 'book_workflow_status') then
        create type public.book_workflow_status as enum (
            'UPLOADED',
            'EXTRACTING',
            'EXTRACTION_COMPLETE',
            'NEEDS_REVIEW',
            'VERIFIED',
            'APPROVED_FOR_USE',
            'REJECTED'
        );
    end if;

    if not exists (select 1 from pg_type where typname = 'book_source_collection') then
        create type public.book_source_collection as enum (
            'go_sanjeevani',
            'approved_book',
            'community_case',
            'vet_reviewed_case',
            'general_chat'
        );
    end if;

    if not exists (select 1 from pg_type where typname = 'animal_species_tag') then
        create type public.animal_species_tag as enum (
            'indigenous_cow',
            'crossbred_cow',
            'cattle_general',
            'buffalo',
            'goat',
            'sheep',
            'other_livestock'
        );
    end if;
end $$;

-- 2. Scalable Source Books Registry
create table if not exists public.source_books (
    book_id text primary key,
    legacy_document_id uuid references public.book_documents(id) on delete set null,
    title text not null,
    title_en text,
    title_te text,
    title_hi text,
    author text not null,
    author_en text,
    author_te text,
    author_hi text,
    publisher text,
    edition text,
    publication_year int,
    original_language text not null check (original_language in ('en', 'te', 'hi', 'mixed')),
    total_pdf_pages int not null check (total_pdf_pages > 0),
    printed_page_count int,
    missing_page_ranges text[] not null default '{}',
    species_covered public.animal_species_tag[] not null default array['indigenous_cow'::public.animal_species_tag],
    breeds_covered text[] not null default '{}',
    topics text[] not null default '{}',
    source_type text not null check (source_type in ('scanned', 'selectable_text', 'mixed', 'physical_ocr_verified')),
    source_collection public.book_source_collection not null default 'approved_book' check (source_collection in ('go_sanjeevani', 'approved_book')),
    source_filename text not null,
    file_sha256 text,
    upload_date timestamptz not null default now(),
    ocr_status text not null default 'PENDING' check (ocr_status in ('PENDING', 'IN_PROGRESS', 'COMPLETE', 'FAILED')),
    verification_status public.book_workflow_status not null default 'UPLOADED',
    approval_status public.book_workflow_status not null default 'UPLOADED',
    is_active_for_rag boolean not null default false,
    rights_status text not null default 'owner_supplied' check (rights_status in ('owner_supplied', 'public_domain', 'licensed', 'restricted')),
    permitted_use text not null default 'owner_authorized_rag' check (permitted_use in ('owner_authorized_rag', 'reference_only', 'restricted')),
    version int not null default 1,
    notes text,
    approved_by uuid references public.profiles(id) on delete set null,
    approved_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint source_books_active_requires_approval check (
        is_active_for_rag = false or approval_status = 'APPROVED_FOR_USE'
    )
);

-- 3. Book-Specific Chapters (Composite Uniqueness prevents cross-book chapter collisions)
create table if not exists public.multi_book_chapters (
    chapter_uid text primary key,
    book_id text not null references public.source_books(book_id) on delete cascade,
    chapter_number int not null,
    title text not null,
    title_en text,
    title_te text,
    title_hi text,
    description text,
    printed_page_start int,
    printed_page_end int,
    pdf_page_start int,
    pdf_page_end int,
    created_at timestamptz not null default now(),
    unique (book_id, chapter_number)
);

-- 4. Resumable Batched Ingestion Jobs (for 300+ page PDFs)
create table if not exists public.book_ingestion_jobs (
    job_id text primary key,
    book_id text not null references public.source_books(book_id) on delete cascade,
    status text not null default 'queued' check (status in ('queued', 'running', 'paused', 'failed', 'completed')),
    batch_size int not null default 10 check (batch_size > 0),
    last_completed_pdf_page int not null default 0,
    total_pdf_pages int not null,
    failed_pages int[] not null default '{}',
    duplicate_pages int[] not null default '{}',
    estimated_cost_usd numeric(10, 4) not null default 0,
    actual_api_calls int not null default 0,
    error_log jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 5. Page-Level Raw Archive (strictly retains relationship to original PDF page)
create table if not exists public.book_raw_pages (
    page_uid text primary key,
    book_id text not null references public.source_books(book_id) on delete cascade,
    book_title text not null,
    source_filename text not null,
    pdf_page_number int not null check (pdf_page_number > 0),
    split_half text not null default 'full' check (split_half in ('full', 'left', 'right')),
    printed_page_number int,
    detected_orientation_deg int not null default 0 check (detected_orientation_deg in (0, 90, 180, 270)),
    extraction_method text not null default 'pymupdf_text' check (extraction_method in ('pymupdf_text', 'surya_ocr', 'hybrid', 'verified_manual_ocr')),
    original_language text not null check (original_language in ('en', 'te', 'hi', 'mixed')),
    original_language_text text not null,
    extracted_text text not null,
    ocr_confidence numeric(4, 3),
    ocr_flags text[] not null default '{}',
    content_sha256 text not null,
    is_duplicate_of_page int,
    preview_image_path text,
    review_status public.ocr_review_status not null default 'Extracted',
    workflow_status public.book_workflow_status not null default 'NEEDS_REVIEW',
    created_at timestamptz not null default now(),
    unique (book_id, pdf_page_number, split_half)
);

-- 6. Multi-Book Knowledge Passages (Strictly Human-Reviewed before RAG Activation)
create table if not exists public.knowledge_passages (
    passage_uid text primary key,
    book_id text not null references public.source_books(book_id) on delete cascade,
    book_title text not null,
    source_collection public.book_source_collection not null check (source_collection in ('go_sanjeevani', 'approved_book')),
    chapter_uid text references public.multi_book_chapters(chapter_uid) on delete set null,
    chapter_number int,
    section_code text,
    section_title text not null,
    section_title_en text,
    section_title_te text,
    section_title_hi text,
    printed_page_number int,
    printed_page_end int,
    pdf_page_number int,
    pdf_pages int[] not null default '{}',
    source_filename text not null,
    original_language text not null check (original_language in ('en', 'te', 'hi', 'mixed')),
    original_language_text text not null,
    extracted_text text not null,
    translated_en text,
    translated_hi text,
    translated_te text,
    applicable_species public.animal_species_tag[] not null default array['indigenous_cow'::public.animal_species_tag],
    applicable_breeds text[] not null default '{}',
    age_group text default 'all' check (age_group in ('calf', 'adult', 'pregnant', 'all')),
    treatment_systems text[] not null default '{}',
    symptoms_addressed text[] not null default '{}',
    target_conditions text[] not null default '{}',
    ingredients text[] not null default '{}',
    preparation_steps text[] not null default '{}',
    dosage_and_administration text,
    contraindications text,
    extracted_quantities jsonb not null default '[]'::jsonb,
    ocr_confidence numeric(4, 3),
    ocr_flags text[] not null default '{}',
    ocr_review_status public.ocr_review_status not null default 'Extracted',
    workflow_status public.book_workflow_status not null default 'NEEDS_REVIEW',
    is_active_for_rag boolean not null default false,
    preserves_legacy_chunk_id uuid references public.book_chunks(id) on delete set null,
    preserves_legacy_knowledge_id text,
    reviewed_by uuid references public.profiles(id) on delete set null,
    reviewed_at timestamptz,
    embedding vector(768),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint knowledge_passages_active_requires_approval check (
        is_active_for_rag = false or workflow_status = 'APPROVED_FOR_USE'
    )
);

create index if not exists knowledge_passages_book_idx on public.knowledge_passages (book_id, workflow_status, is_active_for_rag);
create index if not exists knowledge_passages_species_idx on public.knowledge_passages using gin (applicable_species);
create index if not exists knowledge_passages_embedding_idx on public.knowledge_passages using hnsw (embedding vector_cosine_ops) with (m = 16, ef_construction = 64);

-- 7. Cross-Book Contradiction Tracking Table
create table if not exists public.knowledge_conflicts (
    conflict_id text primary key,
    condition_key text not null,
    species public.animal_species_tag not null,
    passage_a_uid text not null references public.knowledge_passages(passage_uid) on delete cascade,
    passage_b_uid text not null references public.knowledge_passages(passage_uid) on delete cascade,
    conflict_summary text not null,
    resolution_status text not null default 'open_vet_review' check (resolution_status in ('open_vet_review', 'resolved_note', 'superseded')),
    vet_guidance_note text,
    resolved_by uuid references public.profiles(id) on delete set null,
    resolved_at timestamptz,
    created_at timestamptz not null default now()
);

-- 8. Strictly Separate Veterinarian-Reviewed Cases Collection
create table if not exists public.veterinarian_reviewed_cases (
    case_id text primary key,
    source_collection public.book_source_collection not null default 'vet_reviewed_case' check (source_collection = 'vet_reviewed_case'),
    species public.animal_species_tag not null default 'indigenous_cow',
    breed text,
    condition_category text not null,
    original_language text not null check (original_language in ('en', 'te', 'hi')),
    clinical_summary text not null,
    veterinarian_name text,
    veterinarian_id uuid references public.profiles(id) on delete set null,
    is_expert_approved boolean not null default false,
    reviewed_at timestamptz,
    created_at timestamptz not null default now()
);

-- 9. Non-Destructive Idempotent Backfill for Existing Go Sanjeevani Records
-- Strictly inspects existing flags: ONLY chunks already Verified & Published become APPROVED_FOR_USE.
insert into public.source_books (
    book_id,
    legacy_document_id,
    title,
    title_en,
    title_te,
    title_hi,
    author,
    author_en,
    author_te,
    publisher,
    original_language,
    total_pdf_pages,
    printed_page_count,
    missing_page_ranges,
    species_covered,
    breeds_covered,
    topics,
    source_type,
    source_collection,
    source_filename,
    ocr_status,
    verification_status,
    approval_status,
    is_active_for_rag,
    rights_status,
    permitted_use,
    version,
    notes
)
select
    'book-go-sanjeevani',
    bd.id,
    bd.title_en,
    bd.title_en,
    bd.title_te,
    'गो - संजीवनी',
    bd.author_en,
    bd.author_en,
    bd.author_te,
    bd.publisher_en,
    'te',
    bd.total_pdf_pages,
    bd.book_pages_present_count,
    bd.missing_book_page_ranges,
    array['indigenous_cow'::public.animal_species_tag, 'crossbred_cow'::public.animal_species_tag, 'cattle_general'::public.animal_species_tag],
    array['Ongole', 'Gir', 'Sahiwal', 'Punganur', 'Desi Indigenous Cattle'],
    array['Gowmata Health Management', 'Digestive', 'Reproductive Health', 'Parasitic Control', 'Nutrition', 'Emergency Protocols'],
    'physical_ocr_verified',
    'go_sanjeevani',
    bd.source_filename,
    'COMPLETE',
    'VERIFIED',
    'APPROVED_FOR_USE',
    true,
    'owner_supplied',
    'owner_authorized_rag',
    1,
    'Baseline Go Sanjeevani knowledge backfilled cleanly without altering existing approval metadata.'
from public.book_documents bd
where bd.source_filename = 'merged_1.pdf'
on conflict (book_id) do nothing;

insert into public.multi_book_chapters (
    chapter_uid,
    book_id,
    chapter_number,
    title,
    title_en,
    title_te,
    title_hi,
    description,
    printed_page_start,
    printed_page_end
)
select
    'book-go-sanjeevani::ch-' || bc.chapter_number,
    'book-go-sanjeevani',
    bc.chapter_number,
    bc.title_en,
    bc.title_en,
    bc.title_te,
    bc.title_hi,
    bc.description,
    bc.page_start,
    bc.page_end
from public.book_chapters bc
where exists (select 1 from public.source_books sb where sb.book_id = 'book-go-sanjeevani')
on conflict (chapter_uid) do nothing;

insert into public.knowledge_passages (
    passage_uid,
    book_id,
    book_title,
    source_collection,
    chapter_uid,
    chapter_number,
    section_code,
    section_title,
    section_title_en,
    section_title_te,
    section_title_hi,
    printed_page_number,
    printed_page_end,
    pdf_page_number,
    pdf_pages,
    source_filename,
    original_language,
    original_language_text,
    extracted_text,
    translated_en,
    translated_hi,
    translated_te,
    applicable_species,
    applicable_breeds,
    treatment_systems,
    symptoms_addressed,
    target_conditions,
    ingredients,
    preparation_steps,
    dosage_and_administration,
    contraindications,
    ocr_flags,
    ocr_review_status,
    workflow_status,
    is_active_for_rag,
    preserves_legacy_chunk_id,
    preserves_legacy_knowledge_id,
    embedding
)
select
    'book-go-sanjeevani::' || coalesce(bc.knowledge_id, bc.id::text),
    'book-go-sanjeevani',
    'Go - Sanjeevani',
    'go_sanjeevani',
    'book-go-sanjeevani::ch-' || coalesce(bc.chapter_number, ch.chapter_number),
    coalesce(bc.chapter_number, ch.chapter_number),
    bc.section_code,
    bc.section_title,
    coalesce(bc.section_title_en, bc.section_title),
    coalesce(bc.section_title_te, bc.section_title),
    coalesce(bc.section_title_hi, bc.section_title),
    bc.page_number,
    bc.page_end,
    case when array_length(bc.pdf_pages, 1) > 0 then bc.pdf_pages[1] else null end,
    coalesce(bc.pdf_pages, '{}'),
    coalesce(bc.source_filename, 'merged_1.pdf'),
    'te',
    coalesce(bc.verbatim_te, bc.content_te),
    coalesce(bc.verbatim_te, bc.content_te),
    bc.content_en,
    bc.content_hi,
    bc.content_te,
    array['indigenous_cow'::public.animal_species_tag, 'crossbred_cow'::public.animal_species_tag, 'cattle_general'::public.animal_species_tag],
    '{}',
    coalesce(bc.treatment_systems, '{}'),
    coalesce(bc.symptoms_addressed, '{}'),
    coalesce(bc.target_conditions, '{}'),
    coalesce(bc.ingredients, '{}'),
    coalesce(bc.preparation_steps, '{}'),
    bc.dosage_and_administration,
    bc.contraindications,
    coalesce(bc.ocr_flags, '{}'),
    coalesce(bc.review_status, case when bc.is_verified then 'Published'::public.ocr_review_status else 'Needs Review'::public.ocr_review_status end),
    case
        when bc.is_verified and bc.review_status in ('Verified', 'Published') then 'APPROVED_FOR_USE'::public.book_workflow_status
        else 'NEEDS_REVIEW'::public.book_workflow_status
    end,
    (bc.is_verified and bc.review_status in ('Verified', 'Published')),
    bc.id,
    bc.knowledge_id,
    bc.embedding
from public.book_chunks bc
left join public.book_chapters ch on ch.id = bc.chapter_id
where exists (select 1 from public.source_books sb where sb.book_id = 'book-go-sanjeevani')
on conflict (passage_uid) do nothing;

-- 10. Approved Multi-Book Vector Search RPC (strictly gated by species, active book & APPROVED_FOR_USE)
create or replace function public.match_approved_knowledge_passages(
    query_embedding vector(768),
    match_threshold float default 0.55,
    match_count int default 5,
    target_species public.animal_species_tag default null,
    filter_book_id text default null,
    filter_collection public.book_source_collection default null
)
returns table (
    passage_uid text,
    book_id text,
    book_title text,
    source_collection public.book_source_collection,
    chapter_number int,
    section_code text,
    section_title text,
    printed_page_number int,
    printed_page_end int,
    pdf_page_number int,
    original_language text,
    original_language_text text,
    translated_en text,
    translated_hi text,
    translated_te text,
    applicable_species public.animal_species_tag[],
    applicable_breeds text[],
    ingredients text[],
    preparation_steps text[],
    dosage_and_administration text,
    contraindications text,
    similarity float
)
language plpgsql
stable
as $$
begin
    return query
    select
        kp.passage_uid,
        kp.book_id,
        kp.book_title,
        kp.source_collection,
        kp.chapter_number,
        kp.section_code,
        kp.section_title,
        kp.printed_page_number,
        kp.printed_page_end,
        kp.pdf_page_number,
        kp.original_language,
        kp.original_language_text,
        kp.translated_en,
        kp.translated_hi,
        kp.translated_te,
        kp.applicable_species,
        kp.applicable_breeds,
        kp.ingredients,
        kp.preparation_steps,
        kp.dosage_and_administration,
        kp.contraindications,
        1 - (kp.embedding <=> query_embedding) as similarity
    from public.knowledge_passages kp
    join public.source_books sb on sb.book_id = kp.book_id
    where sb.approval_status = 'APPROVED_FOR_USE'
      and sb.is_active_for_rag = true
      and kp.workflow_status = 'APPROVED_FOR_USE'
      and kp.is_active_for_rag = true
      and kp.embedding is not null
      and (target_species is null or target_species = any(kp.applicable_species))
      and (filter_book_id is null or kp.book_id = filter_book_id)
      and (filter_collection is null or kp.source_collection = filter_collection)
      and 1 - (kp.embedding <=> query_embedding) > match_threshold
    order by kp.embedding <=> query_embedding
    limit match_count;
end;
$$;

-- 11. RLS Policies for Phase 1 Multi-Book Tables
alter table public.source_books enable row level security;
alter table public.multi_book_chapters enable row level security;
alter table public.book_ingestion_jobs enable row level security;
alter table public.book_raw_pages enable row level security;
alter table public.knowledge_passages enable row level security;
alter table public.knowledge_conflicts enable row level security;
alter table public.veterinarian_reviewed_cases enable row level security;

create policy "Public read approved active source_books" on public.source_books
    for select using (approval_status = 'APPROVED_FOR_USE' and is_active_for_rag = true);
create policy "Admins vets manage source_books" on public.source_books
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));

create policy "Public read multi_book_chapters of approved active books" on public.multi_book_chapters
    for select using (exists (select 1 from public.source_books sb where sb.book_id = multi_book_chapters.book_id and sb.approval_status = 'APPROVED_FOR_USE' and sb.is_active_for_rag = true));
create policy "Admins vets manage multi_book_chapters" on public.multi_book_chapters
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));

create policy "Admins vets manage book_ingestion_jobs" on public.book_ingestion_jobs
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));
create policy "Admins vets manage book_raw_pages" on public.book_raw_pages
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));

create policy "Public read approved active knowledge_passages" on public.knowledge_passages
    for select using (workflow_status = 'APPROVED_FOR_USE' and is_active_for_rag = true);
create policy "Admins vets manage knowledge_passages" on public.knowledge_passages
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));

create policy "Admins vets manage knowledge_conflicts" on public.knowledge_conflicts
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));
create policy "Public read approved veterinarian_reviewed_cases" on public.veterinarian_reviewed_cases
    for select using (is_expert_approved = true);
create policy "Admins vets manage veterinarian_reviewed_cases" on public.veterinarian_reviewed_cases
    for all using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));
