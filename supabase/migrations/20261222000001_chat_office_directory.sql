begin;
-- Keep the existing protected directory and every other chat action unchanged.
-- Only add the caller-visible office to the existing active contact directory.
do $rename$
begin
 if pg_catalog.to_regprocedure('public.sitra_chat_base410(text,jsonb)') is null then
   alter function public.sitra_chat(text,jsonb) rename to sitra_chat_base410;
 end if;
end
$rename$;
revoke all on function public.sitra_chat_base410(text,jsonb) from public,anon,authenticated;

create or replace function public.sitra_chat(p_action text,p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $chat_office$
declare
 result jsonb;
begin
 result := public.sitra_chat_base410(p_action,p_payload);
 if p_action='directory' then
   -- Profile fields are private to each user in the general sync RPC. Expose
   -- only the office field here, never the private profile data object.
   select coalesce(jsonb_agg(d.value || jsonb_build_object('office',
     case when jsonb_typeof(i.data->'oficina')='string'
          then left(btrim(i.data->>'oficina'),200) else '' end)
     order by d.ordinality),'[]'::jsonb)
   into result
   from jsonb_array_elements(result) with ordinality as d(value,ordinality)
   left join public.sitra_items i on i.id=(d.value->>'id')::uuid
      and i.kind='profile' and not i.deleted;
 end if;
 return result;
end
$chat_office$;
revoke all on function public.sitra_chat(text,jsonb) from public,anon,authenticated;
grant execute on function public.sitra_chat(text,jsonb) to authenticated;
commit;
