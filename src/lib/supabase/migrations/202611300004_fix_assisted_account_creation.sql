begin;

drop trigger if exists guard_assisted_username on auth.users;
drop trigger if exists validate_assisted_username_after_insert on auth.users;
drop trigger if exists guard_assisted_username_email_update on auth.users;

-- GoTrue creates the row before it writes the admin-supplied app metadata.
create or replace function public.validate_assisted_username_after_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  username text := split_part(lower(new.email), '@', 1);
  final_email text;
  final_username text;
begin
  select u.email, u.raw_app_meta_data ->> 'assisted_username'
    into final_email, final_username
    from auth.users u
    where u.id = new.id;

  if not found then
    return null;
  end if;

  if lower(final_email) is distinct from lower(new.email)
    or username !~ '^[a-z0-9][a-z0-9_-]{2,31}$'
    or final_username is distinct from username then
    raise exception 'ASSISTED_USERNAME_RESERVED';
  end if;

  return null;
end;
$$;

create constraint trigger validate_assisted_username_after_insert
after insert on auth.users
deferrable initially deferred
for each row
when (lower(new.email) like '%@usuarios.descubre.invalid')
execute function public.validate_assisted_username_after_insert();

create or replace function public.guard_assisted_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.email is distinct from new.email and (
    lower(old.email) like '%@usuarios.descubre.invalid'
    or lower(new.email) like '%@usuarios.descubre.invalid'
  ) then
    raise exception 'ASSISTED_USERNAME_IS_FIXED';
  end if;

  return new;
end;
$$;

create trigger guard_assisted_username_email_update
before update of email on auth.users
for each row execute function public.guard_assisted_username();

revoke all on function public.validate_assisted_username_after_insert() from public;
revoke all on function public.guard_assisted_username() from public;

commit;
