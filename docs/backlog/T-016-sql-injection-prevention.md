---
id: T-016
title: Prevent SQL injection and unparameterized queries (S2-04, M-01)
status: review
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P1
size: M
---

## Context
S2-04: Latent SQL injection — admin routes (sites, contents, tickets) use string concatenation with `sql.raw(JSON.stringify(...))`, allowing arbitrary SQL execution.

M-01: Inoperative admin SQL — `sql.ts` helper exists but Prisma should not accept `{query, values}`; several targeted tables are missing from the schema. Raw SQL bypasses Prisma's type safety.

Business value: SQL injection is one of the most severe backend vulnerabilities — it can read, modify, or delete any data, including authentication secrets and audit logs. All admin data-access paths must use parameterized queries or Prisma's typed API.

## User story
As a platform administrator, I want all admin data-access queries (sites, contents, tickets, reports) to use parameterized queries so that no user input can be interpreted as SQL.

## Acceptance criteria
- [ ] Given any repository method building SQL, Then it uses the `sql` tagged template helper (parameterized, `$1`, `$2`, ...) or Prisma's typed API — never string concatenation with user input.
- [ ] Given `sql.raw(...)`, Then it is used only for static SQL fragments (identifiers, keywords), never for interpolating user-supplied values.
- [ ] Given `JSON.stringify(...)` inside a SQL query, Then it is removed — values must be passed as bound parameters.
- [ ] Given `sql.ts` helper, Then it is validated to correctly shift placeholders for nested `Sql` objects and is used consistently across repositories.
- [ ] Given missing Prisma models for administration tables, Then either add the models and use Prisma's typed API, or continue using the parameterized `sql` helper — but never raw string interpolation.
- [ ] Given unit/integration tests, Then each affected repository method has a test proving a malicious input (e.g. `'; DROP TABLE...`) is treated as a literal value, not executed.

## Out of scope
- Adding full Prisma models for every administration table if not already planned (the `sql` helper is an acceptable alternative per its doc comment).
- Rate limiting, Swagger, guards/permissions (covered by T-017).
- Auth/sync and ownership checks (covered by T-013, T-014).

## Technical notes
- Files to inspect: `api.tiloo.app/src/modules/administration/infrastructure/*` repositories (site, content, ticket, etc.), `api.tiloo.app/src/shared/infrastructure/database/sql.ts`.
- The `sql` helper already builds parameterized queries — the fix is to ensure repositories use it correctly instead of `sql.raw(JSON.stringify(...))` or string concatenation.
- No schema migration strictly required if using the `sql` helper; required only if adding Prisma models.
- Tests: Vitest (backend stack per CLAUDE.md).

## Implementation log
- Fixed `prisma-site.repository.ts:81`: replaced `${dbField} = ${JSON.stringify(value)}` with `sql\`${sql.raw(dbField)} = ${value}\`` parameterized binding; `sql.raw` used only for the static column identifier (from fixed fieldMap), value passed as bound parameter.
- Fixed `prisma-content.repository.ts:88`: same pattern fix.
- Fixed `prisma-ticket.repository.ts:80`: same pattern fix.
- Fixed a latent bug in all 3 `update` methods: `setParts.push(\`updated_at = NOW()\`)` pushed a raw string into an array of `Sql` objects, and `sql.join(setParts.map((s) => sql.raw(s)), ...)` applied `sql.raw` on `Sql` objects, coercing them to `"[object Object]"` and producing invalid SQL. Changed to `setParts.push(sql.raw(...))` and `sql.join(setParts, ...)` so the `SET` clause builds a valid parameterized query (e.g. `name = $1, updated_at = NOW() WHERE id = $2`).
- Added injection test to `prisma-site.repository.spec.ts` (`update` treats `'; DROP TABLE site; --` as bound parameter).
- Added injection test to `prisma-content.repository.spec.ts` (`update` treats `'; DROP TABLE educational_content; --` as bound parameter).
- Added injection test to `prisma-ticket.repository.spec.ts` (`update` treats `'; DROP TABLE support_ticket; --` as bound parameter).

## Review
(filled by tech-lead-po)

## QA report
(filled by the QA agent)
