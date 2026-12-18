-- V0.1 experimental. Execute in NEW test project only.
create table public.sitra_profiles(id uuid primary key references auth.users(id) on delete cascade,name text not null default '',email text not null,role text not null default 'Contable' check(role in ('SuperAdmin','Referente','Contable')),active boolean not null default false);
alter table public.sitra_profiles enable row level security;
create policy own_profile on public.sitra_profiles for select to authenticated using (id=auth.uid());
revoke all on public.sitra_profiles from anon,authenticated;
grant select on public.sitra_profiles to authenticated;
create function public.sitra_new_user() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.sitra_profiles(id,name,email) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',new.email),new.email);return new;end$$;
create trigger on_sitra_user after insert on auth.users for each row execute function public.sitra_new_user();
create table public.sitra_items(id uuid primary key,kind text not null,data jsonb not null,deleted boolean not null default false,rev integer not null default 1,updated timestamptz not null default now());
create unique index sitra_record_key on public.sitra_items(lower(trim(data->>'expediente'))) where kind='record' and not deleted;
alter table public.sitra_items enable row level security;
revoke all on public.sitra_items from anon,authenticated;
create table public.sitra_ops(op uuid primary key,actor uuid not null,response jsonb not null);
alter table public.sitra_ops enable row level security;
revoke all on public.sitra_ops from anon,authenticated;
create table public.sitra_email_queue(id bigint generated always as identity primary key,item uuid not null,revision int not null,recipient text not null,subject text not null,message text not null,status text not null default 'pending',created timestamptz default now(),unique(item,revision,recipient));
alter table public.sitra_email_queue enable row level security;
revoke all on public.sitra_email_queue from anon,authenticated;
create function public.sitra_admin_profile(target uuid,new_role text,new_active boolean,new_name text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.sitra_profiles where id=auth.uid() and active and role='SuperAdmin') then raise exception 'No autorizado'; end if;
 if target=auth.uid() and (new_role<>'SuperAdmin' or not new_active) then raise exception 'No puede desactivar su propia cuenta';end if;
 update public.sitra_profiles set role=new_role,active=new_active,name=new_name where id=target;
