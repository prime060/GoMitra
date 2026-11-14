-- ============================================================================
-- GOMITRA MIGRATION 002: Go Sanjeevani Knowledge Base & Vector Store
-- ============================================================================

create extension if not exists "vector";

-- Book Chapters
create table if not exists public.book_chapters (
    id uuid primary key default gen_random_uuid(),
    chapter_number int not null unique,
    title_te text not null,
    title_en text not null,
    title_hi text not null,
    description text,
    page_start int not null,
    page_end int not null,
    created_at timestamptz default now()
);

-- Book Knowledge Chunks (Verified Go Sanjeevani Excerpts)
create table if not exists public.book_chunks (
    id uuid primary key default gen_random_uuid(),
    chapter_id uuid not null references public.book_chapters(id) on delete cascade,
    section_title text not null,
    page_number int not null,
    content_te text not null, -- Original verified Telugu text
    content_en text not null, -- Verified English translation
    content_hi text not null, -- Verified Hindi translation
    symptoms_addressed text[],
    target_conditions text[],
    ingredients text[],
    preparation_steps text[],
    dosage_and_administration text,
    contraindications text,
    red_flag_triggers text[],
    embedding vector(768), -- Gemini text-embedding-004
    is_verified boolean default false,
    verified_by uuid references public.profiles(id),
    verified_at timestamptz,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Cosine Distance HNSW Index for fast semantic vector search
create index if not exists book_chunks_embedding_idx on public.book_chunks 
using hnsw (embedding vector_cosine_ops)
with (m = 16, ef_construction = 64);

-- Full-text search index for keyword fallback
create index if not exists book_chunks_fts_en on public.book_chunks using gin (to_tsvector('english', content_en));

-- Surabhi AI Conversations & Messages (Audit Logging)
create table if not exists public.ai_conversations (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete set null,
    language text default 'te',
    session_title text,
    created_at timestamptz default now()
);

create table if not exists public.ai_messages (
    id uuid primary key default gen_random_uuid(),
    conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
    role text not null check (role in ('user', 'assistant', 'system')),
    content text not null,
    audio_url text,
    image_url text,
    cited_chunk_ids uuid[],
    retrieval_similarity_scores float[],
    emergency_flagged boolean default false,
    red_flag_symptoms_detected text[],
    user_feedback text check (user_feedback in ('helpful', 'unhelpful', 'dangerous', 'inaccurate')),
    created_at timestamptz default now()
);

-- RPC Function for Grounded Vector Match
create or replace function match_book_chunks(
    query_embedding vector(768),
    match_threshold float,
    match_count int
)
returns table (
    id uuid,
    chapter_id uuid,
    section_title text,
    page_number int,
    content_te text,
    content_en text,
    content_hi text,
    ingredients text[],
    preparation_steps text[],
    dosage_and_administration text,
    contraindications text,
    red_flag_triggers text[],
    similarity float
)
language plpgsql
stable
as $$
begin
    return query
    select
        bc.id,
        bc.chapter_id,
        bc.section_title,
        bc.page_number,
        bc.content_te,
        bc.content_en,
        bc.content_hi,
        bc.ingredients,
        bc.preparation_steps,
        bc.dosage_and_administration,
        bc.contraindications,
        bc.red_flag_triggers,
        1 - (bc.embedding <=> query_embedding) as similarity
    from public.book_chunks bc
    where bc.is_verified = true
      and 1 - (bc.embedding <=> query_embedding) > match_threshold
    order by bc.embedding <=> query_embedding
    limit match_count;
end;
$$;
