# DevTrack — Product Specification (Single Source of Truth)

> Canonical definition of DevTrack's 72-hour MVP scope, workflows, and acceptance criteria.

---

## 1. Product Goal
DevTrack is a lightweight MERN developer issue tracker for small engineering teams to organize projects, report and triage issues, assign owners, track status and priority, and discuss issues in one place.

---

## 2. User Roles & Access Model
- **Authenticated User:** Can register, log in, view their dashboard, create projects, and participate in projects they own or belong to.
- **Project Owner:** The user who created a project. Can update/delete the project, add/remove members by email, and manage any issue in that project.
- **Project Member:** A user added to a project by its owner. Can view project details, create/update issues in that project, change status/priority/assignee, and post comments.
- **Non-Member:** Cannot read, list, modify, or comment on projects or issues they do not belong to (enforced server-side with `403 Forbidden`).

---

## 3. 72-Hour MVP Scope (Prioritized)

### Must-Have Core Features
1. **Authentication**
   - Register with `name`, `email`, and `password` (server-hashed).
   - Log in with `email` and `password` to receive a JWT session token.
   - Fetch current authenticated user (`GET /api/auth/me`) and log out cleanly on the client.
2. **Project Management**
   - Create project (`name`, unique `key` like `DT`, optional `description`).
   - List projects where the user is owner or member.
   - View project detail with member list; add/remove members (owner only); update/delete project (owner only).
3. **Issue CRUD**
   - Create issue inside a project (`title`, `description`, optional `priority`, `status`, `assigneeId`).
   - List project issues and view single issue detail.
   - Update issue fields (`title`, `description`, `status`, `priority`, `assigneeId`).
   - Delete issue (issue reporter or project owner).
4. **Assignment, Status & Priority Management**
   - **Statuses:** `todo`, `in_progress`, `in_review`, `done` (default: `todo`).
   - **Priorities:** `low`, `medium`, `high`, `urgent` (default: `medium`).
   - **Assignment:** Assign or unassign (`null`) an issue to any current member (including owner) of that project.
5. **Comments**
   - List chronological comments on an issue.
   - Add a comment to an issue (project members/owner only).
   - Delete own comment (or project owner).
6. **Lightweight Filtering & Dashboard**
   - Filter project issues by `status`, `priority`, `assignee`, and text `search` (title/description).
   - Dashboard displaying real aggregated counts for the user's projects and assigned/open issues (no mock numbers).

### Optional / Deferred (Out of Initial 72-Hour MVP)
Do not implement unless core MVP + tests + deployment are 100% complete:
- Real-time WebSockets / live presence
- Email or push notifications
- File/image attachments
- Drag-and-drop Kanban animations (standard status controls & grouped/filtered views are sufficient)
- Multi-tenant organizations, custom workflows, or audit-log exports

---

## 4. Core User Workflows & Acceptance Criteria

| ID | Workflow | Acceptance Criteria |
|---|---|---|
| **AC-1** | Register & Login | Valid registration creates user with hashed password, rejects duplicate email (`409`), returns JWT + sanitized user object (no password hash). Invalid login returns `401`. Private routes reject missing/invalid JWT with `401`. |
| **AC-2** | Project Lifecycle & Access | Authenticated user can create a project and becomes its owner & member. Project list returns only projects the user belongs to. Non-members receive `403` when accessing a project or its issues. Only owners can edit/delete the project or add/remove members. |
| **AC-3** | Issue CRUD & Triage | Project members can create, read, update, and filter issues. Invalid status, invalid priority, missing title, or assigning a non-member returns `400` with field validation details. |
| **AC-4** | Comments | Project members can post non-empty comments on project issues and view them in chronological order with author name and timestamp. Non-members receive `403`. |
| **AC-5** | Dashboard & UX States | Dashboard shows accurate project/issue counts from the API. Every data-driven screen handles loading, empty, success, and error states without silent failures or dead controls. |
