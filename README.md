# ICE Presentation Hub

CR logs in, creates member accounts and events. Members log in and upload a `.pptx` to each event.

**What's inside:** Schedule (quizzes, exams, deadlines, calendar, class routine) · Resources (semesters 1 to 12, courses, serial-wise class materials with an in-site PDF reader) · Assignments / lab reports per course · Presentation events.

**Stack:** Vite + React + Tailwind · Supabase (Auth, Postgres, Storage) · Vercel (hosting + one serverless function)

## Roles
| | Main CR | Co-CR | Member |
|---|---|---|---|
| Sign in | yes | yes | yes |
| Schedule, routine, courses, materials, semesters | create / edit / delete | create / edit / delete | view |
| Events, assignments, lab reports | create / edit / close / delete | create / edit / close / delete | upload their own file |
| See every submission, who has not submitted, download all | yes | yes | no (own file only) |
| **Members page** (create logins, edit, reset password, change roles, delete) | **yes** | **no** | no |

Everything is done from the website. The only time you need the Supabase dashboard is the very first setup (running the SQL files and making the first main CR).
There is no public sign-up. Every login is created by a CR.

## Pages
| Route | What it is |
|---|---|
| `/` | **Schedule**: Upcoming list, Calendar, Routine, filter by course |
| `/resources` | Semester switcher (1 to 12) and the course cards (Theory / Lab) |
| `/resources/:courseId` | Course page: **Materials**, **Assignments** (theory) or **Lab reports** (lab), **Upcoming** |
| `/events`, `/events/:id` | Presentation events and every upload page (assignments and lab reports use the same page) |
| `/members` | CR only: create logins, reset passwords, change roles |

## Folder layout
```
api/members.js        CR-only endpoint (served by Vite locally, by Vercel when deployed): create / reset password / change role / delete member
api/_lib/admin.js     service-role client + CR check
src/pages/            Login, Schedule, Resources, Course, Events, EventDetail, Members
src/components/       Layout, EventForm, ui (buttons, modal, toasts)
src/context/          AuthContext (session + profile)
src/lib/              supabase client, formatting helpers
src/components/       ... Materials, CourseTasks, ScheduleList/Form, FileViewer (PDF reader)
supabase/schema.sql   v2: profiles, events, submissions, security, presentations bucket
supabase/schema-v3.sql  v3: batches, courses, materials, schedule, routine, course-files bucket
supabase/schema-v4.sql  v4: Co-CR role
```

## 1. Supabase
1. **SQL Editor** → paste all of `supabase/schema.sql` → Run.
   - If your project still has the v1 tables (batches, teams, ...), the script turns your existing CR accounts into CRs and then **deletes the v1 tables and their data** (old events, teams, submissions). Auth users are kept.
1b. **Then run `supabase/schema-v3.sql`** the same way (it is additive, nothing is deleted). It adds batches, semesters/courses, materials, schedule and routine, and a private `course-files` bucket. It also lifts the PPTX-only limit: assignments and lab reports accept any file type except executables (`.exe`, `.bat`, `.sh`, ...), enforced by the database.
1c. **Then run `supabase/schema-v4.sql`** (adds the Co-CR role).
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

## Schedule & Resources: how it works
- **Semesters:** 12 fixed semesters; the batch has one *current* semester (starts at 2). The CR taps **Start semester N** when a new one begins. Old semesters stay readable as an archive.
- **Courses** are per semester and are either **Theory** (assignments) or **Lab** (lab reports). Everyone in the batch sees the same courses.
- **Materials** are numbered classes (Class 1, 2, 3...), each with any number of files. The CR can reorder them with the arrows. Members can **View** PDFs and images inside the site and **Download** any file. Word/PowerPoint files are download-only (browsers cannot display them); upload slides as PDF if you want them readable in the site.
- **Schedule** shows the CR's items plus the deadlines of assignments, lab reports and presentations automatically. The CR can send any item to WhatsApp with one tap.
- **Other batches later:** courses, schedule and routine already carry a `batch_id` and are protected by it, so a second batch only needs a batch row and an assigned CR.

## Storage note
Supabase Free includes **1 GB** of file storage in total. Twelve semesters of slides can exceed that. Keep PDFs small, and if you outgrow it, upgrade the plan or move large files to cheaper object storage.
