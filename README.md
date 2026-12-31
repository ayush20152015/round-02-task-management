# Task API

## Overview

A small company tracks its work with this service. People register, sign in and manage their tasks.
Administrators can see everything and manage roles. A security review last week found several problems, and
the assignment feature that was promised to customers was never finished.

Data is kept in memory. `npm start` creates one administrator, `admin@example.com` with the password
`admin-password`, for local use.

## What already works

- Registering, signing in and reading your own profile
- Creating, editing and opening your own tasks
- Moving a task from `todo` to `in_progress` to `done`

## Required changes

1. **Assignees.** A task can be assigned to a user through `assigneeId`. The assignee must be able to do
   what the access table below says, and nothing more.
2. **Task list.** `GET /api/tasks` must return only the tasks the user may open.
3. **Authentication errors.** Every missing, malformed, expired or otherwise unusable token must answer
   `401`.
4. **Validation.** Reject invalid task data as documented below.

## Bug reports

**TASK-201: Server errors for expired sessions.** After an hour the web app shows "Something went wrong"
instead of the sign-in page. *Expected:* `401`.

**TASK-203: Administrators are locked out.** Every request to `/api/admin` answers `403`, even with an
administrator's token.

**TASK-204: Former administrators keep their powers.** After a role change, the old role stays active
until the person signs in again. *Expected:* a new role applies from the next request.

**TASK-206: Tasks deleted by strangers.** A user lost a task and the logs show that somebody else
deleted it.

**TASK-209: Finished without being started.** Reports contain tasks that went straight from `todo` to
`done`, and people can't reopen a finished task.

**TASK-211: Tasks change owner.** A client that sends back the whole task when editing can alter fields
that aren't editable.

**TASK-212: "I registered but can't sign in".** It affects people who type their email address with
capital letters.

**TASK-214: Security review.** (a) Registration exposes password data. (b) The sign-in response shows
whether an email address is registered.

**TASK-217: Broken JSON is reported as a server error.** *Expected:* `400` with the code `INVALID_JSON`.

## API

Send the token as `Authorization: Bearer <token>`. The word `Bearer` is not case-sensitive. Everything under
`/api/tasks` and `/api/admin` needs a token.

Errors look like `{ "error": { "code": "FORBIDDEN", "message": "..." } }`.

| Status | Code | When |
|---|---|---|
| `400` | `VALIDATION_ERROR`, `INVALID_JSON` | Invalid input |
| `401` | `UNAUTHORIZED` | No usable token, or wrong email or password |
| `403` | `FORBIDDEN` | Signed in, but not allowed |
| `404` | `NOT_FOUND` | The task or user does not exist |
| `409` | `CONFLICT`, `INVALID_TRANSITION` | Email already registered, or a status change that isn't allowed |

### Accounts

| Method and path | Body | Success |
|---|---|---|
| `POST /api/auth/register` | `{ "name", "email", "password" }` | `201` and `{ "user": { "id", "name", "email", "role" } }` |
| `POST /api/auth/login` | `{ "email", "password" }` | `200` and `{ "token", "user" }` |
| `GET /api/auth/me` | none | `200` and `{ "user" }` |

### Tasks

| Method and path | Body | Success |
|---|---|---|
| `GET /api/tasks` | none; optional `status` and `priority` in the query | `200` and `{ "data": [task] }` |
| `POST /api/tasks` | `{ "title", "description", "priority", "dueDate", "assigneeId" }` | `201` and the task |
| `GET /api/tasks/:id` | none | `200` and the task |
| `PATCH /api/tasks/:id` | any of the fields above | `200` and the task |
| `PATCH /api/tasks/:id/status` | `{ "status": "in_progress" }` | `200` and the task |
| `DELETE /api/tasks/:id` | none | `204`, no body |

```json
{
  "id": "task_1", "title": "Write report", "description": "", "priority": "medium", "dueDate": "2025-03-31",
  "assigneeId": "user_3", "status": "todo", "ownerId": "user_2",
  "createdAt": "2025-03-01T09:00:00.000Z", "updatedAt": "2025-03-01T09:00:00.000Z"
}
```

### Administration (administrators only)

| Method and path | Body | Success |
|---|---|---|
| `GET /api/admin/users` | none | `200` and `{ "data": [user] }` |
| `PATCH /api/admin/users/:id/role` | `{ "role": "admin" }` or `"member"` | `200` and `{ "user" }` |

## Business rules

Access to a task:

| | Open and list | Change status | Edit | Delete |
|---|---|---|---|---|
| Owner | yes | yes | yes | yes |
| Administrator | yes | yes | yes | yes |
| Assignee | yes | yes | no | no |
| Anyone else | no | no | no | no |

- Allowed status changes: `todo` → `in_progress`, `in_progress` → `todo` or `done`, `done` →
  `in_progress`. Everything else, including the current status, answers `409`.
- A new task is always `todo` and belongs to its creator. Only the fields in the create body can be edited;
  any other field is ignored.
- `title` is required, can't be blank, and has at most 120 characters after trimming.
- `priority` is `low`, `medium` or `high`. Default: `medium`.
- `dueDate` is a real calendar date written as `YYYY-MM-DD`, or `null`.
- `assigneeId` is the id of an existing user, or `null`.
- Email addresses ignore case and surrounding spaces, and are unique. Passwords have at least 8 characters.
- A new account is always a `member`. A token is valid for one hour, and only while its user exists.
- Password data never leaves the service. A wrong password and an unknown email give the same response.

## Sample cases

[SAMPLE_CASES.md](SAMPLE_CASES.md) shows requests with their expected output. `npm run samples` runs them and shows the difference
between the expected and the received output.

## Running the project

Requires Node.js 20 or newer. Run these from this folder.

```bash
npm install
cp .env.example .env     # optional: only needed to change the port
npm start                # http://localhost:3002
```

```bash
npm test                 # everything
npm run samples          # the sample cases
npm run test:unit
npm run test:integration
npm run test:api
npx jest -t "part of a test name"
npm run lint
```

## What to submit

Suggested time: **60–75 minutes**.

- Resolve every bug report and complete every item under "Required changes". Some of the provided
  tests and sample cases fail today; all of them should pass when you are done.
- The tests and sample cases are examples, not the full specification. This document is the specification,
  and your work is assessed against all of it.
- You don't have to write tests. Leave the provided tests and `samples/` as they are.
- Keep what already works working, and keep the documented endpoints, status codes and the exports
  that the existing tests use.
- Leave your finished work in this folder. No build step or packaging is needed.
