# Collaborative Task Management API with WebSockets and RBAC

## Overview

This project implements a real-time, collaborative task management backend similar to Jira, Asana, and Trello. It provides:

- Secure user registration and login with JWT.
- Projects with per-user roles (owner, admin, member, viewer).
- Strict RBAC enforcement for all project-scoped endpoints.
- CRUD operations for tasks with a configurable state machine.
- Immutable activity logging with ACID transactions.
- Secure file uploads attached to tasks.
- WebSockets for real-time task updates using a room-based broadcasting model.
- Pagination and filtering for task list endpoints.

## Tech Stack

- Node.js
- Express
- PostgreSQL with Sequelize ORM
- JWT Authentication
- Socket.IO for WebSockets
- Multer for secure file uploads
- Docker & Docker Compose

## Project Structure

```text
project-root/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── websockets/
│   └── utils/
├── tests/
├── uploads/
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── README.md
└── project.postman_collection.json
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/charmi2506/collaborative-task-manager-api.git
cd collaborative-task-manager-api
```

### 2. Create the environment file

Copy `.env.example` to `.env` and adjust the values as required:

```bash
cp .env.example .env
```

Set strong, unique `DB_PASSWORD` and `JWT_SECRET` values in `.env` before running. Do not commit `.env`.

### 3. Run with Docker

```bash
docker compose up --build
```

The API will be available at:

```
http://localhost:8000
```

### 4. Database

PostgreSQL runs in the `db` service. The application automatically synchronizes the schema at startup using Sequelize.

---

# Authentication

## Register

- **Endpoint:** `POST /api/auth/register`

### Request Body

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Response

`201 Created` with user ID and email.

---

## Login

- **Endpoint:** `POST /api/auth/login`

### Request Body

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Response

`200 OK` with a `token` field containing the JWT.

Use the token as:

```
Authorization: Bearer <token>
```

---

# Projects and RBAC

## Create Project

- **Endpoint:** `POST /api/projects`
- **Authentication:** Required

### Request Body

```json
{
  "name": "My Project",
  "description": "Project description"
}
```

The creator is stored as the project owner and added to `project_members` with the role `owner`.

---

## Add Member

- **Endpoint:** `POST /api/projects/{projectId}/members`
- **Authentication:** Required
- **RBAC:** Requesting user must be `owner` or `admin`.

### Request Body

```json
{
  "userId": "<existing-user-id>",
  "role": "member"
}
```

If the user is not authorized, the API returns `403 Forbidden`.

---

## Project-Level RBAC

Any request to `/api/projects/{projectId}/*` is intercepted by middleware that checks `project_members`. If the user is not a member, the request returns `403 Forbidden`.

---

# Tasks

## List Tasks (Pagination & Filters)

- **Endpoint:** `GET /api/projects/{projectId}/tasks`

### Query Parameters

- `page` (default: 1)
- `limit` (default: 10)
- `status` (optional)
- `assignee` (optional, userId)

### Response

```json
{
  "data": [],
  "meta": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0
  }
}
```

---

## Create Task

- **Endpoint:** `POST /api/projects/{projectId}/tasks`

### Request Body

```json
{
  "title": "Task title",
  "description": "Optional",
  "priority": "HIGH",
  "dueDate": "2026-07-20T00:00:00.000Z",
  "assigneeId": "<optional-user-id>"
}
```

Initial status is `TODO`.

An activity log entry with the action `CREATED` is stored in the same transaction.

---

## Get Task

- **Endpoint:** `GET /api/projects/{projectId}/tasks/{taskId}`

---

## Update Task

- **Endpoint:** `PUT /api/projects/{projectId}/tasks/{taskId}`

**Note:** Status cannot be changed here. Use the status endpoint instead.

---

## Delete Task

- **Endpoint:** `DELETE /api/projects/{projectId}/tasks/{taskId}`

An activity log is updated with the action `DELETED`.

---

# State Machine for Task Status

Status lifecycle:

- `TODO` → `IN_PROGRESS`
- `IN_PROGRESS` → `TODO` or `REVIEW`
- `REVIEW` → `IN_PROGRESS` or `DONE`
- `DONE` → `IN_PROGRESS`

---

## Update Status

- **Endpoint:** `PATCH /api/projects/{projectId}/tasks/{taskId}/status`

### Request Body

```json
{
  "status": "IN_PROGRESS"
}
```

If the transition is invalid (for example, `TODO` → `DONE`), the API returns:

```json
{
  "error": {
    "code": "INVALID_STATE",
    "message": "Cannot transition from TODO to DONE."
  }
}
```

An activity log with the action `STATUS_CHANGED` is stored atomically with the task update.

---

# Activity Log

- **Endpoint:** `GET /api/projects/{projectId}/tasks/{taskId}/activities`

Returns all activities in chronological order, including status changes, updates, deletions, and file attachments.

---

# File Attachments

- **Endpoint:** `POST /api/projects/{projectId}/tasks/{taskId}/attachments`
- **Content-Type:** `multipart/form-data`
- **Field:** `file`

Files are validated by MIME type and extension, size-limited, and stored with a securely generated filename. Metadata is saved in `task_attachments`, and an activity with the action `FILE_ATTACHED` is recorded.

---

# WebSockets

Socket.IO is used for real-time updates.

## Connection

Clients connect to:

```text
ws://localhost:8000?token=YOUR_JWT
```

The token is verified, the server loads project memberships, and the socket joins rooms named:

```text
project_<projectId>
```

---

## Events

When tasks are created, updated, deleted, or have status changes, the server broadcasts to the room:

- **Event Channel:** `update`

### Payload

```json
{
  "event": "TASK_UPDATED",
  "taskId": "<id>",
  "task": {},
  "timestamp": "..."
}
```

Clients only receive updates for projects they belong to.

---

# Testing

Import `project.postman_collection.json` into Postman.

Set the following environment variables:

- `baseUrl`
- `token`
- `projectId`
- `taskId`
- `userId`

Run the requests in sequence to verify:

- Authentication
- RBAC
- State machine
- Activity logs
- File attachments
- Pagination


## Local development without Docker

1. Install Node.js 20+ and PostgreSQL.
2. Copy `.env.example` to `.env` and set `DB_HOST=localhost` plus your local database credentials.
3. Create the database named in `DB_NAME` and ensure the database user has permission to create tables.
4. Run `npm ci`, then `npm run check`, then `npm run dev`.
5. Check `GET http://localhost:8000/health`.

With Docker Compose, the database host is set to `db` automatically. The Compose file requires `DB_PASSWORD` and `JWT_SECRET` to be set in `.env`.

## Validation status and important review notes

`npm run check` performs JavaScript syntax checks only; it does not prove that database integration, authorization rules, file uploads, or WebSocket behavior work end-to-end. No automated integration-test suite was included in the uploaded source archive.

Before using this API with real data, review these security and correctness items: enforce write permissions for the `viewer` role (the current route middleware checks membership but most task write routes do not distinguish roles); prevent assigning the `owner` role through the general member-invite endpoint; validate and cap pagination/filter inputs; verify assignees belong to the same project; and confirm task deletion preserves the promised immutable activity history. Also consider moving Socket.IO tokens from query strings to the `auth` handshake field and restricting CORS origins.
