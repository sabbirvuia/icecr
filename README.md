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
| Manage member accounts | Yes | No | No |
| Reset member passwords | Yes | No | No |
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
| `/members` | Members | Main CR-only member account and role management. |

## Project Structure

```text
ICECR/
│
├── api/
│   ├── members.js
│   └── _lib/
│       └── admin.js
│
├── assets/
│   └── icecr-portal-poster.png
│
├── src/
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── EventForm.jsx
│   │   ├── Materials/
│   │   ├── CourseTasks/
│   │   ├── ScheduleList/
│   │   ├── ScheduleForm/
│   │   └── FileViewer/
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── lib/
│   │   ├── supabase.js
│   │   └── format.js
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Schedule.jsx
│   │   ├── Resources.jsx
│   │   ├── Course.jsx
│   │   ├── Events.jsx
│   │   ├── EventDetail.jsx
│   │   └── Members.jsx
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── supabase/
│   ├── schema.sql
│   ├── schema-v3.sql
│   └── schema-v4.sql
│
├── .env.example
├── .gitignore
├── package.json
├── index.html
└── README.md
```

*This is a logical overview. Keep the folder and filename references aligned with the actual repository.*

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

**Step 3 — `supabase/schema-v4.sql`**

Adds the Co-CR role.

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

The local development setup also supports the `/api/members` endpoint when using the configured Vite development server.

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
```

The service-role key must never use the `VITE_` prefix.

### 4. Deploy

Click Deploy.

After changing environment variables, redeploy the project.

### 5. Configure Supabase URL

Open:

**Supabase → Authentication → URL Configuration**

Set the production Vercel URL as the Site URL and configure the required redirect URLs.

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
