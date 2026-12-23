-- ============================================================================
-- GOMITRA MIGRATION 006 ROLLBACK: Safe Clean Teardown of Phase 1 Multi-Book Schema
--
-- Leaves ALL existing 001–005 tables, Go Sanjeevani chapters/pages/chunks,
-- cows, health records, reminders, and community posts 100% UNTOUCHED.
-- Run ONLY if rolling back Migration 006.
-- ============================================================================

drop function if exists public.match_approved_knowledge_passages(
    vector(768),
    float,
    int,
    public.animal_species_tag,
    text,
    public.book_source_collection
);

drop table if exists public.veterinarian_reviewed_cases;
drop table if exists public.knowledge_conflicts;
drop table if exists public.knowledge_passages;
drop table if exists public.book_raw_pages;
drop table if exists public.book_ingestion_jobs;
drop table if exists public.multi_book_chapters;
drop table if exists public.source_books;

drop type if exists public.animal_species_tag;
drop type if exists public.book_source_collection;
drop type if exists public.book_workflow_status;
