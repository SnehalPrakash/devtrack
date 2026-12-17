# Stage 06 Output — Release Preparation Notes

- **Date:** 2026-12-17
- **Completed Release Prep:**
  - Added SPA client-side routing rewrite config in `apps/client/vercel.json` so React Router deep links (`/dashboard`, `/projects/:id`, `/issues/:id`) resolve cleanly in production.
  - Added `render.yaml` Blueprint for deploying `apps/server` (`npm install` / `npm start`, health check `/api/health`, placeholder env keys with `sync: false`).
  - Updated `README.md` with verified stack/architecture details, setup/env instructions, local run commands, testing instructions (`16/16` backend API tests), and honest known limitations.
  - Verified clean backend test suite (`16/16` passed) and clean client production build (`npm run build`).
  - Noted that `/Users/rohitprakash/Desktop` currently has a parent `.git` repo; initialize a standalone git repo inside `frigga labs/` (`git init`) before pushing to a public GitHub repository.

## Remaining External Steps (User Action Required Before Marking `06_release/check.md` as `pass`)
1. Initialize standalone git repo inside `frigga labs/` and push cleanly to a public GitHub repository (confirming `.env` and `node_modules/` are excluded).
2. Deploy `apps/server/` (e.g., Render via `render.yaml` + MongoDB Atlas) and `apps/client/` (e.g., Vercel with root directory `apps/client` and `VITE_API_BASE_URL` pointing to the deployed API).
3. Run a live smoke test on the deployed URLs (register/login, create project, create/update issue, comment).
4. Record 3–5 genuine **Code0** development activities in `06_release/code0-usage.md` (never counting Antigravity usage as Code0).
5. Add screenshots, live URLs, and the Code0 summary to `README.md`, then update `06_release/check.md` to `Status: pass`.
