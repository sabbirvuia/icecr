# ICECR — Academic Coordination Platform

<p align="center">
  <strong>CONNECT · COORDINATE · COLLABORATE</strong>
</p>

<p align="center">
  <img src="assets/icecr-portal-poster.png" alt="ICECR University Portal Landing Page" width="100%" />
</p>

<p align="center">
  <strong>Smart Coordination for a Connected Batch</strong>
  <br />
  An organized digital platform for academic communication, collaboration, and batch management.
</p>

---

## About ICECR

ICECR is a web-based academic coordination platform designed to simplify university batch management and bring essential academic activities into one organized space.

It helps Class Representatives (CRs), Co-CRs, and students coordinate schedules, manage academic resources, share presentations, organize events, and stay updated.

The platform was initially developed for the Department of Information & Communication Engineering (ICE), Daffodil International University — Batch 262.

**The long-term vision:** Expand beyond a single batch into a connected academic platform that can serve multiple departments and universities.

## Key Features

| Module | Description |
|---|---|
| **Schedule** | Manage class schedules, quizzes, exams, deadlines, calendars, and class routines. |
| **Resources** | Organize academic resources by semester, course, and class number. |
| **Course Management** | Organize theory and lab courses across semesters. |
| **Materials** | Upload, organize, view, and download course materials. |
| **Assignments** | Manage theory-course assignments and student submissions. |
| **Lab Reports** | Organize lab tasks and report submissions. |
| **Presentations & Events** | Create presentation events and collect student slide submissions. |
| **Notifications** | CR / Co-CR post announcements. Members see an unread badge, a popup when they visit, and (optionally) a push alert on their phone or computer. |
| **Profile & Password** | Every member can open their profile and change their own password. |
| **Member Management** | Create student accounts, update profiles, reset passwords, and manage roles. |
| **Role-Based Access** | Provide different permissions for Main CR, Co-CR, and Members. |

*Feature availability depends on the current application implementation and configured database permissions.*

## Technology Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- React Router
- Lucide React

**Backend & Database**
- Supabase Authentication
- PostgreSQL
- Supabase Storage
- Row Level Security (RLS)

**Deployment**
- Vercel
- Vercel Serverless Functions

**Development Tools**
- Visual Studio Code
- Git & GitHub
- npm

## User Roles & Permissions

ICECR uses role-based access to organize responsibilities within a batch.

| Permission | Main CR | Co-CR | Member |
|---|---|---|---|
| Sign in | Yes | Yes | Yes |
| View schedule and routine | Yes | Yes | Yes |
| Manage schedule and routine | Yes | Yes | View only |
| View semesters and courses | Yes | Yes | Yes |
| Manage courses and materials | Yes | Yes | View only |
| Create and manage events | Yes | Yes | No |
| Upload assignments and lab reports | No | No | Own submissions |
| Upload presentation slides | No | No | Own submissions |
| View all submissions | Yes | Yes | Own submissions |
| Post, edit and delete announcements | Yes | Yes | No |
| Read announcements and get push alerts | Yes | Yes | Yes |
| Change own password (profile popup) | Yes | Yes | Yes |
| Manage member accounts | Yes | No | No |
| Reset a member's password (forgotten password) | Yes | No | No |
| Change member roles | Yes | No | No |

**Account creation:** There is no public sign-up. Student accounts are created and managed by the Main CR.

**Security:** Frontend visibility is not the security boundary. Database RLS policies and protected server-side operations enforce access permissions.

## Application Pages

| Route | Page | Description |
|---|---|---|
| `/` | Schedule | Upcoming activities, calendar, class routine, and course filters. |
| `/resources` | Resources | Semester selection (1–12) and course organization. |
| `/resources/:courseId` | Course Details | Materials, assignments, lab reports, and upcoming deadlines. |
| `/events` | Events | Presentation events and academic activities. |
| `/events/:id` | Event Details | Event information and student submissions. |
| `/notifications` | Notifications | Chat-style announcement feed. CR / Co-CR also get the message box. |
| `/members` | Members | Main CR-only member account and role management. |

## Project Structure

The code is grouped **by feature**. Everything about one part of the app lives in one folder, so a new feature never means editing five unrelated places. Imports use the `@/` shortcut, which means `src/` (for example `@/lib/supabase`).

