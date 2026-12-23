-- ============================================================================
-- GOMITRA MIGRATION 005: Complete Go Sanjeevani Knowledge Architecture
-- - Authoritative book documents, chapters, pages, extracted staging, categories
-- - Review workflow enum ('Extracted','Needs Review','Reviewed','Verified','Published')
-- - Metadata-filtered pgvector RAG RPC strictly gated to Verified/Published entries
-- - Strict isolation from Farmer-Reported / Expert-Reviewed Case Knowledge
-- ============================================================================

-- 1. Review Workflow Enum
do $$
begin
    if not exists (select 1 from pg_type where typname = 'ocr_review_status') then
        create type public.ocr_review_status as enum (
            'Extracted',
            'Needs Review',
            'Reviewed',
            'Verified',
            'Published'
        );
    end if;
end $$;

-- 2. Book Documents Registry (Source Traceability)
create table if not exists public.book_documents (
    id uuid primary key default gen_random_uuid(),
    title_te text not null,
    title_en text not null,
    author_te text not null,
    author_en text not null,
    publisher_te text not null,
    publisher_en text not null,
    source_filename text not null unique,
    total_pdf_pages int not null,
    book_pages_present_count int not null,
    missing_book_page_ranges text[] not null default '{}',
    created_at timestamptz default now()
);

-- 3. Knowledge Categories
create table if not exists public.book_categories (
    id serial primary key,
    slug text not null unique,
    name_en text not null,
    name_te text not null,
    name_hi text not null
);

insert into public.book_categories (slug, name_en, name_te, name_hi) values
('gowmata-health-management', 'Gowmata Health Management', 'గోమాత ఆరోగ్య నిర్వహణ', 'गोमाता स्वास्थ्य प्रबंधन'),
('calf-care', 'Calf Care', 'లేగదూడల సంరక్షణ', 'बछड़ों की देखभाल'),
('digestive-gi', 'Digestive and GI Conditions', 'జీర్ణకోశ సమస్యలు', 'पाचन संबंधी रोग'),
('respiratory', 'Respiratory Conditions', 'శ్వాసకోశ వ్యాధులు', 'श्वसन संबंधी रोग'),
('eye-ear', 'Eye and Ear Conditions', 'కంటి మరియు చెవి సమస్యలు', 'आंख और कान की समस्याएं'),
('skin-wounds', 'Skin, Wounds and External Care', 'చర్మ వ్యాధులు మరియు గాయాలు', 'त्वचा रोग और घाव'),
('musculoskeletal', 'Horns, Hooves and Musculoskeletal', 'కొమ్ములు, గిట్టలు మరియు కీళ్ళు', 'सींग, खुर और हड्डियों के रोग'),
('urinary-male', 'Urinary and Male Reproductive', 'మూత్ర మరియు పురుష జననేంద్రియ సమస్యలు', 'मूत्र और नर प्रजनन समस्याएं'),
('parasitic-control', 'Parasitic Control', 'అంతర మరియు బాహ్య పరాన్నజీవుల నివారణ', 'परजीवी नियंत्रण'),
('systemic-infectious', 'Systemic and Infectious Diseases', 'జ్వరం మరియు అంటువ్యాధులు', 'बुखार और संक्रामक रोग'),
('toxicities-emergencies', 'Toxicities, Bites and Emergencies', 'విషప్రభావాలు మరియు అత్యవసర పరిస్థితులు', 'विषाक्तता और आपातकालीन स्थितियां'),
('nutrition-deficiency', 'Nutrition, Deficiency and Herd Management', 'పోషణ మరియు ఖనిజ లోపాలు', 'पोषण और खनिज की कमी'),
('reproductive-health', 'Reproductive Health', 'పునరుత్పత్తి మరియు పొదుగు ఆరోగ్యం', 'प्रजनन और थन स्वास्थ्य'),
('preventive-care', 'Preventive Care', 'వ్యాధి నిరోధక టీకాలు మరియు జాగ్రత్తలు', 'निवारक देखभाल और टीकाकरण'),
('precautions-warnings', 'Precautions and Warnings', 'ముఖ్య జాగ్రత్తలు మరియు హెచ్చరికలు', 'सावधानियां और चेतावनियां'),
('veterinary-tables', 'Veterinary Reference Tables', 'పశువైద్య మందుల పట్టికలు', 'पशु चिकित्सा औषधि तालिकाएं')
on conflict (slug) do nothing;

