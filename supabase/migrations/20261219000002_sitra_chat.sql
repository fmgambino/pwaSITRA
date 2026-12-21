begin;

create table if not exists public.sitra_chat_config(
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false);
insert into public.sitra_chat_config(singleton) values(true) on conflict do nothing;

create table if not exists public.sitra_chat_presence(
 profile_id uuid primary key references public.sitra_profiles(id) on delete cascade,
 seen_at timestamptz not null default now());

create table if not exists public.sitra_chat_rooms(
 id uuid primary key default gen_random_uuid(),
 label text check(length(label) between 1 and 100),
 direct_key text unique,
 members uuid[] not null check(cardinality(members) between 2 and 30),
 creator uuid not null,
 created_at timestamptz not null default now(),
 check((direct_key is not null and label is null and cardinality(members)=2) or
       (direct_key is null and label is not null)));
create index if not exists sitra_chat_rooms_members on public.sitra_chat_rooms using gin(members);

create table if not exists public.sitra_chat_messages(
 id bigint generated always as identity primary key,
 room_id uuid not null references public.sitra_chat_rooms(id) on delete cascade,
 sender uuid not null,
 nonce uuid not null,
 body text not null check(length(body)<=4000),
 file_name text,
 file_ext text,
 file_bytes bytea check(octet_length(file_bytes) between 1 and 5242880),
 file_size integer check(file_size between 1 and 5242880),
 sent_at timestamptz not null default now(),
 unique(sender,nonce),
 check((file_name is null and file_ext is null and file_bytes is null and file_size is null and length(body)>0) or
       (file_name is not null and file_ext is not null and file_bytes is not null and file_size is not null)));
create index if not exists sitra_chat_messages_room on public.sitra_chat_messages(room_id,id desc);
create index if not exists sitra_chat_messages_sender_time on public.sitra_chat_messages(sender,sent_at desc);

alter table public.sitra_chat_config enable row level security;
alter table public.sitra_chat_presence enable row level security;
alter table public.sitra_chat_rooms enable row level security;
alter table public.sitra_chat_messages enable row level security;
revoke all on public.sitra_chat_config, public.sitra_chat_presence, public.sitra_chat_rooms, public.sitra_chat_messages from public,anon,authenticated;
revoke all on sequence public.sitra_chat_messages_id_seq from public,anon,authenticated;

