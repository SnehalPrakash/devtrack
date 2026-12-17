# Stage 05 — Quality, Automated Tests & Security Review

## Sequence Position
Stage 5 of 6 (Depends on `04_integration/`).

## Authoritative References
- `../AGENTS.md`
- `../_shared/ARCHITECTURE.md`
- `../_shared/API_CONTRACT.md`

## Work Area
- `apps/server/`
- `apps/client/`
- `05_quality/`

## Inputs
- Integrated MERN application (`04_integration/check.md` = `pass`)

## Stage Deliverables
1. Full automated backend test suite execution (`apps/server/tests/`) covering:
   - Authentication (register, login, `/auth/me`, duplicate email, invalid credentials)
   - Authorization & project access (non-member `403`, non-owner `403`, unauthorized delete `403`)
   - Issue CRUD, filtering, assignment validation (rejecting non-member assignee)
   - Comments & validation (malformed ObjectId `400`, missing fields `400`, nonexistent record `404`)
2. Client lint/build verification (`npm run build`, plus lint if configured).
3. Security & edge-case review notes plus verbatim actual test results in `05_quality/output/`.

## Validation Criteria
- All automated backend tests pass after final code edits with zero skipped assertions.
- No plaintext passwords, committed `.env` secrets, or client-trusted user/role IDs exist.
- Known limitations (if any) are documented accurately.
