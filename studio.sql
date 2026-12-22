-- Design studio storage and permission. Run once in each Supabase project, after roles.sql: SQL Editor > paste > Run.
begin;

create table public.designs (like public.site including all);
alter table public.designs enable row level security;
revoke all on public.designs from anon, authenticated;
grant select, insert, update, delete on public.designs to authenticated;
alter table public.designs add constraint designs_size check (octet_length(data::text) < 6000000);

create policy see_designs    on public.designs for select to authenticated using (public.has_perm('studio.use'));
create policy add_designs    on public.designs for insert to authenticated with check (public.has_perm('studio.use'));
create policy change_designs on public.designs for update to authenticated using (public.has_perm('studio.use')) with check (public.has_perm('studio.use'));
create policy drop_designs   on public.designs for delete to authenticated using (public.has_perm('studio.use'));

alter table public.roles drop constraint roles_permissions_check;
alter table public.roles add constraint roles_permissions_check check (permissions <@ array[
  'applications.view','applications.manage','members.view','members.manage','messages.view','messages.manage',
  'form.edit','content.edit','studio.use','users.manage','roles.manage']);
update public.roles set permissions = permissions || 'studio.use'::text where id in ('super', 'admin', 'comms') and not 'studio.use' = any(permissions);

commit;
