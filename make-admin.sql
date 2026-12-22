-- Run after adding your user under Authentication > Users. Replace the email first.
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR_EMAIL'
returning user_id;   -- one row back means it worked
