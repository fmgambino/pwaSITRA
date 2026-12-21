begin;

-- One row per recipient at send time. Acknowledge exact IDs instead of a
-- high-water mark: sequence allocation and commit order are not equivalent.
create table if not exists public.sitra_chat_receipts (
  message_id bigint not null references public.sitra_chat_messages(id) on delete cascade,
  recipient uuid not null,
  delivered_at timestamptz,
  read_at timestamptz,
  primary key (message_id, recipient),
  check (read_at is null or (delivered_at is not null and read_at >= delivered_at))
);
create index if not exists sitra_chat_receipts_pending
  on public.sitra_chat_receipts(recipient,message_id) where delivered_at is null;
create index if not exists sitra_chat_receipts_recent
  on public.sitra_chat_receipts(recipient,message_id desc);
create index if not exists sitra_chat_receipts_unread
  on public.sitra_chat_receipts(recipient,message_id) where read_at is null;

alter table public.sitra_chat_receipts enable row level security;
revoke all on public.sitra_chat_receipts from public,anon,authenticated;

create or replace function public.sitra_chat_capture_recipients()
returns trigger language plpgsql security definer set search_path='' as $receipts_trigger$
declare
  mail_event uuid := gen_random_uuid();
begin
  with inserted as (
    insert into public.sitra_chat_receipts(message_id,recipient)
    select new.id,p.id
    from public.sitra_chat_rooms room
    join public.sitra_profiles p on p.id=any(room.members)
    where room.id=new.room_id and p.id<>new.sender and p.active is true
    on conflict do nothing
    returning recipient
  )
  insert into public.sitra_email_queue(item,revision,recipient,subject,message)
  select mail_event,1,p.email,'Nuevo mensaje en el chat',
         'Tenés un mensaje nuevo. Ingresá a SITRA para abrir el chat.'
  from inserted r join public.sitra_profiles p on p.id=r.recipient
  where nullif(btrim(p.email),'') is not null
  on conflict do nothing;
  return new;
end
$receipts_trigger$;
revoke all on function public.sitra_chat_capture_recipients() from public,anon,authenticated;
drop trigger if exists sitra_chat_capture_recipients on public.sitra_chat_messages;
create trigger sitra_chat_capture_recipients after insert on public.sitra_chat_messages
  for each row execute function public.sitra_chat_capture_recipients();

-- Retain the original validation, attachment rules and rate limits.
do $rename$
begin
  if pg_catalog.to_regprocedure('public.sitra_chat_base49(text,jsonb)') is null then
    alter function public.sitra_chat(text,jsonb) rename to sitra_chat_base49;
  end if;
end
$rename$;
revoke all on function public.sitra_chat_base49(text,jsonb) from public,anon,authenticated;

