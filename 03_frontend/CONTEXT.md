# Stage 03 — Frontend UI & Client State

## Sequence Position
Stage 3 of 6 (Depends on `_shared/PRODUCT.md` and `_shared/API_CONTRACT.md`; runs alongside or right after `02_backend/`).

## Authoritative References
- `../AGENTS.md`
- `../_shared/PRODUCT.md`
- `../_shared/API_CONTRACT.md`

## Work Area
- `apps/client/`

## Inputs
- `_shared/PRODUCT.md` (core workflows and UX state rules)
- `_shared/API_CONTRACT.md` (endpoint paths, payload fields, error shapes)

## Stage Deliverables
1. Vite + React JavaScript client in `apps/client/src/` with `api/`, `context/`, `components/`, `pages/`, and `utils/`.
2. Pages for Login, Register, Dashboard, Projects list, Project detail (issues list, filters, create/edit issue, member management), and Issue detail (status/priority/assignee controls, comments).
3. Explicit loading, empty, success, and error UI states on every data-driven workflow.
4. No dead buttons, no hardcoded fake data presented as real API data, and clean `npm run build`.
5. Stage notes in `03_frontend/output/`.

## Validation Criteria
- Production client build (`npm run build`) completes with zero errors.
- All protected routes redirect unauthenticated users cleanly to Login.
- Forms display inline/API validation errors clearly.
