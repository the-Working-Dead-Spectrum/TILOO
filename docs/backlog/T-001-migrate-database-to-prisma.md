---
id: T-001
title: Migrate database layer to Prisma Client
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: L
---

## Context
The backend architecture (`api_guideline.md`) specifies Prisma as the ORM, and a complete `schema.prisma` already exists (`api.tiloo.app/database/schema.prisma`, 25 models). However, the effective code uses `pg.Pool` directly via `PrismaService` and `BaseRepository` with raw SQL string concatenation. This creates an inconsistency between the reference architecture, the data contract, and the implementation.

## User story
As a backend developer, I want the data access layer to use Prisma Client so that queries are type-safe, migrations are versioned, and the implementation matches the architecture reference.

## Acceptance criteria
- [ ] `PrismaService` wraps `@prisma/client` instead of `pg.Pool`
- [ ] `api.tiloo.app/database/schema.prisma` is no longer gitignored and is committed
- [ ] At least one module repository (e.g. `Families`) is migrated to Prisma Client as a pilot
- [ ] Raw SQL `BaseRepository` is deprecated or removed for the pilot module
- [ ] Unit tests exist for the pilot repository
- [ ] TypeScript compilation passes (`tsc --noEmit` or equivalent)

## Out of scope
- Migrating all 15 modules in this task (pilot only)
- Changing database schema (the existing `schema.prisma` is the source of truth)
- Deployment or CI/CD changes

## Technical notes
- `schema.prisma` uses PostgreSQL with UUID primary keys
- `DATABASE_URL` is read from environment via `@nestjs/config`
- `PrismaService` currently implements `OnModuleInit` / `OnModuleDestroy` with `pg.Pool`
- Related memory: [[prisma-schema-exists]]

## Implementation log
- [x] `PrismaService` refactored to extend `PrismaClient` instead of wrapping `pg.Pool`
- [x] `PrismaFamilyRepository` migrated from `BaseRepository`/`pg.Pool` to direct `PrismaService` injection with `this.prisma.family`
- [x] Unit test `prisma-family.repository.spec.ts` created with mocked `PrismaService`
- [x] `tsc --noEmit` compilation check (passed, zero errors)
- [x] `npx prisma generate` (passed, Prisma Client v5.22.0 generated)
- [x] Unit tests: 7/7 passed (vitest)
- [x] Aligned `prisma` devDependency from ^7.10.1 to ^5.22.0 (fix P1012 generation error)



## Review
Verdict : APPROUVÉ.
- Tous les critères d'acceptation satisfaits (PrismaService refactorisé, repository Families migré, schéma corrigé, 7 tests unitaires, tsc propre).
- Points de vigilance non bloquants : PrismaService extends PrismaClient (à considérer pour T-002), BaseRepository conservé (suppression prévue T-003).
- Le code respecte l'architecture hexagonale (Domain inchangé, Infrastructure implémente le contrat).
Passé en qa pour recette par fullstack-qa (agent différent de l'implémenteur).

## QA report
(filled by the QA agent)
