-- v0.4.0: AI attempt cap, no stored prompts or responses.
create table if not exists public.sitra_ai_attempts(id bigint generated always as identity primary key,user_id uuid not null references auth.users(id) on delete cascade,created_at timestamptz not null default now());
alter table public.sitra_ai_attempts enable row level security;
revoke all on public.sitra_ai_attempts from anon,authenticated;
create index if not exists sitra_ai_attempts_date on public.sitra_ai_attempts(created_at);
create or replace function public.sitra_reserve_ai(target uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(565170440);
 if not exists(select 1 from public.sitra_profiles where id=target and active) then return false;end if;
 if not exists(select 1 from public.sitra_items where kind='config' and not deleted and data->>'assistantEnabled'='true' and data->>'assistantRemote'='true') then return false;end if;
 if (select count(*) from public.sitra_ai_attempts where created_at>=date_trunc('day',now() at time zone 'America/Argentina/Tucuman') at time zone 'America/Argentina/Tucuman')>=50 then return false;end if;
 if (select count(*) from public.sitra_ai_attempts where user_id=target and created_at>=date_trunc('day',now() at time zone 'America/Argentina/Tucuman') at time zone 'America/Argentina/Tucuman')>=10 then return false;end if;
 insert into public.sitra_ai_attempts(user_id) values(target);return true;
end$$;
revoke execute on function public.sitra_reserve_ai(uuid) from public,anon,authenticated;
grant execute on function public.sitra_reserve_ai(uuid) to service_role;