-- 4. Raw Preserved Book Pages (Verbatim Telugu OCR Archive)
create table if not exists public.book_pages (
    id uuid primary key default gen_random_uuid(),
    document_id uuid references public.book_documents(id) on delete cascade,
    book_page int not null,
    book_page_end int,
    pdf_pages int[] not null default '{}',
    source_filename text not null,
    source_batch text not null,
    ocr_review_status public.ocr_review_status not null default 'Extracted',
    ocr_flags text[] not null default '{}',
    verbatim_te text not null,
    created_at timestamptz default now(),
    unique (source_filename, book_page)
);

-- 5. Extracted Book Sections Staging (All 284 TOC sections & tables with review workflow)
create table if not exists public.extracted_book_sections (
    id uuid primary key default gen_random_uuid(),
    document_id uuid references public.book_documents(id) on delete cascade,
    knowledge_id text not null unique,
    section_code text not null,
    chapter_number int not null,
    category text not null,
    topic_te text not null,
    book_page_start int not null,
    book_page_end int not null,
    pdf_pages int[] not null default '{}',
    source_filename text not null,
    source_batches text[] not null default '{}',
    treatment_systems text[] not null default '{}',
    related_tables text[] not null default '{}',
    ocr_flags text[] not null default '{}',
    verification_status public.ocr_review_status not null default 'Extracted',
    verbatim_te text not null,
    reviewed_by uuid references public.profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz default now()
);

-- 6. Extend Book Chapters & Verified Knowledge Chunks
alter table public.book_chapters
    add column if not exists document_id uuid references public.book_documents(id) on delete set null,
    add column if not exists description_te text,
    add column if not exists description_hi text;

alter table public.book_chunks
    add column if not exists knowledge_id text unique,
    add column if not exists section_code text,
    add column if not exists chapter_number int,
    add column if not exists category text,
    add column if not exists subcategory text,
    add column if not exists treatment_systems text[] default '{}',
    add column if not exists section_title_en text,
    add column if not exists section_title_te text,
    add column if not exists section_title_hi text,
    add column if not exists verbatim_te text,
    add column if not exists ingredients_te text[] default '{}',
    add column if not exists ingredients_hi text[] default '{}',
    add column if not exists preparation_steps_te text[] default '{}',
    add column if not exists preparation_steps_hi text[] default '{}',
    add column if not exists dosage_te text,
    add column if not exists dosage_hi text,
    add column if not exists contraindications_te text,
    add column if not exists contraindications_hi text,
    add column if not exists page_end int,
    add column if not exists pdf_pages int[] default '{}',
    add column if not exists source_filename text default 'merged_1.pdf',
    add column if not exists source_batch text,
    add column if not exists related_sections text[] default '{}',
    add column if not exists follow_up_questions jsonb default '{}'::jsonb,
    add column if not exists ocr_flags text[] default '{}',
    add column if not exists translation_reviewed boolean default false,
    add column if not exists review_status public.ocr_review_status default 'Extracted';

-- Useful metadata indexes for RAG filtering
create index if not exists book_chunks_review_status_idx on public.book_chunks (review_status, is_verified);
create index if not exists book_chunks_chapter_num_idx on public.book_chunks (chapter_number);
create index if not exists book_chunks_category_idx on public.book_chunks (category);

-- 7. Separate Collection: Farmer-Reported and Expert-Reviewed Case Knowledge (Section 11)
-- Strictly quarantined from authoritative Go Sanjeevani book RAG queries
create table if not exists public.farmer_case_knowledge (
    id uuid primary key default gen_random_uuid(),
    source_post_id uuid references public.community_posts(id) on delete set null,
    farmer_name text,
    village_state text,
    cattle_breed text,
    condition_category text not null,
    language text default 'te' check (language in ('en', 'te', 'hi')),
    farmer_report_text text not null,
    expert_review_notes text,
    is_expert_approved boolean default false,
    reviewed_by uuid references public.profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz default now()
);

