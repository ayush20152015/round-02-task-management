# Sample cases

Each case starts with a freshly started service. Run them all, or one by its number:

```bash
npm run samples
npm run samples -- 3
```

A response can contain more fields than shown here. Names in angle brackets are values from an earlier response.

## 1. Create a task

A task belongs to its creator, starts as todo and has medium priority.

**Step 1. Input**

```http
POST /api/auth/register

{ "name": "Meera", "email": "meera@example.com", "password": "long-enough" }
```

**Expected output**

```http
201
```

**Step 2. Input**

```http
POST /api/auth/login

{ "email": "meera@example.com", "password": "long-enough" }
```

**Expected output**

```http
200
```

`<meera>` is the `token` of this response.

**Step 3. Input**

```http
POST /api/tasks
Authorization: Bearer <meera>

{ "title": "Write report", "dueDate": "2025-03-31" }
```

**Expected output**

```http
201

{
  "title": "Write report",
  "status": "todo",
  "priority": "medium",
  "dueDate": "2025-03-31",
  "assigneeId": null
}
```

`<task>` is the `id` of this response.

**Step 4. Input**

```http
GET /api/tasks/<task>
Authorization: Bearer <meera>
```

**Expected output**

```http
200

{ "id": "{{task } }", "title": "Write report" }
```

## 2. Sign in with an email address in capital letters

Email addresses ignore case.

**Step 1. Input**

```http
POST /api/auth/register

{ "name": "Meera", "email": "Meera@Example.com", "password": "long-enough" }
```

**Expected output**

```http
201

{ "user": { "name": "Meera", "email": "meera@example.com", "role": "member" } }
```

**Step 2. Input**

```http
POST /api/auth/login

{ "email": "MEERA@example.com", "password": "long-enough" }
```

**Expected output**

```http
200

{ "user": { "email": "meera@example.com" } }
```

## 3. An unusable token

Every token that cannot be used answers 401, never 500.

**Step 1. Input**

```http
GET /api/tasks
Authorization: Bearer not-a-token
```

**Expected output**

```http
401

{ "error": { "code": "UNAUTHORIZED" } }
```

## 4. A task cannot skip a status

It goes from todo to in_progress, and only then to done.

**Step 1. Input**

```http
POST /api/auth/register

{ "name": "Meera", "email": "meera@example.com", "password": "long-enough" }
```

**Expected output**

```http
201
```

**Step 2. Input**

```http
POST /api/auth/login

{ "email": "meera@example.com", "password": "long-enough" }
```

**Expected output**

```http
200
```

`<meera>` is the `token` of this response.

**Step 3. Input**

```http
POST /api/tasks
Authorization: Bearer <meera>

{ "title": "Write report" }
```

**Expected output**

```http
201

{ "title": "Write report", "status": "todo", "priority": "medium" }
```

`<task>` is the `id` of this response.

**Step 4. Input**

```http
PATCH /api/tasks/<task>/status
Authorization: Bearer <meera>

{ "status": "done" }
```

**Expected output**

```http
409

{ "error": { "code": "INVALID_TRANSITION" } }
```

**Step 5. Input**

```http
PATCH /api/tasks/<task>/status
Authorization: Bearer <meera>

{ "status": "in_progress" }
```

**Expected output**

```http
200

{ "status": "in_progress" }
```

## 5. Somebody else's task

Ravi is neither the owner nor the assignee, so he may not delete the task or see it in his list.

**Step 1. Input**

```http
POST /api/auth/register

{ "name": "Meera", "email": "meera@example.com", "password": "long-enough" }
```

**Expected output**

```http
201
```

**Step 2. Input**

```http
POST /api/auth/login

{ "email": "meera@example.com", "password": "long-enough" }
```

**Expected output**

```http
200
```

`<meera>` is the `token` of this response.

**Step 3. Input**

```http
POST /api/auth/register

{ "name": "Ravi", "email": "ravi@example.com", "password": "long-enough" }
```

**Expected output**

```http
201
```

**Step 4. Input**

```http
POST /api/auth/login

{ "email": "ravi@example.com", "password": "long-enough" }
```

**Expected output**

```http
200
```

`<ravi>` is the `token` of this response.

**Step 5. Input**

```http
POST /api/tasks
Authorization: Bearer <meera>

{ "title": "Write report" }
```

**Expected output**

```http
201
```

`<task>` is the `id` of this response.

**Step 6. Input**

```http
DELETE /api/tasks/<task>
Authorization: Bearer <ravi>
```

**Expected output**

```http
403

{ "error": { "code": "FORBIDDEN" } }
```

**Step 7. Input**

```http
GET /api/tasks
Authorization: Bearer <ravi>
```

**Expected output**

```http
200

{ "data": [] }
```

## 6. An administrator lists the users

npm start creates this administrator.

**Step 1. Input**

```http
POST /api/auth/login

{ "email": "admin@example.com", "password": "admin-password" }
```

**Expected output**

```http
200
```

`<admin>` is the `token` of this response.

**Step 2. Input**

```http
GET /api/admin/users
Authorization: Bearer <admin>
```

**Expected output**

```http
200

{ "data": [{ "email": "admin@example.com", "role": "admin" }] }
```
