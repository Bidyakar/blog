# Personal Blog — Development Instructions

## Project Overview

This is a full-stack personal blog application.

Architecture:

* Frontend: Next.js + React + TypeScript + Tailwind CSS
* Backend: Python + FastAPI
* Database: PostgreSQL
* ORM: SQLAlchemy
* Migrations: Alembic
* Authentication: JWT-based authentication using secure HTTP-only cookies
* API communication: REST
* Content format: Markdown
* Package manager:

  * Frontend: pnpm
  * Backend: Python virtual environment

The project is divided into:

```text
frontend/
backend/
```

Do not merge frontend and backend responsibilities.

---

# Core Principles

Follow these principles throughout the project:

## 1. KISS

Keep implementations simple.

Do not introduce abstractions unless they solve a real problem.

## 2. DRY

Avoid duplicated logic.

Create reusable utilities/components when duplication is real, not speculative.

## 3. Separation of concerns

Frontend UI belongs in the frontend.

Business logic belongs in backend services.

Database access belongs in SQLAlchemy models/database logic.

Validation belongs in Pydantic schemas and appropriate frontend validation.

## 4. Type safety

Use TypeScript types throughout the frontend.

Use Python type hints throughout the backend.

Avoid:

```ts
any
```

unless there is a documented reason.

Avoid untyped Python code when typing is practical.

## 5. Security first

Never:

* commit secrets
* expose JWT secrets
* expose database credentials
* put authentication tokens in localStorage
* trust client-side authorization
* directly render unsanitized HTML
* return password hashes from API responses

Authentication and authorization must always be enforced server-side.

---

# Directory Rules

## Frontend

```text
frontend/src/app/
```

Use for:

* routes
* layouts
* pages
* route-level loading/error states

```text
frontend/src/components/
```

Use for reusable React UI components.

```text
frontend/src/lib/
```

Use for:

* API client
* authentication helpers
* shared utilities
* SEO helpers
* constants

```text
frontend/src/hooks/
```

Use for reusable React hooks.

```text
frontend/src/types/
```

Use for shared TypeScript domain types.

Do not put business logic directly inside large page components.

---

# Backend

```text
backend/app/routers/
```

Routers are responsible for:

* receiving requests
* validating route/query/path parameters
* authentication dependencies
* calling services
* returning responses

Routers should remain thin.

Do not place large business logic blocks inside routers.

---

```text
backend/app/services/
```

Services contain business logic.

Examples:

* creating posts
* publishing posts
* slug generation
* comment moderation
* authentication logic

---

```text
backend/app/models/
```

SQLAlchemy database models only.

Do not use models as API response objects.

---

```text
backend/app/schemas/
```

Pydantic request and response schemas.

Keep input and output schemas explicit.

Example:

```text
PostCreate
PostUpdate
PostResponse
PostListResponse
```

Do not expose database internals unnecessarily.

---

```text
backend/app/core/
```

Use for:

* configuration
* security
* global exceptions
* application-wide settings

---

```text
backend/app/database/
```

Use for:

* database engine
* sessions
* declarative base

---

# API Rules

All APIs must use versioning:

```text
/api/v1/
```

Example:

```text
GET /api/v1/posts
GET /api/v1/posts/{slug}
POST /api/v1/posts
PATCH /api/v1/posts/{id}
DELETE /api/v1/posts/{id}
```

Use standard HTTP methods and status codes.

Do not return HTTP 200 for failed operations.

Use appropriate status codes such as:

```text
200 OK
201 Created
204 No Content
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
500 Internal Server Error
```

---

# Authentication

The application contains an admin area.

Public users can:

* read published posts
* browse categories
* browse tags
* submit comments
* submit contact messages

Only authenticated administrators can:

* create posts
* edit posts
* delete posts
* publish posts
* manage categories
* manage tags
* moderate comments
* read contact messages

Authentication tokens must not be stored in localStorage.

Use secure HTTP-only cookies.

Authorization must be checked by the backend.

Never rely only on hiding frontend UI.

---

# Database

Use PostgreSQL with SQLAlchemy.

Database migrations must be handled through Alembic.

Never modify production database schemas manually when a migration should be created.

When changing a database model:

1. update the SQLAlchemy model
2. create an Alembic migration
3. review the migration
4. run the migration
5. test affected API endpoints

Do not delete migrations that have already been applied.

---

# Models

Initial domain models:

```text
User
Post
Category
Tag
Comment
ContactMessage
```

Relationships:

```text
User
 └── Posts

Category
 └── Posts

Post
 ├── Tags
 └── Comments
```

Posts use slugs for public URLs.

Example:

```text
/blog/my-first-post
```

---

# Post Rules

A post should support:

```text
title
slug
excerpt
content
cover_image
status
published_at
author_id
category_id
created_at
updated_at
```

Valid status values should include at minimum:

```text
draft
published
```

Only published posts should be publicly accessible.

Draft posts must never appear in public:

* post lists
* search
* category pages
* tag pages
* related posts
* sitemap
* RSS

---

# Markdown Rules

Blog content is stored as Markdown.

Markdown rendering must be sanitized.

Do not render arbitrary HTML from users without sanitization.

Support GitHub-flavored Markdown where appropriate.

Code blocks should have syntax highlighting added in the frontend without requiring backend processing.

---

# Frontend API Rules

Create a centralized API client.

Do not scatter raw fetch URLs throughout components.

Bad:

```ts
fetch("http://localhost:8000/api/v1/posts")
```

Good:

```ts
api.getPosts()
```

The backend base URL must come from environment configuration.

Never hardcode production API URLs inside components.

---

# Frontend Data Fetching

Use appropriate server/client boundaries.

