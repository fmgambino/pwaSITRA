-- Existing SITRA schema required. Preserve established roles and active states.
create or replace function public.sitra_new_user() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.email is not null then
    insert into public.sitra_profiles(id,name,email,role,active)
    values(new.id,coalesce(new.raw_user_meta_data->>'full_name',new.email),new.email,'Contable',false)
    on conflict(id) do nothing;
  end if;
  return new;
end
$$;
do $$
begin
  if not exists(select 1 from pg_trigger where tgrelid='auth.users'::regclass and tgname='on_sitra_user' and not tgisinternal) then
    create trigger on_sitra_user after insert on auth.users for each row execute function public.sitra_new_user();
  end if;
end
$$;
insert into public.sitra_profiles(id,name,email,role,active)
select id,coalesce(raw_user_meta_data->>'full_name',email),email,'Contable',false
from auth.users where email is not null on conflict(id) do nothing;
alter table public.sitra_profiles enable row level security;
do $$
begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='sitra_profiles' and policyname='own_profile') then
   create policy own_profile on public.sitra_profiles for select to authenticated using (id=auth.uid());
 end if;
end
$$;
revoke all on public.sitra_profiles from anon,authenticated;
grant select on public.sitra_profiles to authenticated;
