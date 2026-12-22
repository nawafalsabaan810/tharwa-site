-- Admin roles and permissions. Run once in each Supabase project, after schema.sql: SQL Editor > paste > Run.
-- Everyone who is an admin today becomes a Super admin.
begin;

create table public.roles (
  id          text primary key check (id ~ '^[a-z0-9_-]{1,32}$'),
  name        text not null check (char_length(name) between 1 and 40),
  rank        int  not null check (rank between 1 and 100),   -- the tier: you can only manage tiers below your own
  permissions text[] not null default '{}' check (permissions <@ array[
    'applications.view','applications.manage','members.view','members.manage','messages.view','messages.manage',
    'form.edit','content.edit','users.manage','roles.manage'])
);
create table public.staff (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  name       text not null default '' check (char_length(name) <= 80),
  role_id    text not null references public.roles(id),
  created_at timestamptz not null default now()
);

insert into public.roles (id, name, rank, permissions) values
  ('super', 'Super admin', 100, array['applications.view','applications.manage','members.view','members.manage','messages.view','messages.manage','form.edit','content.edit','users.manage','roles.manage']),
  ('admin', 'Admin', 80, array['applications.view','applications.manage','members.view','members.manage','messages.view','messages.manage','form.edit','content.edit','users.manage']),
  ('membership', 'Membership lead', 50, array['applications.view','applications.manage','members.view','members.manage','messages.view']),
  ('comms', 'Communications', 40, array['messages.view','messages.manage','form.edit','content.edit']),
  ('viewer', 'Viewer', 10, array['applications.view','members.view','messages.view']);

insert into public.staff (user_id, email, role_id)
select a.user_id, coalesce(u.email, ''), 'super' from public.admins a join auth.users u on u.id = a.user_id;

alter table public.roles enable row level security;
alter table public.staff enable row level security;
revoke all on public.roles, public.staff from anon, authenticated;
grant select on public.roles, public.staff to authenticated;   -- changes go through the functions below

-- "is a member of the team" (the sign-in check and the form rate limit use this)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = auth.uid()) $$;

create function public.has_perm(variadic wanted text[]) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff s join public.roles r on r.id = s.role_id
                     where s.user_id = auth.uid() and (r.id = 'super' or r.permissions && wanted)) $$;

create function public.my_access() returns jsonb
language sql stable security definer set search_path = ''
as $$ select jsonb_build_object('user', s.user_id, 'role', r.id, 'roleName', r.name, 'rank', r.rank, 'permissions', r.permissions)
      from public.staff s join public.roles r on r.id = s.role_id where s.user_id = auth.uid() $$;

-- may the signed-in person hand out, or change, a role with this tier and these permissions?
create function public.within_reach(their_rank int, their_permissions text[]) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff s join public.roles r on r.id = s.role_id
                     where s.user_id = auth.uid() and (r.id = 'super' or (their_rank < r.rank and their_permissions <@ r.permissions))) $$;

