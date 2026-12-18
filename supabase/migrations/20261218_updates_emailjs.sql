-- Run once AFTER the base SITRA schema. No data replacement.
create table if not exists public.sitra_update_history(
 id uuid primary key default gen_random_uuid(),version text not null,base_version text not null,
 description text not null,modules jsonb not null,actor_id uuid references auth.users(id) on delete set null,
 actor_name text not null,actor_email text not null,filename text not null,zip_sha text not null,
 files jsonb not null default '[]',status text not null check(status in ('submitting','queued','published','failed','unknown')),
 commit_sha text,result text,created_at timestamptz not null default now(),published_at timestamptz
);
create unique index if not exists sitra_update_version_once on public.sitra_update_history(version) where status in ('submitting','queued','published','unknown');
alter table public.sitra_update_history enable row level security;
revoke all on public.sitra_update_history from anon,authenticated;
-- Only trusted Edge Function service role can write and read after checking active SuperAdmin.
alter table public.sitra_email_queue add column if not exists attempted_at timestamptz;
alter table public.sitra_email_queue add column if not exists sent_at timestamptz;
alter table public.sitra_email_queue add column if not exists last_error text;
create or replace function public.sitra_claim_email() returns setof public.sitra_email_queue language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(565170330);
 -- Conservative project-level cap, not a reading of the EmailJS account quota.
 if (select count(*) from public.sitra_email_queue where attempted_at>=date_trunc('month',now() at time zone 'America/Argentina/Tucuman') at time zone 'America/Argentina/Tucuman')>=200 then return;end if;
 -- Keep one active dispatch. A crashed worker is marked uncertain by the administrator, never blindly retried.
 if exists(select 1 from public.sitra_email_queue where status='sending') then return;end if;
 return query update public.sitra_email_queue q set status='sending',attempted_at=now() where id=(select id from public.sitra_email_queue where status='pending' order by id limit 1 for update skip locked) returning q.*;
end$$;
revoke execute on function public.sitra_claim_email() from public,anon,authenticated;
grant execute on function public.sitra_claim_email() to service_role;
create table if not exists public.sitra_auth_mail_attempts(id text primary key,attempted_at timestamptz not null default now());
alter table public.sitra_auth_mail_attempts enable row level security;
revoke all on public.sitra_auth_mail_attempts from anon,authenticated;
create or replace function public.sitra_reserve_auth_email(webhook_id text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(565170330);
 if exists(select 1 from public.sitra_auth_mail_attempts where id=webhook_id) then return false;end if;
 if exists(select 1 from public.sitra_email_queue where status='sending') or exists(select 1 from public.sitra_auth_mail_attempts where attempted_at>now()-interval '2 seconds') then return false;end if;
 if (select count(*) from public.sitra_email_queue where attempted_at>=now()-interval '31 days')+(select count(*) from public.sitra_auth_mail_attempts where attempted_at>=now()-interval '31 days')>=200 then return false;end if;
 insert into public.sitra_auth_mail_attempts(id) values(webhook_id);return true;
end$$;
revoke execute on function public.sitra_reserve_auth_email(text) from public,anon,authenticated;
grant execute on function public.sitra_reserve_auth_email(text) to service_role;
create or replace function public.sitra_claim_email() returns setof public.sitra_email_queue language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(565170330);
 if (select count(*) from public.sitra_email_queue where attempted_at>=now()-interval '31 days')+(select count(*) from public.sitra_auth_mail_attempts where attempted_at>=now()-interval '31 days')>=200 then return;end if;
 if exists(select 1 from public.sitra_email_queue where status='sending') or exists(select 1 from public.sitra_auth_mail_attempts where attempted_at>now()-interval '2 seconds') then return;end if;
 return query update public.sitra_email_queue q set status='sending',attempted_at=now() where id=(select id from public.sitra_email_queue where status='pending' order by id limit 1 for update skip locked) returning q.*;
end$$;
