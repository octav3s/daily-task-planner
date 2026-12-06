# Daily Task Planner

A full-stack personal task planning application built with **React + Vite** (`/frontend`), **Spring Boot** (`/backend`), and **PostgreSQL**. Users can register and sign in with isolated personal workspaces, create/edit/delete/complete tasks, filter views (`Today`, `Upcoming`, `Overdue`, `Calendar`), and receive real-time in-app task notifications.

---

## Repository Structure

```text
task planner/
├── backend/       # Spring Boot 4 (Java 21) REST API & PostgreSQL persistence
├── frontend/      # React 19 + Vite 8 web application
└── README.md
```

---

## Prerequisites

- **Java**: JDK 21+
- **Node.js**: v18+ (with `npm`)
- **PostgreSQL**: v14+ running locally on port `5432`
- **Maven**: Not required globally (Maven Wrapper `mvnw` / `mvnw.cmd` is included in `/backend`)

---

## Running the Application

### 1. Database (PostgreSQL)

1. Start your PostgreSQL service.
2. Create the database:
   ```sql
   CREATE DATABASE task_planner;
   ```
3. Tables (`users`, `user_sessions`, `tasks`) are created/updated automatically by Hibernate (`spring.jpa.hibernate.ddl-auto=update`) when the backend starts.

### 2. Backend (`/backend`)

1. Navigate to the backend folder:
   ```powershell
   cd backend
   ```
2. Configure database connection values in `src/main/resources/application.properties` (or via environment variables; see [Environment Variables](#environment-variables)).
3. Start the Spring Boot server:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
4. The API will run at `http://localhost:8080`. On startup, `DataInitializer` automatically seeds the default user account if it does not already exist.

### 3. Frontend (`/frontend`)

1. Navigate to the frontend folder:
   ```powershell
   cd frontend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start the Vite dev server:
   ```powershell
   npm run dev
   ```
4. Open the printed URL (default: `http://localhost:5173`). Vite proxies `/api/*` requests to `http://localhost:8080` via `vite.config.js`.

---

## Environment Variables

Do **not** commit real database credentials or secrets to Git. Provide a `.env.example` file with placeholders and keep real values in a git-ignored `.env` or local environment variables.

### Backend (`.env.example` / `application.properties`)

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/task_planner
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password
SERVER_PORT=8080
```

In `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/task_planner}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD}
server.port=${SERVER_PORT:8080}
```

### Frontend (`frontend/.env.example`)

```dotenv
# Optional: defaults to /api (proxied to http://localhost:8080 in vite.config.js)
VITE_API_URL=/api
```

---

## Default Test Accounts

Currently the application has a single user role (**Standard User**, each with an isolated personal task workspace):

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Standard User | `user123@mail.com` | `12345` | Automatically seeded on backend startup (`DataInitializer`) |

You can also create additional isolated accounts from the `/signup` page (requires a `.com` email address and a password of at least 5 characters).

---

## API Overview

Base URL: `http://localhost:8080/api` (or `/api` via Vite dev proxy).  
Protected task endpoints require an `Authorization: Bearer <token>` header returned by `/api/auth/login`.

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth Required | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | No | Register a new user (`name`, `email`, `password`). Returns `201 Created` with user summary. |
| `POST` | `/api/auth/login` | No | Authenticate with `email` and `password`. Returns `{ token, user }`. |
| `GET` | `/api/auth/me` | Yes (`Bearer`) | Validate the current session token and return the logged-in user. |
| `POST` | `/api/auth/logout` | Yes (`Bearer`) | Invalidate the current session token (`204 No Content`). |

### Task Endpoints (`/api/tasks`)

| Method | Endpoint | Auth Required | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Yes (`Bearer`) | List all tasks belonging to the authenticated user, ordered by `id`. |
| `GET` | `/api/tasks/{id}` | Yes (`Bearer`) | Get a single task by `id` (scoped to the authenticated user). |
| `POST` | `/api/tasks` | Yes (`Bearer`) | Create a new task (`title`, `description`, `priority`, `completed`, `dueDate`). |
| `PUT` | `/api/tasks/{id}` | Yes (`Bearer`) | Update an existing task's details or completion status. |
| `DELETE` | `/api/tasks/{id}` | Yes (`Bearer`) | Delete a task owned by the authenticated user (`204 No Content`). |

#### Example Task Payload (`POST` / `PUT`)
```json
{
  "title": "Study Java Collections",
  "description": "Revise ArrayList and HashMap",
  "priority": "P1",
  "completed": false,
  "dueDate": "2026-12-10"
}
```

---

## Database Design Summary

The PostgreSQL database (`task_planner`) contains three tables:

1. **`users`** (`AppUser`)
   - `id` (`BIGSERIAL`, PK)
   - `name` (`VARCHAR`, NOT NULL)
   - `email` (`VARCHAR`, NOT NULL, UNIQUE, stored lowercase)
   - `password_hash` (`VARCHAR`, NOT NULL, PBKDF2-HMAC-SHA256 with random 16-byte salt)
   - `created_at` (`TIMESTAMP`)

