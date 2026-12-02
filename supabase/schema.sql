-- Кітапхана: база для входа, личного кабинета, комментариев и админки.
-- Как применить: Supabase → SQL Editor → New query → вставьте весь файл → Run.
-- Потом сделайте себя администратором (в самом конце файла).

-- ===== Профили читателей =====
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  name text default '',
  role text not null default 'user' check (role in ('user','admin')),
  blocked boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);
alter table public.profiles enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_blocked() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select blocked from public.profiles where id = auth.uid()), true)
$$;

-- Новый пользователь → профиль
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', ''),
          -- самый первый читатель становится администратором автоматически
          case when exists (select 1 from public.profiles where role = 'admin') then 'user' else 'admin' end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Обычный пользователь не может сам поменять себе роль или снять блокировку
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.blocked := old.blocked;
    new.email := old.email;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: update own or admin" on public.profiles;
create policy "profiles: update own or admin" on public.profiles for update
  using (id = auth.uid() or public.is_admin());

-- Сайт вызывает это при каждом входе: создаёт профиль, если его нет,
-- и назначает админа, если админа ещё нет.
create or replace function public.ensure_profile() returns public.profiles
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if auth.uid() is null then return null; end if;
  insert into public.profiles (id, email, name)
    select id, email, coalesce(raw_user_meta_data->>'name', '') from auth.users where id = auth.uid()
    on conflict (id) do nothing;
  if not exists (select 1 from public.profiles where role = 'admin') then
    update public.profiles set role = 'admin' where id = auth.uid();
  end if;
  select * into p from public.profiles where id = auth.uid();
  return p;
end $$;
grant execute on function public.ensure_profile() to authenticated;

-- ===== Личный кабинет: книги, прогресс, слова =====
create table if not exists public.user_state (
  user_id uuid primary key references public.profiles on delete cascade default auth.uid(),
  state jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists "state: own" on public.user_state;
create policy "state: own" on public.user_state for all
  using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_blocked());

-- ===== Комментарии под книгами =====
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  book_id int not null,
  user_id uuid not null references public.profiles on delete cascade default auth.uid(),
  author_name text not null default '',
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists comments_book on public.comments (book_id, created_at desc);
alter table public.comments enable row level security;

create or replace function public.comment_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.author_name := coalesce(nullif((select name from public.profiles where id = auth.uid()), ''), 'Читатель');
  new.created_at := now();
  return new;
end $$;
drop trigger if exists comment_author on public.comments;
create trigger comment_author before insert on public.comments
  for each row execute function public.comment_author();

drop policy if exists "comments: everyone reads" on public.comments;
create policy "comments: everyone reads" on public.comments for select using (true);
drop policy if exists "comments: members write" on public.comments;
create policy "comments: members write" on public.comments for insert
  with check (auth.uid() is not null and not public.is_blocked());
drop policy if exists "comments: delete own or admin" on public.comments;
create policy "comments: delete own or admin" on public.comments for delete
  using (user_id = auth.uid() or public.is_admin());

-- ===== Читатели, которые зарегистрировались до запуска этого файла =====
insert into public.profiles (id, email, name)
  select id, email, coalesce(raw_user_meta_data->>'name', '') from auth.users
  on conflict (id) do nothing;

-- ===== Администратор =====
-- Если администратора ещё нет, им становится самый первый зарегистрированный читатель,
-- и его почта считается подтверждённой.
do $$
declare first_id uuid;
begin
  if not exists (select 1 from public.profiles where role = 'admin') then
    select id into first_id from auth.users order by created_at limit 1;
    if first_id is not null then
      update public.profiles set role = 'admin' where id = first_id;
      update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = first_id;
    end if;
  end if;
end $$;

-- Сделать администратором другого читателя:
-- update public.profiles set role = 'admin' where email = 'почта@example.com';
