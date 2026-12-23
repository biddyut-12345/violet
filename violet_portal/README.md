# Violet Portal — setup

## Included
- Premium black/purple responsive interface
- Email + password signup, email OTP verification, login/logout
- Member profile and saved demo-selection progress
- Admin-only member list and login activity
- Demo-only Visa/Mastercard-labelled catalogue (no real card data, credentials, or sales)

## 1. Create Supabase project
Create a project at https://supabase.com. In Project Settings → API, copy the Project URL and anon/public key.

## 2. Configure the app
Open `app.js` and replace:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_KEY`

Only the anon/public key belongs in browser code. Never use the service-role key here.

## 3. Create database
In Supabase → SQL Editor, run all contents of `supabase.sql`.

## 4. Enable email OTP
In Supabase → Authentication → Providers → Email, enable email signups and email OTP/confirmation. Configure the email template to include the OTP token (`{{ .Token }}`) and set your site's allowed redirect URLs if prompted.

## 5. Create your admin account safely
Register through the website using an email address you control. In Supabase → Authentication → Users, copy that account's UUID. In SQL Editor run:
`update public.profiles set is_admin = true where id = 'PASTE-UUID-HERE';`

Then sign in through Admin Login using that account's email and password. The admin username is the profile username. Do not reuse a password that has been posted in a chat; choose a new, unique password and keep it private.

## 6. Run locally
You can open `index.html` for a quick test, or serve this folder with any static web server. For example, with Python installed:
`python -m http.server 8000`
Then visit `http://localhost:8000`.

## 7. Deploy
Upload the folder to a static host such as Netlify, Vercel, or GitHub Pages. Add the deployed URL to Supabase Authentication → URL Configuration / allowed redirect URLs.

## Security notes
- User passwords are handled by Supabase Auth and are never displayed to admins.
- Admin permissions are stored in the database and must be granted manually by the project owner.
- This starter project records sign-in events after a successful app login; it is not a complete audit log of every auth/session event.
- Do not store, request, sell, or display real payment-card numbers, CVVs, OTPs, bank credentials, or account data.
