create extension if not exists pgcrypto;

create table if not exists public.tournament_stages (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  stage_type text not null default 'groups',
  order_index integer not null default 1,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_tournament_stages_tournament
  on public.tournament_stages (tournament_id, order_index);

create table if not exists public.tournament_groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  stage_id uuid not null references public.tournament_stages(id) on delete cascade,
  name text not null,
  group_order integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_tournament_groups_tournament
  on public.tournament_groups (tournament_id, stage_id, group_order);

alter table public.tournament_participants
  add column if not exists phone text,
  add column if not exists group_id uuid references public.tournament_groups(id) on delete set null;

alter table public.tournament_teams
  add column if not exists group_id uuid references public.tournament_groups(id) on delete set null;

alter table public.tournaments
  add column if not exists settings jsonb not null default '{
    "allow_individual_registration": true,
    "allow_team_registration": true,
    "group_mode_enabled": true,
    "knockout_mode_enabled": true,
    "scoring_type": "games",
    "group_best_of": 1,
    "knockout_best_of": 1,
    "group_target_games": 6,
    "knockout_target_games": 6
  }'::jsonb;

create table if not exists public.tournament_matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  stage_id uuid not null references public.tournament_stages(id) on delete cascade,
  group_id uuid references public.tournament_groups(id) on delete cascade,
  phase text not null default 'groups',
  round_number integer not null default 1,
  match_order integer not null default 1,
  status text not null default 'pending',
  side_a_team_id uuid references public.tournament_teams(id) on delete set null,
  side_b_team_id uuid references public.tournament_teams(id) on delete set null,
  side_a_player_1_id uuid references public.tournament_participants(id) on delete set null,
  side_a_player_2_id uuid references public.tournament_participants(id) on delete set null,
  side_b_player_1_id uuid references public.tournament_participants(id) on delete set null,
  side_b_player_2_id uuid references public.tournament_participants(id) on delete set null,
  side_a_score integer,
  side_b_score integer,
  winner_side text,
  scheduled_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_tournament_matches_tournament
  on public.tournament_matches (tournament_id, stage_id, phase, group_id, match_order);

alter table public.tournament_stages enable row level security;
alter table public.tournament_groups enable row level security;
alter table public.tournament_matches enable row level security;

drop policy if exists "tournament_stages_select_authenticated" on public.tournament_stages;
create policy "tournament_stages_select_authenticated"
on public.tournament_stages
for select
to authenticated
using (true);

drop policy if exists "tournament_stages_insert_authenticated" on public.tournament_stages;
create policy "tournament_stages_insert_authenticated"
on public.tournament_stages
for insert
to authenticated
with check (true);

drop policy if exists "tournament_stages_update_authenticated" on public.tournament_stages;
create policy "tournament_stages_update_authenticated"
on public.tournament_stages
for update
to authenticated
using (true)
with check (true);

drop policy if exists "tournament_stages_delete_authenticated" on public.tournament_stages;
create policy "tournament_stages_delete_authenticated"
on public.tournament_stages
for delete
to authenticated
using (true);

drop policy if exists "tournament_groups_select_authenticated" on public.tournament_groups;
create policy "tournament_groups_select_authenticated"
on public.tournament_groups
for select
to authenticated
using (true);

drop policy if exists "tournament_groups_insert_authenticated" on public.tournament_groups;
create policy "tournament_groups_insert_authenticated"
on public.tournament_groups
for insert
to authenticated
with check (true);

drop policy if exists "tournament_groups_update_authenticated" on public.tournament_groups;
create policy "tournament_groups_update_authenticated"
on public.tournament_groups
for update
to authenticated
using (true)
with check (true);

drop policy if exists "tournament_groups_delete_authenticated" on public.tournament_groups;
create policy "tournament_groups_delete_authenticated"
on public.tournament_groups
for delete
to authenticated
using (true);

drop policy if exists "tournament_matches_select_authenticated" on public.tournament_matches;
create policy "tournament_matches_select_authenticated"
on public.tournament_matches
for select
to authenticated
using (true);

drop policy if exists "tournament_matches_insert_authenticated" on public.tournament_matches;
create policy "tournament_matches_insert_authenticated"
on public.tournament_matches
for insert
to authenticated
with check (true);

drop policy if exists "tournament_matches_update_authenticated" on public.tournament_matches;
create policy "tournament_matches_update_authenticated"
on public.tournament_matches
for update
to authenticated
using (true)
with check (true);

drop policy if exists "tournament_matches_delete_authenticated" on public.tournament_matches;
create policy "tournament_matches_delete_authenticated"
on public.tournament_matches
for delete
to authenticated
using (true);