insert into public.sitra_profiles(id,name,email,role,active)
select id,'Fernando Matías Gambino',email,'SuperAdmin',true
from auth.users
where lower(email)=lower('fernando.m.gambino@gmail.com')
on conflict(id) do update
set name=excluded.name,
    email=excluded.email,
    role='SuperAdmin',
    active=true;