```text
ICECR/
├── api/                           Serverless functions (Vercel). `npm run dev` serves them locally too.
│   ├── members.js                 POST /api/members  - member management (main CR only)
│   ├── push.js                    POST /api/push     - subscribe a device / send a push alert
│   └── _lib/                      Helpers, not routes
│       ├── admin.js               Supabase admin client + requireUser / requireStaff / requireCR
│       ├── http.js                parseBody, fail(status, message)
│       └── push.js                web-push setup, endpoint allow-list, batch sender
│
├── public/
│   ├── push-sw.js                 Push + notification-click handlers (added to the service worker)
│   └── favicon.svg, pwa-*.png     App icons
│
├── src/
│   ├── main.jsx                   Entry point (router + providers)
│   ├── App.jsx                    Route table and sign-in gate
│   ├── index.css                  Theme colours, shell sizes, popup layer
│   │
│   ├── components/                Shared building blocks used by several features
│   │   ├── ui/                    Button, Modal, Toast, Tabs, Badge, Field... (import from '@/components/ui')
│   │   ├── layout/                Layout (sidebar + header), NavItems, Brand, Avatar
│   │   ├── files/                 FileViewer (PDF / image reader), PdfPages
│   │   └── pwa/                   InstallPWA button
│   │
│   ├── context/AuthContext.jsx    Session + profile + role flags (isCR, isMainCR)
│   │
│   ├── features/                  One folder per part of the app
│   │   ├── auth/                  Login
│   │   ├── schedule/              Schedule, ScheduleList, ScheduleForm, RoutineForm
│   │   ├── resources/             Resources, Course, CourseForm, CourseTasks, Materials
│   │   ├── events/                Events, EventDetail, EventForm
│   │   ├── notifications/         Notifications page, context, popup, bell, push toggle
│   │   ├── profile/               ProfileModal, ChangePasswordForm
│   │   └── members/               Members (main CR only)
│   │
│   └── lib/                       Plain helpers, no React
│       ├── supabase.js            Browser client
│       ├── api.js                 callApi / membersApi / pushApi (browser -> /api)
│       ├── push.js                Browser side of push alerts
│       ├── roles.js, format.js, files.js, schedule.js, config.js
│
├── supabase/                      Run in the SQL Editor, in this order
│   ├── schema.sql                 Profiles, events, submissions, security, presentations bucket
│   ├── schema-v3.sql              Batches, courses, materials, schedule, routine, course-files bucket
│   └── schema-v5.sql              Announcements, read marks, push subscriptions
│
├── .env.example                   Copy to .env.local and fill in
├── jsconfig.json                  Makes your editor understand the @/ shortcut
├── vite.config.js                 Build, @/ alias, PWA, local /api server
└── vercel.json
```

### Adding a new feature (the usual recipe)

1. **Database:** put new tables and policies in a new file `supabase/schema-v6.sql` (idempotent, additive; include the `GRANT`s for `authenticated` and `service_role`).
2. **Screens:** create `src/features/<name>/` with the page and its forms.
3. **Route + menu:** add a `<Route>` in `src/App.jsx` and a link in `src/components/layout/NavItems.jsx`.
4. **Needs the secret key?** Add `api/<name>.js` (use `requireUser`, `requireStaff` or `requireCR` from `api/_lib/admin.js`). It works locally and on Vercel with no other config.
5. Reuse `@/components/ui` for buttons, popups and toasts so everything stays consistent.

## Installation & Setup

### Requirements

- Node.js and npm
- Git
- A Supabase project
- A GitHub account
- A Vercel account for deployment

### 1. Clone the repository

```bash
git clone https://github.com/sabbirvuia/REPOSITORY-NAME.git
```

Replace `REPOSITORY-NAME` with the actual GitHub repository name.

### 2. Navigate to the project

```bash
cd REPOSITORY-NAME
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Push alerts (see "Push alerts" below). Create the pair with: npm run vapid
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_SUBJECT=mailto:you@example.com
```

**Important:**
- The Supabase URL and publishable key are used by the frontend.
- The service-role key is used only by trusted server-side code.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
- Never commit `.env.local` to GitHub.

### 5. Configure Supabase Database

Open your Supabase Dashboard and navigate to **SQL Editor**.

Run the SQL files in this order:

**Step 1 — `supabase/schema.sql`**

Creates the initial application database structure, including profiles, events, submissions, security policies, and presentation storage.

**Important:** The original migration script may remove legacy v1 tables and their data. Review the script and back up anything important before running it on an existing database.

**Step 2 — `supabase/schema-v3.sql`**

