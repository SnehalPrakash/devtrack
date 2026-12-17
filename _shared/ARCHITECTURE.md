# DevTrack — System Architecture & Data Model (Single Source of Truth)

> Canonical technical design for the MERN application. Referenced by `02_backend/`, `03_frontend/`, `04_integration/`, and `05_quality/`.

---

## 1. High-Level Architecture

- **Client (`apps/client/`):** React 18+ SPA built with Vite in plain JavaScript. Communicates with the backend strictly over REST JSON APIs using `VITE_API_BASE_URL` and attaches `Authorization: Bearer <token>` on authenticated requests.
- **Server (`apps/server/`):** Node.js + Express.js REST API in plain JavaScript (ESM). Separates `app.js` (Express configuration, middleware, routes, error handler) from `server.js` (database connection and HTTP listener) so automated tests can execute directly against `app.js`.
- **Database:** MongoDB accessed via Mongoose ODM.

### Backend Layering
1. `config/` — Environment loading/validation and Mongoose connection.
2. `models/` — Mongoose schemas, indexes, and schema-level constraints.
3. `validators/` — Request validation schemas/functions (body, params, query).
4. `middleware/` — `authenticate` (JWT verification), `validate` (input check), `notFound`, and centralized `errorHandler`.
5. `services/` — Reusable business logic (e.g., project membership verification, dashboard aggregation).
6. `controllers/` — Thin async handlers calling services/models and returning standardized JSON responses.
7. `routes/` — Express routers binding paths, middleware, validators, and controllers.
8. `utils/` — `ApiError`, `asyncHandler`, response helpers, JWT utilities.

---

## 2. Data Model (Mongoose Schemas)

### `User`
| Field | Type | Constraints |
|---|---|---|
| `name` | String | required, trimmed, 2–80 chars |
| `email` | String | required, unique, lowercase, trimmed, valid email |
| `passwordHash` | String | required, `select: false` |
| `createdAt`, `updatedAt` | Date | Mongoose `timestamps: true` |

### `Project`
| Field | Type | Constraints |
|---|---|---|
| `name` | String | required, trimmed, 2–100 chars |
| `key` | String | required, uppercase, trimmed, 2–10 alphanumeric chars, unique |
| `description` | String | optional, trimmed, max 1000 chars |
| `owner` | ObjectId (`User`) | required, indexed |
| `members` | `[ObjectId (User)]` | required; always includes `owner` |
| `createdAt`, `updatedAt` | Date | Mongoose `timestamps: true` |

### `Issue`
| Field | Type | Constraints |
|---|---|---|
| `project` | ObjectId (`Project`) | required, indexed |
| `issueNumber` | Number | required per project (sequential or generated cleanly per project for readable keys like `DT-1`) |
| `title` | String | required, trimmed, 3–160 chars |
| `description` | String | optional, trimmed, max 5000 chars |
| `status` | String | enum `['todo', 'in_progress', 'in_review', 'done']`, default `'todo'`, indexed |
| `priority` | String | enum `['low', 'medium', 'high', 'urgent']`, default `'medium'`, indexed |
| `reporter` | ObjectId (`User`) | required |
| `assignee` | ObjectId (`User`) \| null | optional, default `null`; must belong to `project.members` when set |
| `createdAt`, `updatedAt` | Date | Mongoose `timestamps: true` |

### `Comment`
| Field | Type | Constraints |
|---|---|---|
| `issue` | ObjectId (`Issue`) | required, indexed |
| `author` | ObjectId (`User`) | required |
| `body` | String | required, trimmed, 1–2000 chars |
| `createdAt`, `updatedAt` | Date | Mongoose `timestamps: true` |

---

## 3. Security & Authorization Rules

1. **Password Hashing:** Hash passwords with `bcryptjs` (salt rounds ≥ 10). Never return `passwordHash` in API responses.
2. **Stateless Auth:** Sign JWTs with `JWT_SECRET` and configurable expiry (`JWT_EXPIRES_IN`, e.g., `7d`). `authenticate` middleware derives `req.user` exclusively from the verified token — never from request body/query/headers like `x-user-id`.
3. **Project Membership Enforcement:** Every project, issue, and comment endpoint verifies that `req.user._id` is in `project.members` (or is `project.owner`) before reading or mutating data.
4. **ObjectId Validation:** Reject malformed MongoDB ObjectIds cleanly with `400 Bad Request` instead of letting Mongoose CastErrors leak `500`.
5. **CORS & Headers:** Restrict CORS using `CLIENT_ORIGIN` environment variable; use standard security headers (e.g., `helmet`) and request size limits (`express.json({ limit: '100kb' })`).
6. **Secrets:** `.env` files are gitignored; `.env.example` files contain placeholders only.

---

## 4. Automated Backend Testing Strategy

Backend automated tests live in `apps/server/tests/` and run via `npm test` (using Node's built-in test runner `node --test` + `supertest`, or `vitest` + `supertest`, against an isolated test MongoDB instance or `mongodb-memory-server`). Minimum required coverage:
1. **Authentication:** Register success, duplicate email `409`, invalid email/password validation `400`, login success, wrong password `401`, `/auth/me` with valid/missing/invalid token.
2. **Authorization & Project Access:** Non-member reading/updating project or creating issues (`403`), non-owner attempting project update/delete or member management (`403`), non-reporter/non-owner deleting issue (`403`).
3. **Issue CRUD & Assignment:** Create, list with filters (`status`, `priority`, `assignee`, `search`), update status/priority/assignee, reject assigning non-member (`400`), delete issue.
4. **Comments & Validation:** Create/list/delete comments, malformed ObjectIds (`400`), missing required fields (`400`), nonexistent resources (`404`).