-- 8. Enhanced Grounded Vector + Metadata Filter RPC (Strictly Verified & Published Only)
create or replace function public.match_book_chunks(
    query_embedding vector(768),
    match_threshold float default 0.55,
    match_count int default 5,
    filter_chapter int default null,
    filter_category text default null,
    filter_system text default null
)
returns table (
    id uuid,
    knowledge_id text,
    section_code text,
    chapter_id uuid,
    chapter_number int,
    category text,
    section_title text,
    section_title_en text,
    section_title_te text,
    section_title_hi text,
    page_number int,
    page_end int,
    content_te text,
    content_en text,
    content_hi text,
    verbatim_te text,
    treatment_systems text[],
    ingredients text[],
    ingredients_te text[],
    ingredients_hi text[],
    preparation_steps text[],
    preparation_steps_te text[],
    preparation_steps_hi text[],
    dosage_and_administration text,
    dosage_te text,
    dosage_hi text,
    contraindications text,
    contraindications_te text,
    contraindications_hi text,
    red_flag_triggers text[],
    related_sections text[],
    review_status public.ocr_review_status,
    similarity float
)
language plpgsql
stable
as $$
begin
    return query
    select
        bc.id,
        bc.knowledge_id,
        bc.section_code,
        bc.chapter_id,
        bc.chapter_number,
        bc.category,
        bc.section_title,
        bc.section_title_en,
        bc.section_title_te,
        bc.section_title_hi,
        bc.page_number,
        bc.page_end,
        bc.content_te,
        bc.content_en,
        bc.content_hi,
        bc.verbatim_te,
        bc.treatment_systems,
        bc.ingredients,
        bc.ingredients_te,
        bc.ingredients_hi,
        bc.preparation_steps,
        bc.preparation_steps_te,
        bc.preparation_steps_hi,
        bc.dosage_and_administration,
        bc.dosage_te,
        bc.dosage_hi,
        bc.contraindications,
        bc.contraindications_te,
        bc.contraindications_hi,
        bc.red_flag_triggers,
        bc.related_sections,
        bc.review_status,
        1 - (bc.embedding <=> query_embedding) as similarity
    from public.book_chunks bc
    where bc.is_verified = true
      and bc.review_status in ('Verified', 'Published')
      and bc.translation_reviewed = true
      and bc.embedding is not null
      and (filter_chapter is null or bc.chapter_number = filter_chapter)
      and (filter_category is null or bc.category = filter_category)
      and (filter_system is null or filter_system = any(bc.treatment_systems))
      and 1 - (bc.embedding <=> query_embedding) > match_threshold
    order by bc.embedding <=> query_embedding
    limit match_count;
end;
$$;

-- 9. RLS Policies for New Tables
alter table public.book_documents enable row level security;
alter table public.book_categories enable row level security;
alter table public.book_pages enable row level security;
alter table public.extracted_book_sections enable row level security;
alter table public.farmer_case_knowledge enable row level security;

drop policy if exists "Public read book_documents" on public.book_documents;
drop policy if exists "Public read book_categories" on public.book_categories;
drop policy if exists "Admins vets manage book_pages" on public.book_pages;
drop policy if exists "Admins vets manage extracted_book_sections" on public.extracted_book_sections;
drop policy if exists "Public read approved farmer_case_knowledge" on public.farmer_case_knowledge;

create policy "Public read book_documents" on public.book_documents for select using (true);
create policy "Public read book_categories" on public.book_categories for select using (true);
create policy "Admins vets manage book_pages" on public.book_pages for all
    using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));
create policy "Admins vets manage extracted_book_sections" on public.extracted_book_sections for all
    using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));
create policy "Public read approved farmer_case_knowledge" on public.farmer_case_knowledge for select
    using (is_expert_approved = true);
