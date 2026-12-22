-- Limits how fast the public forms can be used. Run once in each Supabase project: SQL Editor > paste > Run.
begin;

create table public.form_hits (visitor text not null, at timestamptz not null default now());
alter table public.form_hits enable row level security;   -- no policies: the public can never read or change it
revoke all on public.form_hits from anon, authenticated;

create function public.limit_public_forms() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  who text;
begin
  if public.is_admin() then return new; end if;
  -- only a scrambled form of the address is kept, and only for a day
  who := md5(coalesce(nullif(current_setting('request.headers', true), '')::json->>'cf-connecting-ip',
                      split_part(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ',', 1),
                      'unknown'));
  perform pg_advisory_xact_lock(hashtext('public.form_hits'));   -- count one request at a time
  delete from public.form_hits where at < now() - interval '1 day';
  -- generous per network, because a whole campus can share one address
  if (select count(*) from public.form_hits where visitor = who and at > now() - interval '10 minutes') >= 20
     or (select count(*) from public.form_hits where at > now() - interval '1 hour') >= 300 then
    raise sqlstate 'PT429' using message = 'Too many submissions. Please try again later.';
  end if;
  insert into public.form_hits (visitor) values (who);
  return new;
end $$;

create trigger limit_applications before insert on public.applications for each row execute function public.limit_public_forms();
create trigger limit_messages     before insert on public.messages     for each row execute function public.limit_public_forms();

-- visitors supply only the record itself, never its date
revoke insert on public.applications, public.messages from anon;
grant insert (id, data) on public.applications, public.messages to anon;

commit;
