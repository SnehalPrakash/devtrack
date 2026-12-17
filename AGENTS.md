# DevTrack — Agent Entry & Routing

## Identity
DevTrack is a MERN-stack developer issue tracker built for the Frigga Cloud Software Developer Intern assessment. It lets users create projects, report issues, assign work, track status and priority, and discuss issues.

## How to work
- Read this file first, then read the relevant `CONTEXT.md` and only the referenced files needed for the task.
- Work in small, verifiable increments. Plan before broad changes; inspect the existing repository before creating or moving files.
- Treat the numbered stages as the development sequence, not as permission to implement everything at once.
- Do not invent requirements, credentials, test results, Code0 interactions, screenshots, or deployment URLs.
- Ask before destructive changes, dependency swaps, schema-breaking migrations, or scope expansion.
- Keep source code in `apps/`; keep stable project knowledge in `_shared/`; keep stage decisions and checks in numbered stage folders.

## Routing
| Task | Read first | Work area |
|---|---|---|
| Product scope, workflows, acceptance criteria | `_shared/PRODUCT.md` | `01_product/` |
| Architecture, data model, API contracts | `_shared/ARCHITECTURE.md`, `_shared/API_CONTRACT.md` | `02_backend/` |
| Express APIs, MongoDB, auth, validation | `02_backend/CONTEXT.md` | `apps/server/` |
| React UI, routing, forms, state | `03_frontend/CONTEXT.md` | `apps/client/` |
| End-to-end integration | `04_integration/CONTEXT.md` | `apps/client/`, `apps/server/` |
| Tests, debugging, security review | `05_quality/CONTEXT.md` | `apps/*`, `05_quality/` |
| README, deployment, submission | `06_release/CONTEXT.md` | `README.md`, deployment config |

## Product boundaries
- Required stack: MongoDB, Express.js, React.js, Node.js.
- Initial MVP scope (72-hour priority): authentication, project management, issue CRUD, assignment, status/priority management, comments, plus lightweight filtering and dashboard summary. Treat advanced features (e.g., real-time collaboration, complex notifications, file attachments) as optional.
- Prefer a complete, reliable core workflow over speculative features.
- Use JavaScript unless the repository already establishes TypeScript. Follow the existing conventions rather than mixing styles.
- Use REST APIs, Mongoose models, centralized error handling, and server-side validation.
- Protect private routes and enforce authorization on the server; never trust client-supplied user or role identifiers.
- Hash passwords; never store plaintext passwords or commit secrets. Use environment variables and provide `.env.example` with placeholders only.
- Validate ownership and project membership before reading or changing project-scoped resources.

## Engineering rules
- Keep controllers thin; put reusable business logic in services when it improves clarity.
- Keep route definitions, controllers, models, middleware, validators, and configuration separate.
- Use consistent HTTP status codes and a predictable JSON response/error shape.
- Add loading, empty, success, and error states to user-facing workflows.
- Avoid dead buttons, placeholder data presented as real data, and silent error swallowing.
- Do not add a dependency when the platform or existing stack already solves the problem.
- Update tests and relevant documentation whenever behavior or contracts change.

## Verification gate
Before marking a task complete:
1. Run the relevant lint/build/test commands that exist in the repository.
2. Test the affected API and the actual UI workflow; include failure and validation cases.
3. Check authorization, malformed input, missing records, and database failure paths where relevant.
4. Report exactly what was run, what passed, what failed, and what remains unverified.
5. Update the relevant stage `output/` notes and add `check.md` with `pass` or `fail: <reason>`.

## Code0 assessment evidence
The assessment requires 3–5 genuine Code0 development activities. Maintain `06_release/code0-usage.md` with:
- Task performed using Code0
- Actual prompt or interaction summary
- Code0's contribution
- Changes made by me
- Independent verification performed
- Final outcome and evidence/screenshots where available

Record only interactions actually performed with Code0. Antigravity usage must not be misrepresented as Code0 usage.

## Definition of done
A feature is done only when its acceptance criteria are met, server-side validation and authorization are present where needed, relevant tests pass, the UI handles loading/empty/error states, and documentation is updated. A release is done only after a clean production build and a smoke test of the deployed application.