Adds:
- Batch management
- Semester and course organization
- Academic materials
- Schedule and class routine
- Private course-files storage

It also supports assignment and lab-report file uploads, subject to configured file restrictions.

**Step 3 — `supabase/schema-v5.sql`**

Adds announcements (Notifications page), each person's unread mark, live updates, and the private table that stores push-alert devices. It is safe to run more than once and deletes nothing. It also makes sure `routine_slots.teacher_ini`, which the routine form already saves, exists.

The Co-CR role is already part of `schema.sql`.

### 6. Configure Authentication

In Supabase:

1. Open **Authentication → Sign In / Providers → Email**.
2. Disable public user sign-up.
3. Configure email confirmation according to the account-creation workflow.
4. Ensure that a Main CR account exists.

If necessary, assign the Main CR role through the SQL Editor:

```sql
UPDATE public.profiles
SET role = 'cr'
WHERE email = 'YOUR-CR-EMAIL';
```

Only run this for the intended CR account.

### 7. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

`npm run dev` also serves every file in `api/` (members, push), so no extra tool is needed. Do not use `vercel dev` on Windows.

Restart the development server after changing environment variables.

## Deployment on Vercel

### 1. Push the project to GitHub

```bash
git add .
git commit -m "chore: prepare ICECR deployment"
git push
```

### 2. Import the repository

1. Open Vercel.
2. Select **Add New → Project**.
3. Import your ICECR GitHub repository.
4. Select Vite as the framework if it is not detected automatically.

### 3. Configure Environment Variables

Add the required environment variables in:

**Vercel → Project Settings → Environment Variables**

```env
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY
VITE_VAPID_PUBLIC_KEY
VAPID_PRIVATE_KEY
VAPID_SUBJECT
```

The service-role key and the VAPID private key must never use the `VITE_` prefix.

### 4. Deploy

Click Deploy.

After changing environment variables, redeploy the project.

### 5. Configure Supabase URL

Open:

**Supabase → Authentication → URL Configuration**

Set the production Vercel URL as the Site URL and configure the required redirect URLs.

## Push alerts (phone / desktop notifications)

Announcements always show inside the app (unread badge, popup, Notifications page). **Push alerts** are the extra: a notification on the phone or computer even when the app is closed.

**One-time setup**

1. Run `npm run vapid`. It prints a **Public Key** and a **Private Key**.
2. Put them in `.env.local` as `VITE_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`, and set `VAPID_SUBJECT` to your real email as `mailto:you@example.com`.
3. Add the same three variables in Vercel, then **Redeploy**.
4. Keep the private key secret. Never paste it in a chat or commit it. If it leaks, generate a new pair, update both places, and everyone turns alerts on again.

**How people turn it on:** profile popup (tap your avatar) → *Push alerts on this device* → *Turn on alerts*. The Notifications page also shows a one-tap banner.

**Good to know**

- iPhone / iPad: alerts only work after the site is added to the Home Screen (Share → Add to Home Screen) and opened from there. iOS 16.4 or newer.
- Alerts are per device. Signing out removes that device's alerts, so a shared computer never shows the previous person's notifications.
- If the keys are missing, announcements still work and the push buttons stay hidden.
- Test push on the deployed (https) site. Locally it works on `localhost`, but the service worker can be cached, so hard-reload after changes.

## Testing Checklist

Test the application using separate Main CR, Co-CR, and Member accounts.

### Authentication

- [ ] Main CR can sign in.
- [ ] Co-CR can sign in.
- [ ] Members can sign in.
- [ ] Public sign-up is disabled.
- [ ] Invalid credentials are rejected.

### Main CR

- [ ] Create member accounts.
- [ ] Edit member information.
- [ ] Reset member passwords.
- [ ] Change member roles.
- [ ] Delete member accounts.
- [ ] Create and manage academic events.
- [ ] Manage schedule, routine, courses, and materials.

### Co-CR

- [ ] Access authorized batch-management features.
- [ ] Manage academic schedules and resources.
- [ ] Create and manage events.
- [ ] Cannot access the Members management page.

### Member

- [ ] View academic schedules and resources.
- [ ] Access course materials.
- [ ] Upload personal assignments and lab reports.
- [ ] Upload presentation files.
- [ ] Cannot access restricted CR management functions.
- [ ] Cannot manage other members' accounts.

### Submission & Permissions

