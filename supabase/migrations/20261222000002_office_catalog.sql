begin;
-- The shared catalog stores names only, not the identities or profile data
-- of the people who entered them. Names survive a later profile reassignment.
create table if not exists public.sitra_office_catalog (
  office_key text primary key,
  name text not null check(char_length(name) between 1 and 200)
);
alter table public.sitra_office_catalog enable row level security;
revoke all on public.sitra_office_catalog from public,anon,authenticated;

create or replace function public.sitra_office_name(value text)
returns text language sql immutable set search_path='' as $$
  select left(btrim(regexp_replace(normalize(coalesce(value,''),NFC),'[[:space:]]+',' ','g')),200)
$$;

create or replace function public.sitra_office_key(value text)
returns text language sql immutable set search_path='' as $$
  select regexp_replace(lower(normalize(public.sitra_office_name(value),NFD)),U&'[\0300-\036f]','','g')
$$;
revoke all on function public.sitra_office_name(text),public.sitra_office_key(text) from public,anon,authenticated;

insert into public.sitra_office_catalog(office_key,name)
select distinct on (office_key) office_key,name
from (
  select public.sitra_office_key(i.data->>'oficina') as office_key,
         public.sitra_office_name(i.data->>'oficina') as name,i.updated,i.id
  from public.sitra_items i
  join public.sitra_profiles p on p.id=i.id and p.active is true
  where i.kind='profile' and not i.deleted and i.data->>'userId'=i.id::text
    and jsonb_typeof(i.data->'oficina')='string'
) existing
where office_key<>''
order by office_key,updated,id
on conflict (office_key) do nothing;

create or replace function public.sitra_remember_profile_office()
returns trigger language plpgsql security definer set search_path='' as $$
declare office_name text; office_key text;
begin
 if new.kind='profile' and not new.deleted and new.data->>'userId'=new.id::text
    and jsonb_typeof(new.data->'oficina')='string'
    and exists(select 1 from public.sitra_profiles p where p.id=new.id and p.active is true) then
   office_name:=public.sitra_office_name(new.data->>'oficina');
   office_key:=public.sitra_office_key(office_name);
   if office_key<>'' then
     insert into public.sitra_office_catalog(office_key,name)
     values(office_key,office_name) on conflict on constraint sitra_office_catalog_pkey do nothing;
   end if;
 end if;
 return new;
end
$$;
revoke all on function public.sitra_remember_profile_office() from public,anon,authenticated;
drop trigger if exists sitra_profile_office_catalog on public.sitra_items;
create trigger sitra_profile_office_catalog
after insert or update on public.sitra_items for each row
when (new.kind='profile')
execute function public.sitra_remember_profile_office();

create or replace function public.sitra_profile_offices()
returns jsonb language plpgsql security definer stable set search_path='' as $$
begin
 if not exists(select 1 from public.sitra_profiles p where p.id=auth.uid() and p.active is true) then
   raise exception 'Oficinas: sesión activa requerida' using errcode='42501';
 end if;
 return (select coalesce(jsonb_agg(c.name order by c.name),'[]'::jsonb)
         from public.sitra_office_catalog c);
end
$$;
revoke all on function public.sitra_profile_offices() from public,anon,authenticated;
grant execute on function public.sitra_profile_offices() to authenticated;
commit;