2. **`user_sessions`** (`UserSession`)
   - `id` (`BIGSERIAL`, PK)
   - `token` (`VARCHAR`, NOT NULL, UNIQUE)
   - `user_email` (`VARCHAR`, NOT NULL) — identifies the authenticated user for the session
   - `created_at` (`TIMESTAMP`)

3. **`tasks`** (`Task`)
   - `id` (`BIGSERIAL`, PK)
   - `title` (`VARCHAR`, NOT NULL)
   - `description` (`VARCHAR`)
   - `priority` (`VARCHAR`, default `"P2"`: `P1`, `P2`, or `P3`)
   - `completed` (`BOOLEAN`, default `false`)
   - `due_date` (`DATE`, nullable)
   - `created_at` (`TIMESTAMP`)
   - `user_email` (`VARCHAR`) — associates each task with its owning user (`users.email`)

### Relationships

```mermaid
erDiagram
    USERS ||--o{ USER_SESSIONS : "has active"
    USERS ||--o{ TASKS : "owns"

    USERS {
        bigint id PK
        string name
        string email UK
        string password_hash
        timestamp created_at
    }
    USER_SESSIONS {
        bigint id PK
        string token UK
        string user_email
        timestamp created_at
    }
    TASKS {
        bigint id PK
        string title
        string description
        string priority
        boolean completed
        date due_date
        timestamp created_at
        string user_email
    }
```

---

## Running Tests & Builds

### Backend Tests
From `/backend` (requires PostgreSQL running for Spring Boot context load):
```powershell
.\mvnw.cmd test
```

### Frontend Build & Lint
From `/frontend`:
```powershell
npm run build
npm run lint
```

---

## Assumptions Made

- **Personal Workspace Scope**: Each registered user has a completely separate personal task list; tasks are never shared across accounts.
- **Email Format**: Both login and signup validate `.com` email addresses (`^[^\s@]+@[^\s@]+\.com$`), matching the default test account `user123@mail.com`, with a minimum password length of 5 characters.
- **Single User Role**: No admin/manager role was specified, so all authenticated users share the standard user role.
- **Legacy Rows**: Any pre-existing rows in `tasks` with `user_email = NULL` remain unexposed so they do not leak into newly created accounts.
- **Projects & Notifications**: `ProjectList` currently uses static sample projects on the frontend, and in-app notifications are generated client-side from task state and user CRUD actions (add, edit, complete/reopen, delete).

---

## Key Design Decisions

- **Token-Based Session Table (`user_sessions`) Without Heavy Dependencies**: Used JDK 21's built-in `PBKDF2WithHmacSHA256` for salted password hashing and persisted bearer tokens in PostgreSQL so sessions survive backend restarts without requiring external JWT/Spring Security dependencies.
- **Server-Side Ownership Enforcement**: `TaskController` derives `userEmail` exclusively from the `Authorization: Bearer <token>` header via `AuthService`, and `@JsonIgnore` on `Task.userEmail` prevents clients from spoofing task ownership in request payloads.
- **Vite Dev Proxy (`/api` -> `http://localhost:8080`)**: Configured in `vite.config.js` alongside an `axios` request interceptor (`src/api/apiClient.js`) that automatically attaches the bearer token and handles `401` responses by clearing stale sessions.
- **Consistent Date/Null Handling**: Empty due dates in `TaskForm` are serialized as `null` instead of `""` so Spring/Jackson cleanly deserializes `java.time.LocalDate`.

---

## Improvements With More Time

- **Flyway / Liquibase Migrations**: Replace `spring.jpa.hibernate.ddl-auto=update` with versioned SQL migrations (`V1__init.sql`, etc.) and add a foreign-key constraint from `tasks.user_email` (or `user_id`) to `users`.
- **Comprehensive Automated Test Suite**: Add JUnit/MockMvc integration tests for auth and task isolation, plus Vitest + React Testing Library tests for frontend components.
- **Session Expiration & Refresh Tokens**: Add TTL/expiry timestamps on `user_sessions` and scheduled cleanup of expired tokens, or migrate to signed JWTs via Spring Security.
- **Backend-Backed Projects & Persistent Notifications**: Persist projects and notification read/dismissal states in PostgreSQL instead of client-side memory.
- **Containerization & API Docs**: Add a `docker-compose.yml` (PostgreSQL + backend + frontend) and `springdoc-openapi` for interactive Swagger UI documentation.

---

## AI Tool Usage Declaration

**ChatGPT** was used for basic works during development, including initial boilerplate scaffolding, UI/CSS styling refinements, debugging assistance, and structuring this documentation. All generated code and architectural choices were reviewed and are fully understood so every part of the implementation can be explained in detail.