end$$;
revoke execute on function public.sitra_admin_profile(uuid,text,boolean,text) from public,anon;
grant execute on function public.sitra_admin_profile(uuid,text,boolean,text) to authenticated;
create function public.sitra_sync(changes jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare actor public.sitra_profiles%rowtype; ch jsonb; old public.sitra_items%rowtype; r public.sitra_items%rowtype; a jsonb:='[]';cf jsonb:='[]'; allrows jsonb; prior jsonb; k text; modname text; allowed jsonb; d jsonb; did uuid; oid uuid; message_changed boolean;
begin
 select * into actor from public.sitra_profiles where id=auth.uid() and active;
 if not found then raise exception 'No autorizado';end if;
 if jsonb_typeof(changes)<>'array' or jsonb_array_length(changes)>5000 then raise exception 'Lote inválido';end if;
 select data->'modules' into allowed from public.sitra_items where kind='permission' and not deleted and data->>'role'=actor.role limit 1;
 if allowed is null then allowed:=case when actor.role='Referente' then '["home","records","users","user","bell"]'::jsonb else '["home","records","user","bell"]'::jsonb end;end if;
 perform pg_advisory_xact_lock(758123);
 for ch in select value from jsonb_array_elements(changes) loop
  did:=(ch->>'id')::uuid;oid:=(ch->>'op')::uuid;k:=ch->>'kind';d:=ch->'data';
  modname:=case k when 'record' then 'records' when 'state' then 'records' when 'notification' then 'bell' when 'profile' then 'user' when 'permission' then 'shield' when 'config' then 'settings' else '' end;
  if modname='' or (actor.role<>'SuperAdmin' and (modname in ('shield','settings') or not (allowed ? modname))) then raise exception 'Operación no permitida';end if;
  select response into prior from public.sitra_ops where op=oid and sitra_ops.actor=actor.id;
  if found then a:=a||jsonb_build_array(prior);continue;end if;
  select * into old from public.sitra_items where id=did;
  if found and old.kind<>k then raise exception 'Tipo incompatible';end if;
  if k='profile' and (did<>actor.id or d->>'userId'<>actor.id::text) then raise exception 'Perfil ajeno';end if;
  if k='notification' then
   if old.id is null then d:=jsonb_set(d,'{from}',to_jsonb(actor.email));
   elsif old.data->>'from'<>actor.email and actor.role<>'SuperAdmin' then
    if old.data->>'to' not in ('Todos',actor.email) or (ch->>'deleted')::boolean then raise exception 'Notificación ajena';end if;
    d:=jsonb_set(old.data,'{readBy}',coalesce(old.data->'readBy','[]'::jsonb)||jsonb_build_array(actor.email));
   end if;
  end if;
  if coalesce(old.rev,0)<>coalesce((ch->>'base_rev')::int,0) then cf:=cf||jsonb_build_array(jsonb_build_object('op',oid,'reason','revision','row',case when old.id is null then null else to_jsonb(old) end));continue;end if;
  if k='record' and coalesce(trim(d->>'expediente'),'')='' then raise exception 'Identificador vacío';end if;
  begin
   insert into public.sitra_items(id,kind,data,deleted,rev,updated) values(did,k,d,coalesce((ch->>'deleted')::boolean,false),1,now())
   on conflict(id) do update set data=excluded.data,deleted=excluded.deleted,rev=sitra_items.rev+1,updated=now() returning * into r;
  exception when unique_violation then cf:=cf||jsonb_build_array(jsonb_build_object('op',oid,'reason','Identificador duplicado'));continue;
  end;
  prior:=jsonb_build_object('op',oid,'row',to_jsonb(r));insert into public.sitra_ops values(oid,actor.id,prior);a:=a||jsonb_build_array(prior);
  insert into public.sitra_items(id,kind,data) values(gen_random_uuid(),'audit',jsonb_build_object('actor',actor.name,'at',now(),'action',case when r.deleted then 'Eliminar' when old.id is null then 'Crear' else 'Editar' end,'area',k,'detail',did));
  if k='notification' and not r.deleted and (old.id is null or old.data->>'message' is distinct from d->>'message' or old.data->>'title' is distinct from d->>'title' or old.data->>'to' is distinct from d->>'to') then
   insert into public.sitra_email_queue(item,revision,recipient,subject,message) select did,r.rev,p.email,d->>'title',d->>'message' from public.sitra_profiles p where p.active and (d->>'to'='Todos' or p.email=d->>'to') on conflict do nothing;
  end if;
 end loop;
 select coalesce(jsonb_agg(to_jsonb(i)),'[]') into allrows from public.sitra_items i where
 (i.kind in ('config','permission') or (i.kind in ('record','state') and (actor.role='SuperAdmin' or allowed ? 'records')) or (i.kind='audit' and actor.role='SuperAdmin') or (i.kind='profile' and i.id=actor.id) or (i.kind='notification' and (actor.role='SuperAdmin' or (allowed ? 'bell' and (i.data->>'to' in ('Todos',actor.email) or i.data->>'from'=actor.email)))));
 if actor.role='SuperAdmin' or allowed ? 'users' then
  allrows:=allrows||(select coalesce(jsonb_agg(jsonb_build_object('id',md5(p.id::text||'user_view')::uuid,'kind','user_view','data',to_jsonb(p),'rev',1,'deleted',false,'updated',now())),'[]') from public.sitra_profiles p);
 end if;
 return jsonb_build_object('accepted',a,'conflicts',cf,'rows',allrows);
end$$;
revoke execute on function public.sitra_sync(jsonb) from public,anon;
grant execute on function public.sitra_sync(jsonb) to authenticated;
-- First admin: create account through Auth, then explicitly approve it in SQL editor:
-- update public.sitra_profiles set role='SuperAdmin',active=true where email='YOUR_APPROVED_EMAIL';

create function public.sitra_event(action_name text,area_name text,detail_text text default '') returns void language plpgsql security definer set search_path='' as $$
declare p public.sitra_profiles%rowtype;
begin
 select * into p from public.sitra_profiles where id=auth.uid() and active;
 if not found then raise exception 'No autorizado';end if;
 insert into public.sitra_items(id,kind,data) values(gen_random_uuid(),'audit',jsonb_build_object('actor',p.name,'at',now(),'action',left(action_name,80),'area',left(area_name,80),'detail',left(detail_text,500)));
end$$;
revoke execute on function public.sitra_event(text,text,text) from public,anon;
grant execute on function public.sitra_event(text,text,text) to authenticated;
