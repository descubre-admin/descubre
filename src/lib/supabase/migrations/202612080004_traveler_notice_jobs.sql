begin;

create table public.traveler_notice_jobs (
  request_id uuid primary key references public.traveler_requests(id) on delete cascade,
  available_at timestamptz not null default now(),
  last_error text
);

create index traveler_notice_jobs_available_idx on public.traveler_notice_jobs(available_at);

create table public.traveler_push_deliveries (
  request_id uuid not null references public.traveler_requests(id) on delete cascade,
  subscription_hash text not null,
  primary key (request_id, subscription_hash)
);

alter table public.traveler_notice_jobs enable row level security;
alter table public.traveler_push_deliveries enable row level security;
revoke all on public.traveler_notice_jobs, public.traveler_push_deliveries from public, anon, authenticated;
grant select, update, delete on public.traveler_notice_jobs to service_role;
grant select, insert, update, delete on public.traveler_push_deliveries to service_role;

create function public.enqueue_traveler_notice()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.traveler_notice_jobs (request_id) values (new.id);
  return new;
end;
$$;

revoke all on function public.enqueue_traveler_notice() from public, anon, authenticated;

create trigger enqueue_traveler_notice
after insert on public.traveler_requests
for each row execute function public.enqueue_traveler_notice();

commit;
