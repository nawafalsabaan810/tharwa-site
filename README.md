# THARWA website

- `site/` the pages, styles, text and images (plain HTML, CSS and JavaScript)
- `backend.js` connects the site to Supabase
- `build.py` builds the staging and main sites into `dist/` (`python3 -I build.py`)
- `schema.sql`, `make-admin.sql`, `spam-limit.sql` one-time database setup
- `keep_awake.py` and `.github/workflows/keep-awake.yml` stop the free databases pausing

Branch `staging` updates the staging site and `main` updates the public site.
Change `staging` first, check it, then merge into `main`.

The keys in `build.py` are Supabase publishable keys, which are meant to be public.
Never commit a secret key or a database password.
