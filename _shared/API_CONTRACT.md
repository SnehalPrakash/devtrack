# DevTrack — REST API Contract (Single Source of Truth)

> Canonical HTTP API specification shared between `apps/server/` and `apps/client/`.

---

## 1. Base URL & Conventions

- **Base Path:** `/api`
- **Content-Type:** `application/json`
- **Authentication:** `Authorization: Bearer <jwt_token>` for all protected routes.
- **Success Envelope:**
  ```json
  {
    "success": true,
    "data": {}
  }
  ```
- **Error Envelope:**
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Human-readable summary",
      "details": [{ "field": "email", "message": "Valid email is required" }]
    }
  }
  ```
- **Standard Status Codes:** `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`.

---

## 2. Health Check

### `GET /api/health`
- **Auth:** Public
- **Response (`200`):** `{ "success": true, "data": { "status": "ok", "db": "connected" } }`

---

## 3. Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Auth:** Public
- **Body:** `{ "name": "string", "email": "string", "password": "string (min 6)" }`
- **Response (`201`):** `{ "success": true, "data": { "token": "jwt", "user": { "id", "name", "email" } } }`
- **Errors:** `400` validation error, `409` email already registered.

### `POST /api/auth/login`
- **Auth:** Public
- **Body:** `{ "email": "string", "password": "string" }`
- **Response (`200`):** `{ "success": true, "data": { "token": "jwt", "user": { "id", "name", "email" } } }`
- **Errors:** `400` missing fields, `401` invalid credentials.

### `GET /api/auth/me`
- **Auth:** Required
- **Response (`200`):** `{ "success": true, "data": { "user": { "id", "name", "email", "createdAt" } } }`
- **Errors:** `401` missing/invalid/expired token.

---

## 4. Dashboard (`/api/dashboard`)

### `GET /api/dashboard`
- **Auth:** Required
- **Response (`200`):**
  ```json
  {
    "success": true,
    "data": {
      "projectCount": 2,
      "openIssuesCount": 5,
      "assignedToMeCount": 3,
      "issuesByStatus": { "todo": 2, "in_progress": 2, "in_review": 1, "done": 4 },
      "recentIssues": []
    }
  }
  ```

---

## 5. Projects (`/api/projects`)

### `GET /api/projects`
- **Auth:** Required (returns only projects where `req.user` is in `members`)
- **Response (`200`):** `{ "success": true, "data": { "projects": [...] } }`

### `POST /api/projects`
- **Auth:** Required
- **Body:** `{ "name": "string", "key": "string (2-10 alnum)", "description": "string?" }`
- **Response (`201`):** `{ "success": true, "data": { "project": { ... } } }`
- **Errors:** `400` validation error, `409` duplicate project `key`.

### `GET /api/projects/:projectId`
- **Auth:** Required + Project Member
- **Response (`200`):** `{ "success": true, "data": { "project": { ..., "owner": {...}, "members": [...] } } }`
- **Errors:** `400` invalid ID, `403` not a project member, `404` project not found.

### `PATCH /api/projects/:projectId`
- **Auth:** Required + Project Owner
- **Body:** `{ "name?": "string", "description?": "string" }`
- **Response (`200`):** `{ "success": true, "data": { "project": { ... } } }`
- **Errors:** `400`, `403` non-owner, `404`.

### `DELETE /api/projects/:projectId`
- **Auth:** Required + Project Owner
- **Response (`200`):** `{ "success": true, "data": { "deletedProjectId": "..." } }`
- **Notes:** Deletes associated issues and comments for that project cleanly.

### `POST /api/projects/:projectId/members`
- **Auth:** Required + Project Owner
- **Body:** `{ "email": "string" }`
- **Response (`200`):** `{ "success": true, "data": { "project": { ... } } }`
- **Errors:** `400` invalid email, `403` non-owner, `404` user email or project not found, `409` already a member.

### `DELETE /api/projects/:projectId/members/:userId`
- **Auth:** Required + Project Owner
- **Response (`200`):** `{ "success": true, "data": { "project": { ... } } }`
- **Errors:** `400` cannot remove project owner / invalid ID, `403` non-owner, `404`.

---

## 6. Issues (`/api/projects/:projectId/issues` and `/api/issues/:issueId`)

### `GET /api/projects/:projectId/issues`
- **Auth:** Required + Project Member
- **Query Params (optional):** `status`, `priority`, `assignee` (`userId` or `unassigned`), `search`
- **Response (`200`):** `{ "success": true, "data": { "issues": [...] } }`

### `POST /api/projects/:projectId/issues`
- **Auth:** Required + Project Member
- **Body:** `{ "title": "string", "description?": "string", "status?": "enum", "priority?": "enum", "assigneeId?": "userId | null" }`
- **Response (`201`):** `{ "success": true, "data": { "issue": { ... } } }`
- **Errors:** `400` validation error or `assigneeId` is not a project member, `403` non-member, `404` project not found.

### `GET /api/issues/:issueId`
- **Auth:** Required + Project Member (of the issue's project)
- **Response (`200`):** `{ "success": true, "data": { "issue": { ... } } }`
- **Errors:** `400`, `403`, `404`.

### `PATCH /api/issues/:issueId`
- **Auth:** Required + Project Member (of the issue's project)
- **Body:** `{ "title?": "string", "description?": "string", "status?": "enum", "priority?": "enum", "assigneeId?": "userId | null" }`
- **Response (`200`):** `{ "success": true, "data": { "issue": { ... } } }`
- **Errors:** `400` invalid enum or non-member assignee, `403`, `404`.

### `DELETE /api/issues/:issueId`
- **Auth:** Required + (Issue Reporter OR Project Owner)
- **Response (`200`):** `{ "success": true, "data": { "deletedIssueId": "..." } }`
- **Notes:** Deletes comments attached to the issue.

---

## 7. Comments (`/api/issues/:issueId/comments` and `/api/comments/:commentId`)

### `GET /api/issues/:issueId/comments`
- **Auth:** Required + Project Member (of the issue's project)
- **Response (`200`):** `{ "success": true, "data": { "comments": [...] } }` (sorted oldest-first `createdAt: 1`)

### `POST /api/issues/:issueId/comments`
- **Auth:** Required + Project Member
- **Body:** `{ "body": "string" }`
- **Response (`201`):** `{ "success": true, "data": { "comment": { ... } } }`

### `DELETE /api/comments/:commentId`
- **Auth:** Required + (Comment Author OR Project Owner)
- **Response (`200`):** `{ "success": true, "data": { "deletedCommentId": "..." } }`
