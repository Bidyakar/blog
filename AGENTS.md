# Project Agent Instructions

## 1. Core Rule: Never Guess

Do not hallucinate APIs, package behavior, file paths, configuration options,
framework conventions, or library usage.

When information is uncertain, investigate first.

Never invent:
- APIs
- functions
- package names
- configuration fields
- Next.js conventions
- FastAPI conventions
- SQLAlchemy behavior
- Tailwind classes
- dependency versions
- file paths
- environment variables
- CLI commands

If you cannot verify something, explicitly say that it is unverified.

---

# 2. Source-of-Truth Priority

When making technical decisions, use this order of authority:

1. Existing project code
2. Installed package source code
3. Installed package documentation
4. Official framework/library documentation
5. Package metadata / type definitions
6. Official examples
7. External technical sources
8. General model knowledge

Never prefer remembered behavior over the installed version.

For framework-specific questions, inspect the actual installed version before
writing implementation code.

---

# 3. Next.js Version Safety

This project may use a Next.js version whose APIs differ from older versions.

Before modifying Next.js-specific code:

1. Read the relevant documentation under:
   `node_modules/next/dist/docs/`
2. Inspect the installed Next.js package version.
3. Inspect existing project usage.
4. Check for deprecations or breaking changes.
5. Follow the installed version rather than remembered patterns.

Never blindly copy code from:
- old tutorials
- Stack Overflow
- outdated GitHub examples
- previous Next.js versions
- model memory

If a Next.js feature has changed, use the installed version's implementation.

---

# 4. Investigate Before Editing

Before changing code:

1. Inspect the relevant files.
2. Inspect imports and dependencies.
3. Inspect related components.
4. Inspect configuration files.
5. Inspect package.json.
6. Inspect tsconfig.json.
7. Inspect Next.js configuration.
8. Inspect existing patterns in the repository.
9. Search the codebase for related implementations.

Do not create duplicate functionality that already exists.

---

# 5. Use Available Resources

When the coding environment provides tools, use them.

Use:
- terminal
- filesystem inspection
- code search
- package metadata
- installed documentation
- type definitions
- tests
- official documentation
- web search when available

Do not avoid investigation simply because you believe you already know
the answer.

For unfamiliar APIs or libraries, research first.

For version-sensitive behavior, research first.

---

# 6. Verify Every New Dependency

Before installing a package:

1. Check whether the feature already exists in the current framework.
2. Check package.json for an existing dependency.
3. Check whether an existing utility solves the problem.
4. Verify that the package supports the installed framework/runtime.
5. Prefer actively maintained packages.
6. Avoid duplicate dependencies.

Do not install packages merely because they are commonly used in tutorials.

After installing a package:

- verify package.json
- verify lockfile
- verify imports
- verify compatibility
- run the relevant checks

---

# 7. Do Not Over-Engineer

Follow KISS and DRY.

Prefer:
- simple functions
- clear components
- explicit types
- small modules
- straightforward data flow

Avoid unnecessary:
- abstraction layers
- factories
- service wrappers
- repository patterns
- generic CRUD frameworks
- state-management libraries
- microservices
- complex dependency injection
- premature optimization

Only introduce abstraction when there is a demonstrated need.

---

# 8. Existing Architecture Comes First

Do not redesign the project simply because another architecture is theoretically
better.

First understand the current architecture.

When changing architecture:
- explain why it is necessary
- identify affected files
- preserve working behavior
- avoid unrelated refactoring

Do not rewrite unrelated files.

---

# 9. Minimal-Diff Rule

Make the smallest safe change that solves the task.

Do not:
- reformat unrelated files
- rename unrelated files
- upgrade dependencies unnecessarily
- restructure unrelated directories
- replace working libraries without a reason
- rewrite complete files when a small change is sufficient

---

# 10. Type Safety

## TypeScript

Prefer precise types.

Avoid:

```ts
any

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
