-- Makes a Super admin. Run after roles.sql, once the user exists under Authentication > Users. Replace the email first.
insert into public.staff (user_id, email, role_id)
select id, email, 'super' from auth.users where email = 'YOUR_EMAIL'
on conflict (user_id) do update set role_id = 'super'
returning user_id;   -- one row back means it worked
