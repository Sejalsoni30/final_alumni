<a id="top"></a>

<div align="center">

# 🎓 Sardar Patel University — Alumni Connect

**A full-stack Alumni Networking, Mentorship, Career, and Institutional MOU Portal powered by React, Express, Firebase Auth, and Supabase.**

[![React 18](https://img.shields.io/badge/Frontend-React_18-2563eb?style=for-the-badge&logo=react&logoColor=white)](#-tech-stack)
[![Node.js 26](https://img.shields.io/badge/Node.js-26.x-16a34a?style=for-the-badge&logo=node.js&logoColor=white)](#-quick-start)
[![Firebase Auth](https://img.shields.io/badge/Auth-Firebase-f59e0b?style=for-the-badge&logo=firebase&logoColor=white)](#-environment-setup)
[![Supabase](https://img.shields.io/badge/Database-Supabase-10b981?style=for-the-badge&logo=supabase&logoColor=white)](#-environment-setup)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-0284c7?style=for-the-badge&logo=tailwindcss&logoColor=white)](#-highlights)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366f1?style=for-the-badge)](#-license)

[Overview](#-overview) •
[Architecture](#-architecture) •
[Highlights](#-highlights) •
[Quick Start](#-quick-start) •
[API Reference](#-api-reference) •
[Deployment](#-deployment) •
[Troubleshooting](#-troubleshooting)

</div>

---

## 🌟 Overview

**Alumni Connect** unifies students, graduated alumni, and university administrators in one secure platform for career opportunities, mentorship networking, campus events, official notices, and institutional MOUs.

<details>
<summary><b>Click to explore features by user role (Student · Alumni · Admin)</b></summary>

### 👨‍🎓 Student Portal (`/login/student`)
- Browse and filter the **Alumni Directory** by graduation batch, school, branch, or keyword.
- Bookmark favorite mentors (**Saved Mentors**) and send connection requests.
- View and apply to **Job Opportunities** posted by alumni and admins.
- Access **University MOUs**, **Events** (with RSVP), and pinned **Notices**.
- Message connected alumni directly and track **Profile Completeness**.

### 💼 Alumni Portal (`/login/alumni`)
- Connect with students and accept/decline incoming **Connection Requests**.
- **Post & Manage Jobs** and review student applications and view counts.
- Message students for career guidance and explore **MOUs**, **Events**, and **Notices**.
- Switch between Student and Alumni directories in one click.

### 🛡️ Admin Portal (`/login/admin`)
- Manage student, alumni, and admin accounts (**User Management**).
- Oversee **Job Management**, **MOU Management**, **Event Management**, and **Notice Management** (including pinning).
- Monitor **Analytics** and **Login Activity** across the portal.
- Broadcast announcements and system notifications.

</details>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U["Browser (Light / Dark Mode)"] -->|"Email/Password Sign-In & Reset"| FB["Firebase Authentication"]
    U -->|"HTTPS · SPA Routes (client/vercel.json)"| FE["React 18 Frontend (Vercel / Port 3002)"]
    FE -->|"Axios + Firebase ID Token (/api/*)"| BE["Express.js API (Render / Railway / Port 5000)"]
    BE -->|"Verify ID Token"| FBA["Firebase Admin SDK"]
    BE -->|"PostgreSQL Queries"| SB[("Supabase Database (supabase/schema.sql)")]
    BE -->|"Avatar Uploads"| SBS["Supabase Storage (avatars bucket)"]
```

---

## ✨ Highlights

- **Interactive Campus Landing Page**: Glassmorphic role portals, ambient motion (with `prefers-reduced-motion` support), "How It Works" onboarding, FAQ accordion, and interactive modal dialogs.
- **Global Quick Search (`Ctrl+K` / `Cmd+K`)**: Jump to any permitted page, toggle Light/Dark mode, or live-search alumni, students, and jobs from anywhere inside the app.
- **Profile Completeness Tracker**: Real-time completion bar on Student & Alumni dashboards highlighting missing profile fields.
- **Directory Mentor Bookmarks & Quick Preview**: Bookmark mentors locally and preview full bios, skills, and LinkedIn links in an inline modal.
- **Security Hardening**: Helmet headers (with `crossOriginResourcePolicy: cross-origin`), reverse-proxy rate limiting (`trust proxy`), input validation (`express-validator`), JWT auth, and bcrypt password hashing.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, React Router v6, Tailwind CSS, Lucide Icons, React Hook Form, Axios, Firebase Web SDK |
| **Backend** | Node.js, Express.js, Firebase Admin SDK, `@supabase/supabase-js`, `helmet`, `cors`, `express-rate-limit`, `multer` |
| **Database & Storage** | Supabase (PostgreSQL + `avatars` Storage bucket, schema in `supabase/schema.sql`) |
| **Authentication** | Firebase Authentication (Email/Password login, registration, password reset) |
| **Hosting** | Vercel (Frontend `client/`) + Render / Railway (Backend `server/`) |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `26.x` (or compatible LTS) & **npm**
- A **Firebase** project (Email/Password Authentication enabled)
- A **Supabase** project (run `supabase/schema.sql` in the SQL Editor)

<details>
<summary><b>Step 1 — Clone & Install Dependencies</b></summary>

```bash
git clone https://github.com/mohit-9098/final_alumni.git
cd final_alumni

# Install root, server, and client dependencies
npm run install-all
```

</details>

<details id="environment-setup">
<summary><b>Step 2 — Database Schema &amp; Environment Setup (<code>supabase/schema.sql</code>, <code>server/.env</code>, <code>client/.env</code>)</b></summary>

1. Paste and run [`supabase/schema.sql`](supabase/schema.sql) in the **Supabase SQL Editor** (creates all tables and the public `avatars` storage bucket).
2. Copy `server/.env.example` to `server/.env`:
```env
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3002

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_firebase_project_id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
```

3. Copy `client/.env.example` to `client/.env`:
```env
REACT_APP_FIREBASE_API_KEY=your_firebase_web_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_firebase_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_firebase_app_id
```

</details>

<details>
<summary><b>Step 3 — Run Locally (Development or Production Build)</b></summary>

**Development mode** (runs Express on `:5000` and React on `:3002` with `/api` proxy):
```bash
npm run dev
```

**Production build check** (`CI=true` enforces zero ESLint warnings):
```bash
cd client && CI=true npm run build
cd ../server && npm start
```

</details>

<details>
<summary><b>Project Structure</b></summary>

```text
final_alumni/
├── client/                     # React 18 frontend (Vercel root)
│   ├── public/                 # Static assets & campus backdrop
│   ├── src/
│   │   ├── components/         # Layout, AuthShell, CommandPalette, ProfileCompletenessCard
│   │   ├── contexts/           # AuthContext, NotificationContext, ThemeContext
│   │   ├── pages/              # auth, dashboard, alumni, jobs, mou, events, notices, messages, admin
│   │   └── index.css           # Tailwind utilities, animations, dark mode tokens
│   ├── package.json            # Node 26.x engine & port 3002 dev script
│   └── vercel.json             # SPA rewrite rule for React Router
├── server/                     # Express backend (Render / Railway root)
│   ├── middleware/             # JWT auth & role authorization
│   ├── models/                 # User, Job, MOU, Event, Notice, Message, Notification
│   ├── routes/                 # Modular REST API routes
│   └── server.js               # Entry point, CORS, rate limiting, MongoDB bootstrap
└── package.json                # Root concurrently dev scripts
```

</details>

---

## 📡 API Reference

<details>
<summary><b>Expand all REST API endpoints (Auth · Users · Jobs · MOUs · Events · Notices · Messages · Notifications)</b></summary>

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register student or alumni account
- `POST /api/auth/login` — User login
- `POST /api/auth/admin-login` — Admin login
- `GET /api/auth/me` — Get current authenticated user
- `PUT /api/auth/profile` — Update profile & upload avatar (`multipart/form-data`)

### Users & Connections (`/api/users`)
- `GET /api/users` — List/filter users (`role`, `search`, `graduationYear`, `branch`, `school`)
- `GET /api/users/connections` — Get accepted/pending connections
- `POST /api/users/:id/connect` — Send connection request
- `PUT /api/users/password` — Change password
- `GET /api/users/stats` — User statistics (Admin only)

### Jobs (`/api/jobs`)
- `GET /api/jobs` — List/filter jobs
- `GET /api/jobs/:id` — Get job details
- `POST /api/jobs` — Create job (Alumni/Admin)
- `PUT /api/jobs/:id` — Update job
- `DELETE /api/jobs/:id` — Delete job
- `POST /api/jobs/:id/apply` — Apply to job (Student)
- `GET /api/jobs/my-posted` — Jobs posted by current user

### MOUs (`/api/mou`)
- `GET /api/mou` · `GET /api/mou/:id` · `POST /api/mou` · `PUT /api/mou/:id` · `DELETE /api/mou/:id` · `GET /api/mou/stats`

### Events (`/api/events`)
- `GET /api/events` · `GET /api/events/:id` · `POST /api/events` · `PUT /api/events/:id` · `DELETE /api/events/:id` · `POST /api/events/:id/register` · `POST /api/events/:id/unregister`

### Notices (`/api/notices`)
- `GET /api/notices` · `GET /api/notices/:id` · `POST /api/notices` · `PUT /api/notices/:id` · `DELETE /api/notices/:id` · `PUT /api/notices/:id/pin`

### Messages (`/api/messages`) & Notifications (`/api/notifications`)
- `GET /api/messages` · `GET /api/messages/:id` · `POST /api/messages` · `POST /api/messages/:id/reply` · `PUT /api/messages/:id/read` · `DELETE /api/messages/:id`
- `GET /api/notifications` · `GET /api/notifications/:id` · `PUT /api/notifications/:id/read` · `PUT /api/notifications/read-all` · `POST /api/notifications` · `POST /api/notifications/broadcast` · `DELETE /api/notifications/:id`

</details>

---

## ☁️ Deployment

### Pre-Deploy Checklist
- [x] `client/package.json` configured with `"engines": { "node": "26.x" }`
- [x] `client/vercel.json` added for React Router SPA rewrites
- [x] `node_modules/` excluded in `.gitignore` so Linux CI builds install cleanly
- [x] `server/server.js` configured with `trust proxy` and cross-origin resource headers
- [ ] Run `supabase/schema.sql` in Supabase SQL Editor and set `SUPABASE_*` + `FIREBASE_*` on backend host
- [ ] Set `REACT_APP_API_URL` and `REACT_APP_FIREBASE_*` on Vercel, and `ALLOWED_ORIGINS` on backend host

<details>
<summary><b>Deploy Frontend on Vercel + Backend on Render/Railway</b></summary>

1. **Database & Storage (Supabase)**: Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor (creates all tables and the `avatars` bucket).
2. **Authentication (Firebase)**: Enable Email/Password sign-in in Firebase Authentication and generate a Service Account private key.
3. **Backend (Render / Railway)**:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Env Vars**: `NODE_ENV=production`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `ALLOWED_ORIGINS=https://your-app.vercel.app`
4. **Frontend (Vercel)**:
   - **Root Directory**: `client`
   - **Framework Preset**: `Create React App` (`npm run build`, output `build`)
   - **Node.js Version**: `26.x`
   - **Env Vars**: `REACT_APP_API_URL=https://your-backend.onrender.com/api` and all `REACT_APP_FIREBASE_*` keys

</details>

---

## 🧯 Troubleshooting

<details>
<summary><b>Common setup & deployment fixes</b></summary>

| Symptom | Cause & Fix |
| :--- | :--- |
| `Permission denied` (`exit 126`) on Vercel | Never commit `node_modules` from Windows; keep `**/node_modules/` in `.gitignore` so Vercel runs a fresh Linux `npm install`. |
| `Found invalid or discontinued Node.js Version: "18.x"` | Set `"engines": { "node": "26.x" }` in `client/package.json` and Vercel Project Settings. |
| `Supabase is not configured` / `Firebase Admin is not configured` | Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env` and fill in your Supabase & Firebase credentials. |
| `CORS policy does not allow access` in production | Add your exact Vercel domain (e.g. `https://final-alumni.vercel.app`) to `ALLOWED_ORIGINS` on the backend. |

</details>

---

## 📄 License

Licensed under the [MIT License](https://opensource.org/licenses/MIT).

<div align="right">

[⬆️ Back to Top](#top)

</div>