create or replace function public.sitra_chat(p_action text,p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $chat$
declare
 actor uuid := auth.uid(); actor_role text; on_now boolean; room uuid; members uuid[];
 peer uuid; direct text; label text; title text; note text; fn text; ext text; encoded text;
 content bytea; prefix text; seen bigint; msg bigint; before_id bigint; nonce_id uuid;
 file_size int; result jsonb; valid boolean;
begin
 select p.role into actor_role from public.sitra_profiles p where p.id=actor and p.active is true;
 if actor_role is null then raise exception 'Chat: sesión activa requerida' using errcode='42501'; end if;
 select c.enabled into on_now from public.sitra_chat_config c where c.singleton;
 if p_action='configure' then
  if actor_role<>'SuperAdmin' then raise exception 'Chat: solo SuperAdmin' using errcode='42501'; end if;
  if jsonb_typeof(p_payload->'enabled') is distinct from 'boolean' then raise exception 'Estado inválido'; end if;
  on_now:=(p_payload->>'enabled')::boolean;
  update public.sitra_chat_config set enabled=on_now where singleton;
  if not on_now then delete from public.sitra_chat_presence; end if;
  return jsonb_build_object('enabled',on_now);
 end if;
 if p_action in ('state','heartbeat') then
  if on_now is true and p_action='heartbeat' then
   insert into public.sitra_chat_presence(profile_id,seen_at) values(actor,now())
   on conflict(profile_id) do update set seen_at=excluded.seen_at
     where public.sitra_chat_presence.seen_at < excluded.seen_at - interval '20 seconds';
  end if;
  return jsonb_build_object('enabled',coalesce(on_now,false));
 end if;
 if on_now is distinct from true then raise exception 'Chat deshabilitado' using errcode='42501'; end if;

 if p_action='directory' then
  select coalesce(jsonb_agg(to_jsonb(u)),'[]') into result from
   (select p.id,p.name,coalesce(h.seen_at>now()-interval '75 seconds',false) as online
    from public.sitra_profiles p left join public.sitra_chat_presence h on h.profile_id=p.id
    where p.active is true and p.id<>actor order by online desc,p.name,p.id limit 500) u;
  return result;
 elsif p_action='rooms' then
  select coalesce(jsonb_agg(to_jsonb(r)),'[]') into result from
   (select c.id,coalesce(c.label,peer_profile.name,'Usuario') as label,
      c.direct_key is null as is_group, cardinality(c.members) as size,
      (select max(m.id) from public.sitra_chat_messages m where m.room_id=c.id) as latest
    from public.sitra_chat_rooms c
    left join public.sitra_profiles peer_profile on c.direct_key is not null and peer_profile.id=any(c.members) and peer_profile.id<>actor
    where c.members @> array[actor] order by latest desc nulls last,c.created_at desc limit 100) r;
  return result;
 elsif p_action in ('direct','group') then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text,91947));
  if p_action='direct' then
   peer:=(p_payload->>'peer')::uuid;
   if peer is null or peer=actor or not exists(select 1 from public.sitra_profiles p where p.id=peer and p.active is true)
     then raise exception 'El usuario no está disponible'; end if;
   members:=array[least(peer,actor),greatest(peer,actor)];
   direct:=members[1]::text||':'||members[2]::text;
   select c.id into room from public.sitra_chat_rooms c where c.direct_key=direct;
   if found then return jsonb_build_object('id',room); end if;
  else
   label:=btrim(coalesce(p_payload->>'name',''));
   if length(label) not between 1 and 100 then raise exception 'Nombre de grupo inválido'; end if;
   if jsonb_typeof(p_payload->'members') is distinct from 'array' or jsonb_array_length(p_payload->'members') not between 1 and 29
     then raise exception 'Seleccioná entre 1 y 29 personas'; end if;
   select array_agg(distinct v) into members from (select actor v union all select t.value::uuid from jsonb_array_elements_text(p_payload->'members') t) z;
   if cardinality(members)<2 or exists(select 1 from unnest(members) u where not exists(select 1 from public.sitra_profiles p where p.id=u and p.active is true))
     then raise exception 'Hay integrantes no disponibles'; end if;
  end if;
  if (select count(*) from public.sitra_chat_rooms c where c.creator=actor and c.created_at>now()-interval '24 hours')>=50
   then raise exception 'Límite de conversaciones nuevas por día'; end if;
  insert into public.sitra_chat_rooms(label,direct_key,members,creator) values(label,direct,members,actor)
  on conflict(direct_key) do update set direct_key=excluded.direct_key returning id into room;
  return jsonb_build_object('id',room);
 end if;

 room:=(p_payload->>'room')::uuid;
 if room is null or not exists(select 1 from public.sitra_chat_rooms c where c.id=room and c.members @> array[actor])
  then raise exception 'Conversación no disponible' using errcode='42501'; end if;

 if p_action='messages' then
  before_id:=(p_payload->>'before')::bigint;
  select coalesce(jsonb_agg(to_jsonb(m) order by m.id),'[]') into result from
   (select x.id,x.sender,coalesce(p.name,'Usuario') as author,x.body,x.sent_at,x.file_name,x.file_ext,x.file_size
    from public.sitra_chat_messages x left join public.sitra_profiles p on p.id=x.sender
    where x.room_id=room and (before_id is null or x.id<before_id)
    order by x.id desc limit 50) m;
  return result;
 elsif p_action='download' then
  msg:=(p_payload->>'id')::bigint;
  select jsonb_build_object('name',m.file_name,'ext',m.file_ext,'data',encode(m.file_bytes,'base64')) into result
   from public.sitra_chat_messages m where m.id=msg and m.room_id=room and m.file_bytes is not null;
  if result is null then raise exception 'Adjunto no disponible' using errcode='42501'; end if;
  return result;
 elsif p_action='send' then
  nonce_id:=(p_payload->>'nonce')::uuid;
  if nonce_id is null then raise exception 'Falta identificar el envío'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text,91947));
  select m.id into msg from public.sitra_chat_messages m where m.sender=actor and m.nonce=nonce_id and m.room_id=room;
  if found then return jsonb_build_object('id',msg); end if;
  if (select count(*) from public.sitra_chat_messages m where m.sender=actor and m.sent_at>now()-interval '1 minute')>=30
    then raise exception 'Esperá un minuto antes de enviar más mensajes'; end if;
  if exists(select 1 from public.sitra_chat_rooms c where c.id=room and c.direct_key is not null and exists(select 1 from unnest(c.members) u where not exists(select 1 from public.sitra_profiles p where p.id=u and p.active is true)))
    then raise exception 'La otra cuenta no está activa'; end if;
  note:=btrim(coalesce(p_payload->>'text',''));
  if length(note)>4000 then raise exception 'Máximo 4000 caracteres'; end if;
  fn:=nullif(btrim(coalesce(p_payload->>'file_name','')),''); encoded:=p_payload->>'file_data';
  if encoded is not null or fn is not null then
   if encoded is null or fn is null or length(fn)>180 or fn ~ '[[:cntrl:]/]' or position(chr(92) in fn)>0 or
      length(encoded)>6990508 then raise exception 'Adjunto no válido o mayor a 5 MiB'; end if;
   ext:=lower(substring(fn from '\.([a-zA-Z0-9]+)$'));
   if ext is null or ext not in ('png','jpg','jpeg','gif','webp','pdf','doc','docx','xls','xlsx','csv','txt','ppt','pptx','odt','ods','zip','rar')
     then raise exception 'Formato no permitido'; end if;
   content:=decode(encoded,'base64'); file_size:=octet_length(content);
   if file_size not between 1 and 5242880 then raise exception 'Adjunto no válido o mayor a 5 MiB'; end if;
   prefix:=encode(substring(content from 1 for 16),'hex');
   valid:=case
    when ext='png' then prefix like '89504e470d0a1a0a%'
    when ext in ('jpg','jpeg') then prefix like 'ffd8ff%'
    when ext='gif' then prefix like '474946383761%' or prefix like '474946383961%'
    when ext='webp' then prefix like '52494646________57454250%'
    when ext='pdf' then prefix like '255044462d%'
    when ext in ('doc','xls','ppt') then prefix like 'd0cf11e0a1b11ae1%'
    when ext in ('docx','xlsx','pptx','odt','ods','zip') then prefix like '504b0304%'
    when ext='rar' then prefix like '526172211a0700%' or prefix like '526172211a070100%'
    when ext in ('csv','txt') then position(decode('00','hex') in content)=0 and prefix not like '4d5a%' and prefix not like '7f454c46%' and prefix not like '2321%' and prefix not like 'feedface%' and prefix not like 'feedfacf%' and prefix not like 'cefaedfe%' and prefix not like 'cffaedfe%'
    else false end;
   if valid is distinct from true then raise exception 'El contenido no coincide con un formato admitido'; end if;
   if ext in ('csv','txt') then perform convert_from(content,'UTF8'); end if;
   if (select coalesce(sum(m.file_size),0) from public.sitra_chat_messages m where m.sender=actor and m.sent_at>now()-interval '24 hours')+file_size>26214400
     then raise exception 'Límite diario de adjuntos: 25 MiB'; end if;
   perform pg_catalog.pg_advisory_xact_lock(939908472431);
   if (select coalesce(sum(m.file_size),0) from public.sitra_chat_messages m)+file_size>104857600
     then raise exception 'El almacenamiento de adjuntos está al límite; avisá al administrador'; end if;
  end if;
  if note='' and content is null then raise exception 'Escribí un mensaje o adjuntá un archivo'; end if;
  insert into public.sitra_chat_messages(room_id,sender,nonce,body,file_name,file_ext,file_bytes,file_size)
  values(room,actor,nonce_id,note,fn,ext,content,file_size) returning id into msg;
  return jsonb_build_object('id',msg);
 end if;
 raise exception 'Acción de chat inválida';
end
$chat$;
revoke all on function public.sitra_chat(text,jsonb) from public,anon;
grant execute on function public.sitra_chat(text,jsonb) to authenticated;
commit;
