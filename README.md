# DevTrack

> A MERN-stack developer issue tracker built for the Frigga Cloud Software Developer Intern assessment.

**Status:** Core application implemented and verified locally (Stages 01–05 passed). Pending public GitHub push, live deployment, screenshots, and Code0 activity entries in Stage 06.

---

## 1. Project Overview & Features

DevTrack helps engineering teams organize projects, report and triage issues, assign owners, track status and priority, and collaborate via issue comments.

### Core MVP Features (72-Hour Scope)
- **Authentication:** User registration, login, and JWT-protected sessions with `bcryptjs` password hashing.
- **Project Management:** Create, list, view, edit, and delete projects; add/remove members (owner-only) with server-side membership enforcement on all project-scoped resources.
- **Issue CRUD:** Create, read, update, and delete issues scoped to a project with sequential project keys (e.g., `DT-1`).
- **Assignment & Triage:** Assign issues to project members and update status (`todo`, `in_progress`, `in_review`, `done`) and priority (`low`, `medium`, `high`, `urgent`).
- **Comments:** Discuss issues with chronological, author-attributed comments and owner/author deletion controls.
- **Filtering & Dashboard:** Filter project issues by status, priority, assignee (`unassigned` or member), and search query; view live aggregated counts and recent issues on the dashboard.

---

## 2. Technology Stack & Architecture

- **Frontend (`apps/client/`):** React 18, React Router v6, Vite 6, plain JavaScript.
- **Backend (`apps/server/`):** Node.js (v22+), Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`.
- **Database:** MongoDB (4 collections: `User`, `Project`, `Issue`, `Comment`).
- **Testing:** Node built-in test runner (`node --test`) + `supertest`.

### Backend Layering (`apps/server/src/`)
`config/` → `models/` → `validators/` → `middleware/` → `services/` → `controllers/` → `routes/` (`app.js` separated from `server.js` for clean testability).

See [`_shared/PRODUCT.md`](./_shared/PRODUCT.md), [`_shared/ARCHITECTURE.md`](./_shared/ARCHITECTURE.md), and [`_shared/API_CONTRACT.md`](./_shared/API_CONTRACT.md) for the single source of truth.

---

## 3. Installation & Environment Setup

### Prerequisites
- Node.js `v20+` (verified on `v22.13.1`)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### Steps
1. Clone the repository:
   ```bash
   git clone https://github.com/SnehalPrakash/devtrack.git
   cd devtrack
   ```
2. Configure environment variables using placeholders from `.env.example`:
   - Copy `apps/server/.env.example` to `apps/server/.env` and set `PORT` (default `5001`), `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_ORIGIN` (`http://localhost:5173`).
   - Copy `apps/client/.env.example` to `apps/client/.env` and set `VITE_API_BASE_URL` (`http://localhost:5001/api`).
3. Install dependencies:
   ```bash
   cd apps/server && npm install
   cd ../client && npm install
   ```

---

## 4. Local Execution Instructions

Run the backend API and frontend dev server in separate terminals:

```bash
# Terminal 1 — Backend API (default http://localhost:5001)
cd apps/server
npm run dev

# Terminal 2 — Frontend Client (http://localhost:5173)
cd apps/client
npm run dev
```

- Health check endpoint: `GET http://localhost:5001/api/health`
- Frontend application: `http://localhost:5173`

### Production Build Check
```bash
cd apps/client
npm run build
```

---

## 5. Screenshots

_Pending live deployment and final screenshot capture in Stage 06._

---

## 6. Live Demonstration URL

- **Frontend URL:** `<PENDING_DEPLOYMENT>`
- **Backend API URL:** `<PENDING_DEPLOYMENT>`
- **Public GitHub Repository:** https://github.com/SnehalPrakash/devtrack

---

## 7. Testing Instructions & Known Limitations

### Running Automated Backend Tests
Requires MongoDB running locally (defaults to `mongodb://127.0.0.1:27017/devtrack_test`, configurable via `MONGODB_TEST_URI`):

```bash
cd apps/server
npm test
```

Latest verified test run: **4 suites, 16 tests, 16 passed, 0 failed, 0 skipped**, covering:
- Authentication (`register`, `login`, `/api/auth/me`, duplicate email `409`, validation `400`, invalid credentials `401`, malformed JSON `400`)
- Authorization & project access (member-only reads, non-member `403`, owner-only edits/member management/deletes, owner self-removal guard `400`, cascade deletion)
- Issue CRUD, sequential numbering, filtering, non-member assignee rejection (`400`), enum validation (`400`), and identity spoofing protection
- Comments CRUD/authorship checks and user-scoped dashboard aggregation

### Known Limitations
- No dedicated automated frontend unit/component test runner is configured; client flows are verified via Vite production build (`npm run build`) and live end-to-end browser testing.
- Real-time WebSockets, email/push notifications, file attachments, and auth endpoint rate limiting are deferred outside the initial 72-hour MVP scope.

---

## 8. Code0 AI Development Experience

_Pending 3–5 genuine Code0 development activities to be recorded in [`06_release/code0-usage.md`](./06_release/code0-usage.md) before final submission._
