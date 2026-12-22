-- Admin dashboard (/admin): the site owner signs in with Supabase Auth (email and password) and can read every
-- enquiry, change its status and keep a private note on it.
--
-- Only users listed in public.admins get in. Anyone else who manages to sign in sees nothing, so access never
-- depends on sign-ups being switched off. Visitors (the public key) can still only add an enquiry.

-- who may use the dashboard: add a user here after creating their login in Authentication -> Users
create table public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

comment on table public.admins is 'Users allowed into the /admin dashboard. Add rows in the SQL editor; nobody can change this table from the site.';

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- true when the signed-in user is an admin; security definer so the policies below can read public.admins
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- the dashboard's own fields: a private note, and when the enquiry was last changed
alter table public.enquiries
  add column note text check (note is null or char_length(note) <= 2000),
  add column updated_at timestamptz;

create or replace function public.touch_enquiry()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.touch_enquiry() from public, anon, authenticated;

create trigger enquiries_touch_before_update
  before update on public.enquiries
  for each row execute function public.touch_enquiry();

-- admins can read every enquiry and change only its status and note; nobody can delete one from the site
grant select on public.enquiries to authenticated;
grant update (status, note) on public.enquiries to authenticated;

create policy "Admins can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can update an enquiry's status and note"
  on public.enquiries
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
