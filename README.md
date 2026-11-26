# ICE Presentation Hub

CR logs in, creates member accounts and events. Members log in and upload a `.pptx` to each event.

**Stack:** Vite + React + Tailwind · Supabase (Auth, Postgres, Storage) · Vercel (hosting + one serverless function)

## Roles
| | CR | Member |
|---|---|---|
| Sign in | yes | yes |
| Create / edit / close / delete events | yes | no |
| Create members, reset passwords, make another CR, delete members | yes | no |
| Upload or replace own `.pptx` (while event is open) | yes | yes |
| Download everyone's files | yes | yes |
| Remove anyone's file, see who has not submitted | yes | no |

There is no public sign-up. Every login is created by a CR.

## Folder layout
```
api/members.js        CR-only endpoint (served by Vite locally, by Vercel when deployed): create / reset password / change role / delete member
api/_lib/admin.js     service-role client + CR check
src/pages/            Login, Events, EventDetail, Members
src/components/       Layout, EventForm, ui (buttons, modal, toasts)
src/context/          AuthContext (session + profile)
src/lib/              supabase client, formatting helpers
supabase/schema.sql   tables, security rules, storage bucket
```

## 1. Supabase
1. **SQL Editor** → paste all of `supabase/schema.sql` → Run.
   - If your project still has the v1 tables (batches, teams, ...), the script turns your existing CR accounts into CRs and then **deletes the v1 tables and their data** (old events, teams, submissions). Auth users are kept.
2. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up" and **off** "Confirm email".
3. Make sure you have a CR. If the script did not find one, run:
   ```sql
   update public.profiles set role = 'cr' where email = 'YOUR-CR-EMAIL';
   ```
4. **Project Settings → API**: copy the Project URL, the publishable (anon) key and the `service_role` key.
5. Optional: delete the old `presentation-slides` bucket in Storage. The app now uses `presentations`.

## 2. Run locally
```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local, then fill in the three values
npm run dev
```
Open http://localhost:5173. `npm run dev` also serves `/api/members`, so creating members works locally. Restart it after editing `.env.local`.

## 3. Deploy on Vercel
1. Push to GitHub (`.env*` is git-ignored).
2. Vercel → **Add New → Project** → import the repo. Framework: Vite (auto-detected).
3. **Settings → Environment Variables** (all environments):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`  ← never give this a `VITE_` prefix
4. Deploy. After changing any variable, **Redeploy**.
5. Supabase → **Authentication → URL Configuration**: set Site URL to your Vercel URL.

## 4. Test checklist
**CR**
- [ ] Sign in with the CR account.
- [ ] Members → Add members → paste 2 test lines → both appear, passwords shown once.
- [ ] Events → New event with a deadline a few minutes ahead.
**Member** (private window)
- [ ] Sign in with a test member. No "Members" tab; opening `/members` redirects home.
- [ ] Upload a `.pptx` → appears in the list. Upload again → replaced (old file gone).
- [ ] A `.pdf` is rejected with a clear message.
**Permissions**
- [ ] A second member can download the first member's file but has no remove button.
- [ ] CR closes uploads → member sees "Uploads are closed" and cannot upload.
- [ ] After the deadline passes, uploading is blocked even if the page was already open.
**Live site**
- [ ] Repeat the CR and member tests on the Vercel URL from another device.

## Notes
- Member names, IDs and emails are visible to every signed-in user (needed to show who uploaded). Do not store anything private in those fields.
- Members cannot change their own password. The CR resets it (key icon on the Members page).
- Supabase Free caps files at 50 MB and pauses projects after about a week of inactivity.
