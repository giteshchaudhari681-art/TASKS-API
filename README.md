# TASKS-API

A RESTful backend API for user authentication, project management, role-based membership, and task tracking built with Node.js, Express, TypeScript, PostgreSQL, Prisma, Zod, bcrypt, JWT, Vitest, and Supertest.

---

## 1. Project Overview

`TASKS-API` demonstrates core backend engineering patterns:

- Stateless JWT authentication with `bcrypt` password hashing
- Explicit many-to-many User–Project relationships via a `ProjectMember` junction model with per-project roles (`OWNER`, `ADMIN`, `MEMBER`)
- Transactional project + `OWNER` membership creation
- Strict role-based authorization (`OWNER`-only project deletion)
- Schema-driven request validation with Zod and inferred TypeScript types
- Centralized Express error handling and Supertest integration tests

---

## 2. Technology Stack

| Category             | Technology                   |
| -------------------- | ---------------------------- |
| Runtime              | Node.js                      |
| Language             | TypeScript                   |
| Framework            | Express.js                   |
| Database             | PostgreSQL                   |
| ORM                  | Prisma (`@prisma/client` v6) |
| Password Hashing     | `bcrypt`                     |
| Authentication       | `jsonwebtoken` (JWT)         |
| Validation           | `zod`                        |
| Testing              | Vitest + Supertest           |
| Formatting & Linting | Prettier + ESLint            |
| CI                   | GitHub Actions               |

---

## 3. Features

- **User Registration & Login**: `POST /api/auth/register` and `POST /api/auth/login`
- **JWT Auth Middleware**: `requireAuth` extracts and verifies `Bearer` tokens and attaches `req.user`
- **Projects CRUD**: Create, list accessible projects, get details, update (`OWNER`/`ADMIN`), and delete (`OWNER`-only)
- **Tasks CRUD**: Create and list tasks per project; get, update, and delete tasks by ID with membership enforcement
- **Centralized Error Handling**: Consistent JSON error responses for Zod, Prisma, JWT, and domain errors

---

## 4. Folder Structure