- [ ] Members can upload their own files.
- [ ] Existing submissions follow the configured replacement behavior.
- [ ] Members cannot delete other students' submissions.
- [ ] CRs can view and manage submissions according to their permissions.
- [ ] Closed events prevent further uploads.
- [ ] Expired deadlines prevent late uploads where configured.
- [ ] Database RLS policies enforce permissions independently of frontend visibility.

### Notifications, profile and popups

- [ ] CR posts an announcement. A member's menu and bell show an unread count without reloading.
- [ ] The member opens the site: a "New announcement" popup appears once. *Later* hides it for the visit.
- [ ] Opening Notifications clears the count and shows a "N new" divider where the unread started.
- [ ] A member has no message box and no edit/delete buttons. CR and Co-CR do.
- [ ] Profile popup: wrong current password is rejected; a correct change works; signing in with the new password works.
- [ ] With push keys set: turn alerts on, close the app, post as CR, and the notification arrives. Tapping it opens Notifications.
- [ ] On a desktop browser, every popup (add course, add member, profile, file viewer) stays inside the main area, right of the sidebar and below the header, even on a long, scrolled page.

### Production Testing

- [ ] Sign in on the deployed Vercel website.
- [ ] Test using another browser or device.
- [ ] Verify role-based permissions.
- [ ] Test file uploads and downloads.
- [ ] Check that no secret environment variables are exposed.

## How Schedule & Resources Work

### Semesters

- The academic structure supports 12 semesters.
- Each batch has a current semester.
- The CR can start a new semester when the academic period changes.
- Previous semesters remain available as academic archives.

### Courses

Courses are organized by semester and categorized as:

- **Theory:** Supports assignments and academic materials.
- **Lab:** Supports lab reports and practical materials.

### Materials

- Materials are organized by course and class number.
- A class can contain multiple files.
- CRs can organize and reorder class materials.
- Supported PDFs and images can be viewed inside the website.
- Other document formats may require downloading.

### Schedule

The schedule brings academic activities together, including:

- Classes
- Quizzes
- Exams
- Academic deadlines
- Assignments
- Lab reports
- Presentations and events

Where configured, submission deadlines can appear automatically in the schedule.

### Multiple Batches

The database structure includes batch-related relationships for academic data.

This provides a foundation for expanding the platform to support multiple batches, departments, and university communities. Additional account membership, permissions, and administrative workflows may be required before that expansion is complete.

## Storage & Limitations

ICECR uses Supabase Storage for academic files.

Keep in mind:

- Storage capacity depends on the Supabase plan.
- Large presentation files and PDFs can consume storage quickly.
- File size and allowed file types depend on bucket configuration.
- Private storage buckets require appropriate access policies.
- Free-tier usage limits and project inactivity policies may affect availability.

Keep academic documents reasonably compressed and review storage usage regularly.

## Security & Privacy

ICECR is designed around controlled academic access.

- No unrestricted public account creation.
- Role-based permissions.
- Supabase Row Level Security.
- Protected server-side administrative operations.
- Private file storage where configured.
- No service-role credentials in frontend code.

Member information should be limited to what is necessary for academic coordination.

## Development Roadmap

ICECR is an evolving project. The following are future development goals, not claims that every feature is currently available.

- [x] Initial React and Supabase application
- [x] Authentication foundation
- [x] Academic schedule and resource modules
- [x] Events and presentation workflow foundation
- [x] Batch member management foundation
- [ ] Improved student dashboard
- [ ] Centralized announcements and notifications
- [ ] Student polls and feedback
- [ ] Enhanced academic calendar
- [ ] Multi-batch management
- [ ] Mobile application using Capacitor
- [ ] Multi-department support
- [ ] Multi-university expansion

## Project Vision

Academic coordination should not be scattered across different platforms.

ICECR aims to connect students, class representatives, and academic communities through one organized digital environment.

Starting with ICE Batch 262, the long-term goal is to develop a platform that can grow with university communities.

## Developer

**Sabbir Vuia**

Frontend Developer · ICE, Batch 262  
Daffodil International University

- **Portfolio:** [sabbirvuia.netlify.app](https://sabbirvuia.netlify.app/)
- **GitHub:** [github.com/sabbirvuia](https://github.com/sabbirvuia)

---

## License

No open-source license has been specified yet.

Until a license is added, the project should not be assumed to be freely reusable or redistributable.

---

<p align="center">
  <strong>ICECR</strong>
  <br />
  CONNECT · COORDINATE · COLLABORATE
  <br /><br />
  <sub>Building a more connected academic experience.</sub>
</p>
