---
id: T-003-09
title: Migrate Audit module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: S
---

## Context
Part of T-003. Audit module has 1 repository (AuditLog) currently extending BaseRepository with pg.Pool. Schema model: AuditLog (has optional relations to Family, Guardian, Policy).

## User story
As a backend developer, I want the Audit repository (AuditLog) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [ ] `PrismaAuditRepository` uses injected `PrismaService` + `this.prisma.auditLog` instead of `BaseRepository`/`pg.Pool`
- [ ] Unit tests exist for the repository (mocked PrismaService)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- AuditLog has optional relations (familyId?, guardianId?, policyId?) — handle nullable fields and relations
- `details` field is Json? — handle accordingly in mapToDomain
- `findAll` supports filters (familyId, guardianId, action) with pagination — translate to Prisma where + take/skip
- PrismaService already provided in AuditModule — verify injection

## Implementation log
- Rewrote `prisma-audit.repository.ts` to inject `PrismaService` and use `this.prisma.auditLog` instead of `BaseRepository`/`pg.Pool`
- `mapToDomain` now reads camelCase fields from Prisma (`familyId`, `guardianId`, `createdAt`, etc.) instead of snake_case (`family_id`, `guardian_id`, `created_at`)
- Optional nullable fields (`familyId`, `guardianId`, `entity`, `entityId`) are converted from `null` to `undefined` to match the domain interface
- `details` (Json) passes through unchanged; Prisma handles Json serialization
- `findAll` builds `where` conditionally (`familyId`, `guardianId`, `action`) and applies `take`/`skip` for pagination
- `countByAction` uses `this.prisma.auditLog.count({ where: { action } })`
- Created `prisma-audit.repository.spec.ts` with unit tests for `findAll`, `create`, `countByAction` using mocked PrismaService
- `AuditModule` already provides `PrismaService` — no DI changes needed
- `schema.prisma` already contains the `AuditLog` model — no schema changes needed

## Review
Verdict : GO

### Bloquant
- Aucun.

### Important
- `findAll` utilise `take: filters.limit ?? 100` et `skip: filters.offset ?? 0` — la limite par défaut de 100 est acceptable pour un audit, à documenter si besoin de la rendre configurable.
- `countByAction` est bien implémenté mais n'a pas de test avec un filtre `action` sur `findAll` couvert par une assertion explicite sur le `where` combiné (couverture partielle sur les filtres multiples). Acceptable pour ce périmètre.

### Mineur / suggestion
- Le `where` est typé `Record<string, unknown>` ; Prisma accepte ce typage, aucun problème de compilation.

### Points positifs (max 2)
- `mapToDomain` convertit correctement les `null` en `undefined` pour les champs optionnels, cohérent avec l'interface domaine.
- Spec complète avec mock PrismaService : 8 tests couvrant `findAll`, `create`, `countByAction`, y compris les champs optionnels nuls.

Prochaine action : handover à fullstack-qa pour recette.

## QA report
(filled by the QA agent)