create or replace function public.sitra_chat(p_action text,p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $chat_receipts$
declare
  actor uuid := auth.uid();
  stamp timestamptz := statement_timestamp();
  result jsonb;
  payload jsonb := coalesce(p_payload,'{}'::jsonb);
  ack_kind text;
  ack_ids bigint[];
  changed bigint;
  pending bigint;
  recent jsonb;
begin
  if p_action not in ('inbox','ack','rooms','messages') or p_action is null then
    return public.sitra_chat_base49(p_action,payload);
  end if;
  if actor is null or not exists (
    select 1 from public.sitra_profiles p where p.id=actor and p.active is true
  ) then
    raise exception 'Chat: sesión activa requerida' using errcode='42501';
  end if;
  if not exists (select 1 from public.sitra_chat_config c where c.singleton and c.enabled) then
    raise exception 'Chat deshabilitado' using errcode='42501';
  end if;

  if p_action='inbox' then
    select count(*) into pending
    from public.sitra_chat_receipts r
    join public.sitra_chat_messages m on m.id=r.message_id
    join public.sitra_chat_rooms room on room.id=m.room_id and room.members @> array[actor]
    where r.recipient=actor and r.read_at is null;

    select coalesce(jsonb_agg(to_jsonb(items) order by items.id),'[]'::jsonb) into result
    from (
      select m.id,m.room_id as room,m.sender,coalesce(p.name,'Usuario') as author,
             coalesce(room.label,p.name,'Usuario') as room_label,
             room.direct_key is null as is_group,m.sent_at
      from public.sitra_chat_receipts r
      join public.sitra_chat_messages m on m.id=r.message_id
      join public.sitra_chat_rooms room on room.id=m.room_id and room.members @> array[actor]
      left join public.sitra_profiles p on p.id=m.sender
      where r.recipient=actor and r.delivered_at is null
      order by m.id limit 50
    ) items;
    -- These rows are not stored in sitra_items: the administrative
    -- notification feed grants all SuperAdmins visibility into its own rows.
    -- Here only the original recipient and current room member sees alerts.
    if payload->'include_recent'='true'::jsonb then
      select coalesce(jsonb_agg(to_jsonb(alerts) order by alerts.id desc),'[]'::jsonb) into recent
      from (
        select m.id,m.room_id as room,m.sender,coalesce(p.name,'Usuario') as author,
               coalesce(room.label,p.name,'Usuario') as room_label,
               room.direct_key is null as is_group,m.sent_at,r.read_at is not null as read
        from public.sitra_chat_receipts r
        join public.sitra_chat_messages m on m.id=r.message_id
        join public.sitra_chat_rooms room on room.id=m.room_id and room.members @> array[actor]
        left join public.sitra_profiles p on p.id=m.sender
        where r.recipient=actor order by r.message_id desc limit 30
      ) alerts;
      return jsonb_build_object('unread_total',pending,'items',result,'recent',recent);
    end if;
    return jsonb_build_object('unread_total',pending,'items',result);

  elsif p_action='ack' then
    ack_kind:=payload->>'kind';
    if ack_kind is null or ack_kind not in ('delivered','read') or
       jsonb_typeof(payload->'ids') is distinct from 'array' then
      raise exception 'Confirmación de chat inválida' using errcode='22023';
    end if;
    if jsonb_array_length(payload->'ids')>50 then
      raise exception 'Hasta 50 confirmaciones por solicitud' using errcode='22023';
    end if;
    if exists (
      select 1 from jsonb_array_elements_text(payload->'ids') item(id)
      where item.id is null or item.id !~ '^[0-9]{1,18}$'
    ) then raise exception 'Mensaje inválido' using errcode='22023'; end if;
    select array_agg(distinct item.id::bigint) into ack_ids
    from jsonb_array_elements_text(payload->'ids') item(id);
    update public.sitra_chat_receipts r
    set delivered_at=coalesce(r.delivered_at,stamp),
        read_at=case when ack_kind='read' then coalesce(r.read_at,greatest(r.delivered_at,stamp))
                     else r.read_at end
    from public.sitra_chat_messages m
    join public.sitra_chat_rooms room on room.id=m.room_id and room.members @> array[actor]
    where r.message_id=m.id and r.recipient=actor and r.message_id=any(ack_ids)
      and (r.delivered_at is null or (ack_kind='read' and r.read_at is null));
    get diagnostics changed = row_count;
    return jsonb_build_object('updated',changed);
  end if;

  result:=public.sitra_chat_base49(p_action,payload);
  if p_action='rooms' then
    return coalesce((
      select jsonb_agg(x.value || jsonb_build_object(
        'unread', (
          select count(*) from public.sitra_chat_receipts r
          join public.sitra_chat_messages m on m.id=r.message_id
          where r.recipient=actor and r.read_at is null and m.room_id=c.id
        ),
        'peer_online', case when c.direct_key is null then null else exists(
          select 1 from public.sitra_chat_presence h
          join public.sitra_profiles p on p.id=h.profile_id and p.active is true
          where p.id=any(c.members) and p.id<>actor and h.seen_at>stamp-interval '75 seconds'
        ) end) order by x.ord)
      from jsonb_array_elements(result) with ordinality x(value,ord)
      join public.sitra_chat_rooms c on c.id=(x.value->>'id')::uuid and c.members @> array[actor]
    ),'[]'::jsonb);
  end if;

  -- Receipt detail is visible only to the author, and groups expose totals,
  -- never which particular member read or received a message.
  return coalesce((
    select jsonb_agg(
      case when x.value->>'sender'=actor::text then x.value || jsonb_build_object('receipt',(
        select jsonb_build_object('recipients',count(*),
                                  'delivered',count(r.delivered_at),'read',count(r.read_at))
        from public.sitra_chat_receipts r where r.message_id=(x.value->>'id')::bigint
      )) else x.value end order by x.ord)
    from jsonb_array_elements(result) with ordinality x(value,ord)
  ),'[]'::jsonb);
end
$chat_receipts$;
revoke all on function public.sitra_chat(text,jsonb) from public,anon;
grant execute on function public.sitra_chat(text,jsonb) to authenticated;

commit;
