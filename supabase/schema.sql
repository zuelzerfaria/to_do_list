-- Schema da aplicacao de to-do list (idempotente: pode re-rodar com seguranca)
-- Rode no SQL Editor do Supabase (Dashboard > SQL Editor > New query)

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  show_on_main boolean not null default false,
  has_daily_goal boolean not null default false,
  daily_target integer,
  total_target integer,
  total_progress integer not null default 0,
  unit text,
  last_checked_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Novas colunas (adicionadas em evolucoes posteriores)
alter table public.tasks add column if not exists due_date date;
alter table public.tasks add column if not exists color text;

-- Constraint de categoria (recriada caso mude no futuro)
alter table public.tasks
  drop constraint if exists tasks_category_check;

alter table public.tasks
  add constraint tasks_category_check
  check (category in ('trabalho', 'faculdade', 'pessoal'));

create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_completed_at_idx on public.tasks (completed_at);
create index if not exists tasks_due_date_idx on public.tasks (due_date);

alter table public.tasks enable row level security;

drop policy if exists "users manage own tasks" on public.tasks;

create policy "users manage own tasks"
  on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
