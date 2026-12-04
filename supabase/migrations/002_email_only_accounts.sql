-- Accounts may be registered with a Disney email only, without a phone number.
-- Existing numbers and the unique constraint stay as they are. Safe to run again.
begin;
alter table public.otp_accounts alter column phone_number drop not null;
commit;
