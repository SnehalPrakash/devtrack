# Stage 04 — End-to-End Integration

## Sequence Position
Stage 4 of 6 (Depends on `02_backend/` and `03_frontend/`).

## Authoritative References
- `../AGENTS.md`
- `../_shared/PRODUCT.md`
- `../_shared/API_CONTRACT.md`

## Work Area
- `apps/client/`
- `apps/server/`

## Inputs
- Working backend API (`02_backend/check.md` = `pass`)
- Working frontend UI (`03_frontend/check.md` = `pass`)

## Stage Deliverables
1. Verified client-to-server CORS, `VITE_API_BASE_URL`, and JWT header flow against live MongoDB.
2. End-to-end verification of every core workflow (`AC-1` through `AC-5`): register/login, project creation & member addition, issue CRUD, assignment, status/priority updates, filtering, comments, and dashboard counts.
3. Verification of failure paths in UI (invalid login, duplicate email/project key, unauthorized access, missing resources).
4. Integration notes and observed command/test logs in `04_integration/output/`.

## Validation Criteria
- All core workflows work end-to-end in the live UI against the live API and MongoDB.
- Error states render clean user feedback without console crashes or silent failures.
