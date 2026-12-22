# THARWA website

- `site/` the pages, styles, text and images (plain HTML, CSS and JavaScript)
- `backend.js` connects the site to Supabase
- `build.py` builds the staging and main sites into `dist/` (`python3 -I build.py`)
- `schema.sql`, `spam-limit.sql`, `roles.sql`, `make-admin.sql`, `studio.sql` one-time database setup, in that order
- `supabase/functions/team/` the server function that creates and removes team accounts (deploy it in each Supabase project as `team`, with "Verify JWT" off: it checks the caller itself)
- The admin page has no link on the site. Open it at `/#admin`
- `keep_awake.py` and `.github/workflows/keep-awake.yml` stop the free databases pausing

Branch `staging` updates the staging site and `main` updates the public site.
Change `staging` first, check it, then merge into `main`.

The keys in `build.py` are Supabase publishable keys, which are meant to be public.
Never commit a secret key or a database password.
