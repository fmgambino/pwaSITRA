-- Calculín daily app limits, upstream availability observations, and encrypted keys.
create schema if not exists vault;
create extension if not exists supabase_vault with schema vault;
alter table public.sitra_ai_attempts add column if not exists app_tokens integer not null default 0;
create index if not exists sitra_ai_attempts_user_date on public.sitra_ai_attempts(user_id,created_at);

create table if not exists public.sitra_ai_provider_state(
 provider text primary key check(provider in ('gemini','groq','openrouter')),
 state text not null check(state in ('ready','cooldown','unavailable')),
 cooldown_until timestamptz,
 remaining_requests bigint check(remaining_requests>=0),
 remaining_tokens bigint check(remaining_tokens>=0),
 requests_reset_at timestamptz,
 tokens_reset_at timestamptz,
 observed_at timestamptz not null default clock_timestamp()
);
alter table public.sitra_ai_provider_state enable row level security;
revoke all on public.sitra_ai_provider_state from public,anon,authenticated;

create or replace function public.sitra_ai_app_budget(target uuid, reservation_cost integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare localday timestamp := date_trunc('day',statement_timestamp() at time zone 'America/Argentina/Tucuman');
 lo timestamptz := localday at time zone 'America/Argentina/Tucuman';
 hi timestamptz := (localday+interval '1 day') at time zone 'America/Argentina/Tucuman';
 requests_left integer; tokens_left integer; permitted boolean; reserved bigint;
begin
 if not exists(select 1 from public.sitra_profiles where id=target and active) then raise exception 'Perfil no activo'; end if;
 if reservation_cost is not null then
   if reservation_cost not between 0 and 12500 then raise exception 'Reserva no válida';end if;
   perform pg_advisory_xact_lock(565170440);
 end if;
 select greatest(0,least(50-count(*),10-count(*) filter(where user_id=target)))::int,
        greatest(0,least(150000-coalesce(sum(app_tokens),0),30000-coalesce(sum(app_tokens) filter(where user_id=target),0)))::int
 into requests_left,tokens_left from public.sitra_ai_attempts where created_at>=lo and created_at<hi;
 select exists(select 1 from public.sitra_items s where s.kind='config' and not s.deleted and s.data->>'assistantEnabled'='true' and s.data->>'assistantRemote'='true') into permitted;
 if reservation_cost is not null and permitted and requests_left>0 and tokens_left>=reservation_cost then
  insert into public.sitra_ai_attempts(user_id,app_tokens) values(target,reservation_cost) returning id into reserved;
  requests_left:=requests_left-1; tokens_left:=tokens_left-reservation_cost;
 end if;
 return jsonb_build_object('remainingRequests',requests_left,'remainingTokens',tokens_left,'resetAt',hi,'reservationId',reserved,'enabled',permitted);
end$$;

create or replace function public.sitra_ai_settle_budget(target uuid,reservation bigint,actual integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if actual is null or actual<0 then return;end if;
 perform pg_advisory_xact_lock(565170440);
 -- Fixed output caps should keep actual under reservation. Account for actual if a provider reports more.
 update public.sitra_ai_attempts set app_tokens=least(actual,1000000) where id=reservation and user_id=target;
end$$;

create or replace function public.sitra_ai_provider_status()
returns setof public.sitra_ai_provider_state language sql security definer set search_path='' as $$
 select * from public.sitra_ai_provider_state;
$$;

create or replace function public.sitra_ai_report_provider(target text, state_value text, cooldown timestamptz,
 request_balance bigint,token_balance bigint,request_reset timestamptz,token_reset timestamptz, sample_start timestamptz)
returns void language sql security definer set search_path='' as $$
 insert into public.sitra_ai_provider_state(provider,state,cooldown_until,remaining_requests,remaining_tokens,requests_reset_at,tokens_reset_at,observed_at)
 values(target,state_value,cooldown,request_balance,token_balance,request_reset,token_reset,sample_start)
 on conflict(provider) do update set state=excluded.state,cooldown_until=excluded.cooldown_until,remaining_requests=excluded.remaining_requests,
 remaining_tokens=excluded.remaining_tokens,requests_reset_at=excluded.requests_reset_at,tokens_reset_at=excluded.tokens_reset_at,observed_at=excluded.observed_at
 where excluded.observed_at>=sitra_ai_provider_state.observed_at;
$$;

create or replace function public.sitra_ai_provider_keys()
returns table(provider text, api_key text) language sql security definer set search_path='' as $$
 select p.provider,s.decrypted_secret
 from (values ('gemini'),('groq'),('openrouter'),('tavily')) as p(provider)
 join vault.decrypted_secrets s on s.name='sitra_calculin_'||p.provider;
$$;

create or replace function public.sitra_ai_configure_key(actor uuid,target text,api_key text)
returns void language plpgsql security definer set search_path='' as $$
declare ref uuid; entry_name text;
begin
 if not exists(select 1 from public.sitra_profiles where id=actor and active and role='SuperAdmin') then raise exception 'No autorizado'; end if;
 if target not in ('gemini','groq','openrouter','tavily') or target is null or api_key is null or length(api_key) not between 12 and 512 then
  raise exception 'Configuración inválida';
 end if;
 entry_name:='sitra_calculin_'||target;
 perform pg_advisory_xact_lock(565170441);
 select id into ref from vault.secrets where name=entry_name;
 if ref is null then perform vault.create_secret(api_key,entry_name,'SITRA Calculín: clave validada');
 else perform vault.update_secret(ref,api_key,entry_name,'SITRA Calculín: clave validada'); end if;
 insert into public.sitra_ai_provider_state(provider,state,observed_at)
 select target,'ready',clock_timestamp() where target<>'tavily'
 on conflict(provider) do update set state='ready',observed_at=excluded.observed_at,cooldown_until=null,remaining_requests=null,remaining_tokens=null,requests_reset_at=null,tokens_reset_at=null;
end$$;

revoke all on function public.sitra_ai_app_budget(uuid,integer),public.sitra_ai_settle_budget(uuid,bigint,integer),public.sitra_ai_provider_status(),public.sitra_ai_report_provider(text,text,timestamptz,bigint,bigint,timestamptz,timestamptz,timestamptz),public.sitra_ai_provider_keys(),public.sitra_ai_configure_key(uuid,text,text) from public,anon,authenticated;
grant execute on function public.sitra_ai_app_budget(uuid,integer),public.sitra_ai_settle_budget(uuid,bigint,integer),public.sitra_ai_provider_status(),public.sitra_ai_report_provider(text,text,timestamptz,bigint,bigint,timestamptz,timestamptz,timestamptz),public.sitra_ai_provider_keys(),public.sitra_ai_configure_key(uuid,text,text) to service_role;

create table if not exists public.sitra_ai_tool_attempts(
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 tool text not null check(tool in ('weather','search','search_probe')),
 created_at timestamptz not null default now()
);
alter table public.sitra_ai_tool_attempts enable row level security;
revoke all on public.sitra_ai_tool_attempts from public,anon,authenticated;
create index if not exists sitra_ai_tool_attempts_date on public.sitra_ai_tool_attempts(tool,created_at);

create or replace function public.sitra_ai_reserve_tool(target uuid,kind text)
returns boolean language plpgsql security definer set search_path='' as $$
declare at_utc timestamp:=statement_timestamp() at time zone 'UTC';
 daytime timestamptz:=date_trunc('day',at_utc) at time zone 'UTC';
 period timestamptz:=date_trunc('month',at_utc) at time zone 'UTC';
begin
 if kind not in ('weather','search','search_probe') or kind is null then return false;end if;
 perform pg_advisory_xact_lock(565170442);
 if not exists(select 1 from public.sitra_profiles where id=target and active and (kind<>'search_probe' or role='SuperAdmin')) then return false;end if;
 if kind<>'search_probe' and not exists(select 1 from public.sitra_items s where s.kind='config' and not s.deleted and s.data->>'assistantEnabled'='true' and s.data->>'assistantRemote'='true') then return false;end if;
 if kind='weather' then
  if (select count(*) from public.sitra_ai_tool_attempts where tool='weather' and created_at>=daytime)>=100 or
     (select count(*) from public.sitra_ai_tool_attempts where tool='weather' and user_id=target and created_at>=daytime)>=10 then return false;end if;
 else
  if (select count(*) from public.sitra_ai_tool_attempts where tool in ('search','search_probe') and created_at>=period)>=800 or
     (select count(*) from public.sitra_ai_tool_attempts where tool in ('search','search_probe') and created_at>=daytime)>=30 or
     (select count(*) from public.sitra_ai_tool_attempts where tool in ('search','search_probe') and user_id=target and created_at>=daytime)>=10 then return false;end if;
 end if;
 insert into public.sitra_ai_tool_attempts(user_id,tool) values(target,kind);return true;
end$$;
revoke all on function public.sitra_ai_reserve_tool(uuid,text) from public,anon,authenticated;
grant execute on function public.sitra_ai_reserve_tool(uuid,text) to service_role;
