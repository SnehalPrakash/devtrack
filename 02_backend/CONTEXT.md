# Stage 02 — Backend API, Database & Auth

## Sequence Position
Stage 2 of 6 (Depends on `01_product/`).

## Authoritative References
- `../AGENTS.md`
- `../_shared/PRODUCT.md`
- `../_shared/ARCHITECTURE.md`
- `../_shared/API_CONTRACT.md`

## Work Area
- `apps/server/`

## Inputs
- `_shared/ARCHITECTURE.md` (schemas, layering, security rules)
- `_shared/API_CONTRACT.md` (routes, payloads, error envelope, status codes)

## Stage Deliverables
1. Express + Mongoose application in `apps/server/src/` following strict layer separation (`config`, `models`, `validators`, `middleware`, `services`, `controllers`, `routes`, `utils`).
2. Secure authentication (`bcryptjs` password hashing, JWT verification via `authenticate` middleware).
3. Server-side validation and centralized error handling.
4. Server-side project membership and ownership authorization on all project, issue, and comment endpoints.
5. Automated backend API tests in `apps/server/tests/` covering auth, authorization, project access, issue CRUD, comments, and validation.
6. Execution notes and actual test output recorded in `02_backend/output/`.

## Validation Criteria
- All endpoints behave strictly per `_shared/API_CONTRACT.md`.
- Passwords are never stored or returned in plaintext/hashes.
- Automated backend tests pass with zero skipped assertions.
- Malformed ObjectIds, invalid inputs, unauthorized requests (`401`/`403`), and missing records (`404`) return consistent error JSON.
