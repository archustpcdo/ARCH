# ARCH update — how to apply

## 1. Run the SQL first (Supabase → SQL Editor)
Paste and run `supabase/profiles.sql`. Safe to re-run. It:
- creates a `profiles` table (RLS: users see/edit only their own row),
- marks everyone who already registered with email + password as completed,
- makes the database itself refuse research/PDF reads from accounts that have not finished registration.

Run it BEFORE uploading the new site files, otherwise sign-in will show a "could not verify your ARCH account" error.

## 2. Replace these files in your GitHub repo
- `index.html`
- `css/style.css`
- `js/app.js`
- `supabase/profiles.sql` (new)
- `assets/arch-campus.webp` (same photo as before; only needed if missing)

## 3. DO NOT replace
- `js/supabase-config.js` — not included on purpose, so your real URL and key stay untouched.
- Google Cloud / Supabase URL settings — unchanged.
