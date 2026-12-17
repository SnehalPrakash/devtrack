# Stage 04 Output — Full-Stack Integration Verification

- **Date:** 2026-12-17
- **Environment:**
  - Backend API: `http://localhost:5001/api` (`PORT=5001`, MongoDB `mongodb://127.0.0.1:27017/devtrack`)
  - Frontend Client: `http://localhost:5173` (`VITE_API_BASE_URL=http://localhost:5001/api`)
  - Note: Switched local default port from `5000` to `5001` in `.env` and `.env.example` to avoid macOS ControlCenter/AirPlay `EADDRINUSE` conflict on port 5000.

## End-to-End Browser Verification (9/9 Checks Passed)
1. Unauthenticated visit to `/` redirected cleanly to `/login`.
2. Invalid login (`nobody@example.com` / `wrongpass`) returned `401` and rendered `"Invalid email or password"` inline alert.
3. Registration via `/register` (`201`) redirected to `/dashboard` with zero-state metrics (`Projects: 0`, `Open Issues: 0`, `Assigned to Me (Open): 0`).
4. Created project `"Integration Board"` (`INT41`, `201`) on `/projects` and opened its project board.
5. Reported issue `"Fix token refresh edge case"` (`INT41-1`, `201`) assigned to `"E2E Owner"`.
6. Tested issue filters (`status=in_progress` -> empty state `"No matching issues"`, then `"Clear"` -> issue returned).
7. Updated issue on `/issues/:id` to `In Progress` and `Urgent` (`PATCH -> 200`, `"Issue updated."` banner) and posted comment `"Verified in E2E browser check"` (`POST -> 201`).
8. Verified `/dashboard` updated live (`Projects: 1`, `Open Issues: 1`, `Assigned to Me (Open): 1`, `In Progress: 1`, recent issue `INT41-1`).
9. Logged out and confirmed redirect to `/login`.

## Post-Check Polish
- Added `max-width: 100%; overflow: hidden; text-overflow: ellipsis;` on `.select` / `.input` / `.textarea` and `display: inline-block; font-weight: 500;` on `.issues-table td a` in `apps/client/src/index.css`, then re-ran `npm run build` cleanly.
