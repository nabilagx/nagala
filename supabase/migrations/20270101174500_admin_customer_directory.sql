-- Allow authenticated admins to read customer profile directory.
-- Admin identity is checked by private.is_admin(), backed by private.admin_emails.
create policy "Admins can read all customer profiles"
on public.profiles
for select
to authenticated
using ((select private.is_admin()));
