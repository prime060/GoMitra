-- ============================================================================
-- GOMITRA MIGRATION 001: Initial Schema (Extensions, Enums, Core Entities)
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Enum types
create type user_role as enum ('farmer', 'paravet', 'veterinarian', 'admin');
create type cattle_gender as enum ('cow', 'bull', 'heifer', 'calf');
create type cattle_species as enum ('indigenous_cow', 'crossbred_cow', 'buffalo');
create type lactation_stage as enum ('dry', 'early', 'mid', 'late', 'pregnant_lactating', 'not_applicable');
create type severity_level as enum ('mild', 'moderate', 'severe', 'emergency');
create type post_status as enum ('pending_review', 'approved', 'flagged', 'rejected');

-- Profiles
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null,
    phone_number text unique,
    preferred_language text default 'te' check (preferred_language in ('en', 'te', 'hi')),
    role user_role default 'farmer',
    state text default 'Andhra Pradesh',
    district text,
    mandal text,
    village text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Cows
create table if not exists public.cows (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references public.profiles(id) on delete cascade,
    tag_number text,
    name text not null,
    species cattle_species default 'indigenous_cow',
    breed text default 'Desi / Local',
    gender cattle_gender default 'cow',
    date_of_birth date,
    lactation_stage lactation_stage default 'dry',
    calving_count int default 0,
    photo_url text,
    is_active boolean default true,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Health Records
create table if not exists public.health_records (
    id uuid primary key default gen_random_uuid(),
    cow_id uuid not null references public.cows(id) on delete cascade,
    recorded_by uuid not null references public.profiles(id),
    incident_date date default current_date,
    symptoms text[] not null,
    diagnosis_notes text,
    is_traditional_treatment boolean default true,
    treatment_applied text,
    book_remedy_id uuid,
    veterinarian_consulted boolean default false,
    veterinarian_name text,
    follow_up_date date,
    photo_evidence_urls text[],
    created_at timestamptz default now()
);

-- Vaccination Records
create table if not exists public.vaccination_records (
    id uuid primary key default gen_random_uuid(),
    cow_id uuid not null references public.cows(id) on delete cascade,
    vaccine_name text not null,
    administered_date date not null,
    next_due_date date not null,
    batch_number text,
    administered_by text,
    created_at timestamptz default now()
);

-- Reminders & Health Calendar
create table if not exists public.reminders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    cow_id uuid references public.cows(id) on delete set null,
    title text not null,
    description text,
    reminder_type text not null check (reminder_type in ('vaccination', 'deworming', 'heat_check', 'calving_due', 'medication', 'custom')),
    due_date timestamptz not null,
    is_completed boolean default false,
    completed_at timestamptz,
    created_at timestamptz default now()
);

-- Community (Isolated from RAG store)
create table if not exists public.community_posts (
    id uuid primary key default gen_random_uuid(),
    author_id uuid not null references public.profiles(id) on delete cascade,
    title text not null,
    content text not null,
    language text default 'te',
    symptom_tags text[],
    photo_urls text[],
    status post_status default 'approved',
    reviewed_by uuid references public.profiles(id),
    review_notes text,
    upvotes_count int default 0,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create table if not exists public.community_comments (
    id uuid primary key default gen_random_uuid(),
    post_id uuid not null references public.community_posts(id) on delete cascade,
    author_id uuid not null references public.profiles(id) on delete cascade,
    content text not null,
    created_at timestamptz default now()
);
