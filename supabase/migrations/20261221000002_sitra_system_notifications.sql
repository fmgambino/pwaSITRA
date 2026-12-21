-- SITRA: verified registrations and account changes -> in-app + EmailJS outbox.
-- No backfill, no keys in this migration. Existing explicit user notices still use sitra_sync.
create or replace function public.sitra_system_notice(recipient_id uuid, notice_title text, notice_message text)
returns void language plpgsql security definer set search_path='' as $$
declare
  recipient_email text;
  notice_id uuid:=gen_random_uuid();
begin
  select p.email into recipient_email
  from public.sitra_profiles p join auth.users u on u.id=p.id
  where p.id=recipient_id and p.active and u.email_confirmed_at is not null;
  if nullif(recipient_email,'') is null then return; end if;

  insert into public.sitra_items(id,kind,data)
  values(notice_id,'notification',jsonb_build_object(
    'title',notice_title,'to',recipient_email,'message',notice_message,
    'from','Sistema SITRA','created',now(),'readBy','[]'::jsonb
  ));
  insert into public.sitra_email_queue(item,revision,recipient,subject,message)
  values(notice_id,1,recipient_email,notice_title,notice_message)
  on conflict (item,revision,recipient) do nothing;
end;
$$;
revoke all on function public.sitra_system_notice(uuid,text,text) from public,anon,authenticated;

-- Preserve an exactly-once claim per account even if email confirmation is reset.
create table if not exists public.sitra_signup_notice_sent(
  profile_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.sitra_signup_notice_sent enable row level security;
revoke all on public.sitra_signup_notice_sent from public,anon,authenticated;

create or replace function public.sitra_notify_verified_signup()
returns trigger language plpgsql security definer set search_path='' as $$
declare p record;
begin
  if new.email_confirmed_at is null then return new; end if;
  if tg_op='UPDATE' and old.email_confirmed_at is not null then return new; end if;
  if not exists(select 1 from public.sitra_profiles s where s.id=new.id and not s.active) then return new; end if;
  insert into public.sitra_signup_notice_sent(profile_id) values(new.id) on conflict do nothing;
  if not found then return new; end if;
  for p in select id from public.sitra_profiles where active and role='SuperAdmin' and id<>new.id loop
    perform public.sitra_system_notice(p.id,'Nueva cuenta verificada','Hay una cuenta nueva pendiente de aprobación. Revisá la sección Usuarios en SITRA.');
  end loop;
  return new;
end;
$$;
revoke all on function public.sitra_notify_verified_signup() from public,anon,authenticated;
drop trigger if exists zz_sitra_notice_on_confirm on auth.users;
-- zz follows on_sitra_user for providers that verify the email during INSERT.
create trigger zz_sitra_notice_on_confirm after insert or update of email_confirmed_at on auth.users
for each row execute function public.sitra_notify_verified_signup();

create or replace function public.sitra_notify_account_change()
returns trigger language plpgsql security definer set search_path='' as $$
declare p record;
begin
  if (old.active,old.role) is not distinct from (new.active,new.role) then return new; end if;
  if new.active and not old.active then
    perform public.sitra_system_notice(new.id,'Cuenta habilitada','Tu cuenta fue habilitada. Ya podés ingresar a SITRA.');
  elsif new.active and old.role is distinct from new.role then
    perform public.sitra_system_notice(new.id,'Permisos actualizados','Se actualizaron tus permisos. Consultá tu perfil en SITRA.');
  end if;
  for p in select id from public.sitra_profiles where active and role='SuperAdmin' and id<>new.id and id is distinct from auth.uid() loop
    perform public.sitra_system_notice(p.id,'Acceso de usuario actualizado','Cambió el estado o rol de una cuenta. Revisá Usuarios en SITRA.');
  end loop;
  return new;
end;
$$;
revoke all on function public.sitra_notify_account_change() from public,anon,authenticated;
drop trigger if exists sitra_notice_account_change on public.sitra_profiles;
create trigger sitra_notice_account_change after update of active,role on public.sitra_profiles
for each row execute function public.sitra_notify_account_change();
