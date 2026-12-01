<a id="top"></a>

<div align="center">

# 🎓 Sardar Patel University — Alumni Connect

**A full-stack MERN alumni networking, mentorship, career, and institutional MOU portal.**

[![React 18](https://img.shields.io/badge/Frontend-React_18-2563eb?style=for-the-badge&logo=react&logoColor=white)](#-tech-stack)
[![Node.js 26](https://img.shields.io/badge/Node.js-26.x-16a34a?style=for-the-badge&logo=node.js&logoColor=white)](#-quick-start)
[![Express.js](https://img.shields.io/badge/Backend-Express.js-0f172a?style=for-the-badge&logo=express&logoColor=white)](#-api-reference)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-15803d?style=for-the-badge&logo=mongodb&logoColor=white)](#-environment-setup)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-0284c7?style=for-the-badge&logo=tailwindcss&logoColor=white)](#-highlights)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](#-license)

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
    U["Browser (Light / Dark Mode)"] -->|"HTTPS · SPA Routes (client/vercel.json)"| FE["React 18 Frontend (Vercel / Port 3002)"]
    FE -->|"Axios + JWT Bearer (/api/*)"| BE["Express.js API (Render / Railway / Port 5000)"]
    BE -->|"Mongoose ODM"| DB[("MongoDB Atlas / Local 27017")]
    BE -->|"Multer Static Assets (/api/uploads)"| UP["Avatar Uploads"]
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
| **Frontend** | React 18, React Router v6, Tailwind CSS, Lucide Icons, React Hook Form, Axios, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `multer` |
| **Database** | MongoDB (Local `27017` or MongoDB Atlas) |
| **Hosting** | Vercel (Frontend `client/`) + Render / Railway (Backend `server/`) |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `26.x` (or compatible LTS) & **npm**
- **MongoDB** running locally on `localhost:27017` or a **MongoDB Atlas** cluster URI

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
<summary><b>Step 2 — Environment Setup (<code>server/.env</code> &amp; <code>client</code>)</b></summary>

Create `server/.env` (never commit real secrets to a public repo):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/alumni_portal
JWT_SECRET=replace_with_a_strong_random_secret
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3002
```

For split-origin production (e.g., Vercel frontend + Render backend), set on the frontend host:

```env
REACT_APP_API_URL=https://your-backend-service.onrender.com/api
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
- [ ] MongoDB Atlas URI & strong `JWT_SECRET` set on backend host
- [ ] `REACT_APP_API_URL` set on Vercel and `ALLOWED_ORIGINS` set on backend host

<details>
<summary><b>Deploy Frontend on Vercel + Backend on Render/Railway</b></summary>

1. **Database (MongoDB Atlas)**: Create a free M0 cluster, allow `0.0.0.0/0` in Network Access, and copy your `mongodb+srv://...` connection string.
2. **Backend (Render / Railway)**:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Env Vars**: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `ALLOWED_ORIGINS=https://your-app.vercel.app`
3. **Frontend (Vercel)**:
   - **Root Directory**: `client`
   - **Framework Preset**: `Create React App` (`npm run build`, output `build`)
   - **Node.js Version**: `26.x`
   - **Env Var**: `REACT_APP_API_URL=https://your-backend.onrender.com/api`

</details>

---

## 🧯 Troubleshooting

<details>
<summary><b>Common setup & deployment fixes</b></summary>

| Symptom | Cause & Fix |
| :--- | :--- |
| `Permission denied` (`exit 126`) on Vercel | Never commit `node_modules` from Windows; keep `**/node_modules/` in `.gitignore` so Vercel runs a fresh Linux `npm install`. |
| `Found invalid or discontinued Node.js Version: "18.x"` | Set `"engines": { "node": "26.x" }` in `client/package.json` and Vercel Project Settings. |
| `MongooseServerSelectionError: ECONNREFUSED 127.0.0.1:27017` | Start local MongoDB service or set `MONGODB_URI` in `server/.env` to your MongoDB Atlas URI. |
| `CORS policy does not allow access` in production | Add your exact Vercel domain (e.g. `https://final-alumni.vercel.app`) to `ALLOWED_ORIGINS` on the backend. |

</details>

---

## 📄 License

Licensed under the [MIT License](https://opensource.org/licenses/MIT).

<div align="right">

[⬆️ Back to Top](#top)

</div>
