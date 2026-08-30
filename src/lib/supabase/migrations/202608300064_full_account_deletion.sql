-- Support true account deletion without leaving restrictive foreign keys behind.
-- Content directly authored by the deleted user is removed; reviewer/auditor links are nulled.

alter table public.accommodation_blocked_periods
  drop constraint if exists accommodation_blocked_periods_created_by_fkey;
alter table public.accommodation_blocked_periods
  add constraint accommodation_blocked_periods_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete cascade;

alter table public.accommodation_unit_blocked_periods
  drop constraint if exists accommodation_unit_blocked_periods_created_by_fkey;
alter table public.accommodation_unit_blocked_periods
  add constraint accommodation_unit_blocked_periods_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete cascade;

alter table public.product_updates
  drop constraint if exists product_updates_author_id_fkey;
alter table public.product_updates
  add constraint product_updates_author_id_fkey
  foreign key (author_id) references public.profiles(id) on delete cascade;

alter table public.bank_transfer_payment_requests
  drop constraint if exists bank_transfer_payment_requests_reviewed_by_fkey;
alter table public.bank_transfer_payment_requests
  add constraint bank_transfer_payment_requests_reviewed_by_fkey
  foreign key (reviewed_by) references public.profiles(id) on delete set null;