-- stops with an error unless the signed-in person may give this role to this user (either can be null)
create function public.check_staff_change(target uuid, new_role text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.has_perm('users.manage') then raise exception 'Your role cannot manage users.' using errcode = '42501'; end if;
  if target = auth.uid() then raise exception 'You cannot change your own account here.' using errcode = '42501'; end if;
  if exists (select 1 from public.staff s join public.roles r on r.id = s.role_id
             where s.user_id = target and not public.within_reach(r.rank, r.permissions)) then
    raise exception 'That person is at or above your level.' using errcode = '42501';
  end if;
  if new_role is not null and not exists (select 1 from public.roles r where r.id = new_role and public.within_reach(r.rank, r.permissions)) then
    raise exception 'You cannot give that role.' using errcode = '42501';
  end if;
end $$;

create function public.set_staff(target uuid, staff_name text, new_role text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.staff'));   -- one team change at a time
  if new_role is null then raise exception 'Choose a role.'; end if;
  perform public.check_staff_change(target, new_role);
  insert into public.staff (user_id, email, name, role_id)
  select u.id, coalesce(u.email, ''), left(coalesce(staff_name, ''), 80), new_role from auth.users u where u.id = target
  on conflict (user_id) do update set name = excluded.name, role_id = excluded.role_id;
end $$;

create function public.remove_staff(target uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.staff'));
  perform public.check_staff_change(target, null);
  delete from public.staff where user_id = target;
end $$;

create function public.save_role(role_id text, role_name text, role_rank int, role_permissions text[]) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.staff'));
  if not public.has_perm('roles.manage') then raise exception 'Your role cannot manage roles.' using errcode = '42501'; end if;
  if role_id = 'super' then raise exception 'The Super admin role cannot be changed.' using errcode = '42501'; end if;
  if role_rank is null or role_rank not between 1 and 99 then raise exception 'The level must be between 1 and 99.'; end if;
  if exists (select 1 from public.roles r where r.id = role_id and not public.within_reach(r.rank, r.permissions))
     or not public.within_reach(role_rank, role_permissions) then
    raise exception 'You can only manage roles below your own, with permissions you have.' using errcode = '42501';
  end if;
  insert into public.roles (id, name, rank, permissions) values (role_id, btrim(role_name), role_rank, role_permissions)
  on conflict (id) do update set name = excluded.name, rank = excluded.rank, permissions = excluded.permissions;
end $$;

create function public.delete_role(role_id text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.staff'));
  if not public.has_perm('roles.manage') then raise exception 'Your role cannot manage roles.' using errcode = '42501'; end if;
  if role_id = 'super' or exists (select 1 from public.roles r where r.id = role_id and not public.within_reach(r.rank, r.permissions)) then
    raise exception 'You cannot delete that role.' using errcode = '42501';
  end if;
  if exists (select 1 from public.staff s where s.role_id = delete_role.role_id) then
    raise exception 'Move its users to another role first.';
  end if;
  delete from public.roles r where r.id = delete_role.role_id;
end $$;

revoke execute on function public.has_perm(text[]), public.my_access(), public.within_reach(int, text[]), public.check_staff_change(uuid, text),
  public.set_staff(uuid, text, text), public.remove_staff(uuid), public.save_role(text, text, int, text[]), public.delete_role(text) from public, anon;
grant execute on function public.has_perm(text[]), public.my_access(), public.check_staff_change(uuid, text),
  public.set_staff(uuid, text, text), public.remove_staff(uuid), public.save_role(text, text, int, text[]), public.delete_role(text) to authenticated;
-- the public-form policies run as anon or authenticated and never call these, so anon needs none of them

create policy see_roles on public.roles for select to authenticated using (public.is_admin());
create policy see_staff on public.staff for select to authenticated using (user_id = auth.uid() or public.has_perm('users.manage'));

-- replace "any admin can do anything" with one rule per permission
drop policy admin_site         on public.site;
drop policy admin_applications on public.applications;
drop policy admin_members      on public.members;
drop policy admin_messages     on public.messages;

create policy add_site    on public.site for insert to authenticated with check (public.has_perm(case when id = 'form' then 'form.edit' else 'content.edit' end));
create policy change_site on public.site for update to authenticated
  using      (public.has_perm(case when id = 'form' then 'form.edit' else 'content.edit' end))
  with check (public.has_perm(case when id = 'form' then 'form.edit' else 'content.edit' end));

create policy see_applications    on public.applications for select to authenticated using (public.has_perm('applications.view', 'applications.manage'));
create policy add_applications    on public.applications for insert to authenticated with check (public.has_perm('applications.manage'));
create policy change_applications on public.applications for update to authenticated using (public.has_perm('applications.manage')) with check (public.has_perm('applications.manage'));
create policy drop_applications   on public.applications for delete to authenticated using (public.has_perm('applications.manage'));

create policy see_members    on public.members for select to authenticated using (public.has_perm('members.view', 'members.manage'));
create policy add_members    on public.members for insert to authenticated with check (public.has_perm('members.manage'));
create policy change_members on public.members for update to authenticated using (public.has_perm('members.manage')) with check (public.has_perm('members.manage'));
create policy drop_members   on public.members for delete to authenticated using (public.has_perm('members.manage'));

create policy see_messages    on public.messages for select to authenticated using (public.has_perm('messages.view', 'messages.manage'));
create policy add_messages    on public.messages for insert to authenticated with check (public.has_perm('messages.manage'));
create policy change_messages on public.messages for update to authenticated using (public.has_perm('messages.manage')) with check (public.has_perm('messages.manage'));
create policy drop_messages   on public.messages for delete to authenticated using (public.has_perm('messages.manage'));

drop table public.admins;
commit;
