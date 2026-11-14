-- ============================================================================
-- GOMITRA MIGRATION 003: Row Level Security (RLS) Policies
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.cows enable row level security;
alter table public.health_records enable row level security;
alter table public.vaccination_records enable row level security;
alter table public.book_chapters enable row level security;
alter table public.book_chunks enable row level security;
alter table public.reminders enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

-- Drop existing if re-running
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Farmers manage own cows" on public.cows;
drop policy if exists "Farmers manage own cow health records" on public.health_records;
drop policy if exists "Farmers manage own cow vaccinations" on public.vaccination_records;
drop policy if exists "Anyone can read verified book chapters" on public.book_chapters;
drop policy if exists "Anyone can read verified book chunks" on public.book_chunks;
drop policy if exists "Admins and Vets manage book chunks" on public.book_chunks;
drop policy if exists "Users manage own reminders" on public.reminders;
drop policy if exists "Public can view approved posts" on public.community_posts;
drop policy if exists "Users can create posts" on public.community_posts;
drop policy if exists "Users can edit own posts" on public.community_posts;
drop policy if exists "Users manage own AI conversations" on public.ai_conversations;
drop policy if exists "Users manage own AI messages" on public.ai_messages;

-- Profiles: Users manage own profile
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Cows: Farmers only access their own animals
create policy "Farmers manage own cows" on public.cows for all using (auth.uid() = owner_id);

-- Health Records: Private to cow owner
create policy "Farmers manage own cow health records" on public.health_records for all
using (auth.uid() = recorded_by or exists (select 1 from public.cows where id = health_records.cow_id and owner_id = auth.uid()));

-- Vaccination Records: Private to cow owner
create policy "Farmers manage own cow vaccinations" on public.vaccination_records for all
using (exists (select 1 from public.cows where id = vaccination_records.cow_id and owner_id = auth.uid()));

-- Book Knowledge: Read-only for authenticated & public users; write only for admin/vet
create policy "Anyone can read verified book chapters" on public.book_chapters for select using (true);
create policy "Anyone can read verified book chunks" on public.book_chunks for select using (is_verified = true);
create policy "Admins and Vets manage book chunks" on public.book_chunks for all
using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'veterinarian')));

-- Reminders: Private to creator
create policy "Users manage own reminders" on public.reminders for all using (auth.uid() = user_id);

-- Community: All can read approved posts; authors manage their posts
create policy "Public can view approved posts" on public.community_posts for select using (status = 'approved');
create policy "Users can create posts" on public.community_posts for insert with check (auth.uid() = author_id);
create policy "Users can edit own posts" on public.community_posts for update using (auth.uid() = author_id);

-- AI Conversations & Messages: Users see only their own history
create policy "Users manage own AI conversations" on public.ai_conversations for all using (auth.uid() = user_id);
create policy "Users manage own AI messages" on public.ai_messages for all
using (exists (select 1 from public.ai_conversations where id = ai_messages.conversation_id and user_id = auth.uid()));