Prefer server-side data fetching for public SEO-critical content.

Use client-side fetching when interaction requires it.

Do not convert the entire application into client components unnecessarily.

Use TanStack Query for interactive client-side API state where appropriate.

---

# SEO

Every public blog post must have unique metadata:

* title
* description
* canonical URL
* Open Graph metadata
* Twitter metadata

Posts should support structured data where appropriate.

Only published posts should appear in the sitemap.

URLs must use readable slugs.

Example:

```text
/blog/how-i-built-my-first-nextjs-project
```

Do not use URLs such as:

```text
/blog/123
```

unless technically necessary.

---

# Performance

Avoid unnecessary client-side JavaScript.

Prefer:

* Server Components
* static generation where appropriate
* optimized images
* lazy loading
* pagination
* selective client components

Do not load heavy libraries globally if a single page needs them.

---

# Components

Reusable UI belongs in:

```text
frontend/src/components/
```

Do not create a component merely because a section is short.

Create components when:

* UI is reused
* logic is complex
* a page becomes difficult to understand
* a visual section represents a meaningful domain concept

Prefer composition over deeply nested abstractions.

---

# Error Handling

Backend:

* return appropriate HTTP status codes
* return predictable JSON error structures
* do not expose stack traces in production
* log useful server-side information

Frontend:

* display useful user-facing error messages
* handle loading states
* handle empty states
* handle API failures gracefully

Never silently ignore API failures.

---

# Validation

Validate data at multiple boundaries.

Frontend validation:

* user experience
* immediate feedback

Backend validation:

* security
* data integrity

Never assume frontend validation is sufficient.

---

# Environment Variables

Never commit real secrets.

Use:

```text
.env
.env.local
```

for local secrets.

Commit:

```text
.env.example
```

with placeholder values only.

Never place:

* database passwords
* JWT secrets
* API keys
* SMTP credentials

inside source code.

---

# Logging

Do not leave excessive debugging logs in production.

Temporary debugging statements must be removed before completion.

Never log:

* passwords
* tokens
* secrets
* sensitive personal information

---

# Testing

Backend tests use:

```text
pytest
httpx
```

Test at minimum:

* authentication
* post creation
* post retrieval
* post update
* post deletion
* publishing
* authorization
* category handling

Every significant backend bug fix should include a regression test when practical.

---

# Code Quality

Before considering a task complete:

1. Check TypeScript errors.
2. Check Python type errors when tooling is configured.
3. Run linting.
4. Run relevant tests.
5. Run production builds when applicable.
6. Remove unused imports.
7. Remove dead code.
8. Remove temporary console/debug output.

Do not disable checks simply to make a build pass.

Do not suppress errors without understanding the underlying issue.

---

# Dependency Rules

Do not install a dependency unless:

1. it solves a real problem
2. the problem cannot reasonably be solved with existing tools
3. the dependency is actively maintained and appropriate for the project

Before adding a dependency:

* check whether the feature already exists in the framework
* check existing project utilities
* avoid duplicate libraries serving the same purpose

Do not add large UI/component libraries when a small custom component is sufficient.

---

# File Naming

React components:

```text
PascalCase.tsx
```

Examples:

```text
PostCard.tsx
Header.tsx
PostForm.tsx
```

Python modules:

```text
snake_case.py
```

Examples:

```text
posts.py
auth.py
database.py
```

---

# Git Rules

Never commit:

```text
.env
node_modules
.next
.venv
__pycache__
coverage
build
dist
```

Keep commits focused.

Good:

```text
feat: add post CRUD API
feat: add admin authentication
fix: prevent draft posts from appearing publicly
refactor: centralize API client
```

Avoid giant commits containing unrelated changes.

---

# Development Commands

## Frontend

Install dependencies:

```bash
pnpm install
```

Development:

```bash
pnpm dev
```

Build:

```bash
pnpm build
```

Lint:

```bash
pnpm lint
```

---

## Backend

Create virtual environment:

```powershell
python -m venv .venv
```

Activate on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Run development server:

```powershell
uvicorn app.main:app --reload
```

API should be available at:

```text
http://127.0.0.1:8000
```

Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

---

# Migration Commands

Create migration:

```bash
alembic revision --autogenerate -m "describe change"
```

Apply migrations:

```bash
alembic upgrade head
```

Rollback one migration:

```bash
alembic downgrade -1
```

Never generate migrations blindly.

Always inspect the generated migration before applying it.

---

# Development Workflow

When implementing a feature:

1. Understand the existing architecture.
2. Inspect related files.
3. Make the smallest clean change.
4. Keep frontend and backend responsibilities separated.
5. Update schemas/models/API contracts together.
6. Test the feature.
7. Fix errors instead of bypassing them.
8. Remove unnecessary code.
9. Summarize changed files and verification results.

Do not rewrite unrelated parts of the project.

---

# Important Restrictions

Do not:

* modify unrelated projects
* create unnecessary files
* duplicate business logic
* hardcode secrets
* hardcode production URLs
* store authentication tokens in localStorage
* expose drafts publicly
* bypass authorization
* disable linting or type checks to hide errors
* add unnecessary dependencies
* introduce microservices
* introduce Redis unless a real use case exists
* introduce Docker unless requested
* introduce a separate CMS unless required
* create complex repository patterns for simple CRUD

Keep this project simple, secure, maintainable, and production-oriented.

---

# Definition of Done

A feature is complete only when:

* implementation works
* types are correct
* validation exists
* authentication/authorization is correct where required
* database changes have migrations
* errors are handled
* loading and empty states exist where appropriate
* tests exist for important backend behavior
* lint/build/tests pass
* no unnecessary code remains
* documentation is updated when architecture changes

