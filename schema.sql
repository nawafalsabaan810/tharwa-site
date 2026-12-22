-- THARWA database setup. Run once in each Supabase project: SQL Editor > New query > paste > Run.
begin;

create table public.site         (id text primary key check (char_length(id) <= 64), data jsonb not null, created_at timestamptz not null default now());
create table public.applications (like public.site including all);
create table public.members      (like public.site including all);
create table public.messages     (like public.site including all);
create table public.admins       (user_id uuid primary key references auth.users(id) on delete cascade);

alter table public.site         enable row level security;
alter table public.applications enable row level security;
alter table public.members      enable row level security;
alter table public.messages     enable row level security;
alter table public.admins       enable row level security;   -- no policies: only you, in this editor, can change who is an admin

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

revoke all on public.site, public.applications, public.members, public.messages, public.admins from anon, authenticated;
grant select on public.site to anon, authenticated;
grant insert on public.applications, public.messages to anon;
grant insert, update on public.site to authenticated;
grant select, insert, update, delete on public.applications, public.members, public.messages to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- everyone can read the site text; only admins change it
create policy read_site  on public.site for select to anon, authenticated using (true);
create policy admin_site on public.site for all    to authenticated using (public.is_admin()) with check (public.is_admin());

-- the public can send an application or a message, and can never read any back
create policy send_application on public.applications for insert to anon, authenticated with check (
  data->>'status' = 'New'
  and jsonb_typeof(data->'answers') = 'array'
  and octet_length(data::text) < 60000
  and coalesce((select s.data->>'open' from public.site s where s.id = 'form'), 'true') <> 'false');
create policy send_message on public.messages for insert to anon, authenticated with check (
  case when jsonb_typeof(data->'items') = 'array' then jsonb_array_length(data->'items') = 1 else false end
  and octet_length(data::text) < 12000);

create policy admin_applications on public.applications for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_members      on public.members      for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_messages     on public.messages     for all to authenticated using (public.is_admin()) with check (public.is_admin());

commit;