```text
TASKS-API/
├── .github/
│   └── workflows/
│       └── ci.yml
├── prisma/
│   ├── migrations/
│   │   ├── 20261218000000_init/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   └── prisma.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── project.controller.ts
│   │   └── task.controller.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   ├── requireAuth.ts
│   │   └── validateRequest.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── project.routes.ts
│   │   └── task.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── project.service.ts
│   │   └── task.service.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── project.validator.ts
│   │   └── task.validator.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── auth.test.ts
│   ├── project.test.ts
│   └── task.test.ts
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

---

## 5. Prerequisites

- Node.js (v20+ recommended)
- npm
- PostgreSQL (v15+ or Docker PostgreSQL container)

---

## 6. Installation

```bash
git clone https://github.com/giteshchaudhari681-art/TASKS-API.git
cd TASKS-API
npm install
```

---

## 7. PostgreSQL Setup

Create a PostgreSQL database for development and a separate database for tests (for example, `tasks_api` and `tasks_api_test`). Never run integration tests against a production database.

---

## 8. Environment Variable Setup

Copy `.env.example` to `.env` and fill in your local values:

```bash
cp .env.example .env
```

Required variables:

- `PORT` — HTTP server port (default `3000`)
- `NODE_ENV` — `development`, `test`, or `production`
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — Secret key used to sign and verify JWTs
- `JWT_EXPIRES_IN` — Token lifetime (e.g., `1d`)

---

## 9. Prisma Migration Commands

```bash
npm run prisma:validate
npm run prisma:generate
npm run prisma:migrate
```

For CI or production environments, apply existing migrations with:

```bash
npx prisma migrate deploy
```

---

## 10. Development Server Command

```bash
npm run dev
```

For a production build:

```bash
npm run build
npm start
```

---

## 11. Test Command

Ensure `DATABASE_URL` points to an isolated test PostgreSQL database with migrations applied, then run:

```bash
npm test
```

Additional quality checks:

```bash
npm run typecheck
npm run lint
npm run format:check
```

---

## 12. Authentication Flow

1. **Register (`POST /api/auth/register`)**: Validates `name`, `email`, and `password` with Zod, checks for duplicate email (`409`), hashes the password with `bcrypt` (10 salt rounds), and stores `passwordHash` in PostgreSQL.
2. **Login (`POST /api/auth/login`)**: Validates credentials, verifies the password against `passwordHash` using `bcrypt.compare`, and returns a signed JWT (`sub` = user ID, `email`).
3. **Protected Requests (`requireAuth`)**: Reads `Authorization: Bearer <token>`, verifies the signature and expiration, and attaches `{ id, email }` to `req.user`. Missing, malformed, invalid, or expired tokens return `401`.

---

## 13. API Endpoints

### Health

- `GET /health` — Service health check (`200`)

### Auth

- `POST /api/auth/register` — Register a new user (`201`, `400`, `409`)
- `POST /api/auth/login` — Authenticate and receive JWT (`200`, `400`, `401`)

### Projects (require `Bearer` token)

- `POST /api/projects` — Create a project and assign creator as `OWNER` (`201`, `400`, `401`)
- `GET /api/projects` — List projects the authenticated user belongs to (`200`, `401`)
- `GET /api/projects/:projectId` — Get project details (`200`, `401`, `403`, `404`)
- `PATCH /api/projects/:projectId` — Update project (`OWNER` / `ADMIN` only) (`200`, `400`, `401`, `403`, `404`)
- `DELETE /api/projects/:projectId` — Delete project (`OWNER` only) (`200`, `401`, `403`, `404`)

### Tasks (require `Bearer` token)

- `POST /api/projects/:projectId/tasks` — Create a task in a project (`201`, `400`, `401`, `403`, `404`)
- `GET /api/projects/:projectId/tasks` — List tasks in a project (`200`, `401`, `403`, `404`)
- `GET /api/tasks/:taskId` — Get task details (`200`, `401`, `403`, `404`)
- `PATCH /api/tasks/:taskId` — Update task (`200`, `400`, `401`, `403`, `404`)
- `DELETE /api/tasks/:taskId` — Delete task (`200`, `401`, `403`, `404`)

---

## 14. Project Roles

`ProjectRole` supports three values:

- `OWNER` — Full control, including deleting the project
- `ADMIN` — Can view/update project details and manage tasks
- `MEMBER` — Can view the project and manage tasks

---

## 15. OWNER-Only Deletion Behaviour

For `DELETE /api/projects/:projectId`:

1. `requireAuth` authenticates the caller (`401` if unauthenticated).
2. The project is fetched (`404` if it does not exist).
3. The caller's `ProjectMember` record is queried by `(userId, projectId)`.
4. If the user is not a member or `role !== 'OWNER'`, the API responds with `403 Forbidden`.
5. Only when `role === 'OWNER'` is the project deleted.

---

## 16. Database Relationships

- **User ↔ Project (Explicit Many-to-Many via `ProjectMember`)**: A `User` can belong to multiple `Project`s, and a `Project` can have multiple `User`s with independent roles (`@@unique([userId, projectId])`).
- **Project → Task (One-to-Many)**: Each `Task` belongs to one `Project` via `projectId` with `onDelete: Cascade`.

---

## 17. Error Responses

All errors are formatted consistently by `errorHandler`:

```json
{
  "success": false,
  "message": "You are not allowed to delete this project."
}
```

Validation errors include an `errors` array with `path` and `message` fields. Stack traces and internal credentials are never exposed.

---

## 18. Security Considerations

- Passwords are hashed with `bcrypt` and `passwordHash` is never returned in API responses.
- User identity is derived exclusively from the verified JWT (`req.user.id`), never from client-supplied body fields.
- Secrets (`DATABASE_URL`, `JWT_SECRET`) are loaded from environment variables and `.env` is gitignored.

---

## 19. Limitations

- No project member invitation/management endpoint is exposed in this minimal scope (memberships are created on project creation or via Prisma).
- No pagination or filtering on project/task list endpoints.
- No refresh token rotation or token revocation list.

---

## 20. AI Usage Statement

AI assistance was used in this repository to scaffold, implement, and verify the Express/TypeScript/Prisma application code, integration tests, GitHub Actions workflow, and documentation.
