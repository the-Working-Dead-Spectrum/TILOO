---
id: T-003
title: Migrate remaining 10 modules to Prisma Client
status: todo
owner: fullstack-devops
author_of_code: (filled by implementer)
priority: P0
size: L
---

## Context
Suite de T-001 (Families) et T-002 (Children, Devices, Policies). Les 10 modules restants utilisent encore `BaseRepository` + `pg.Pool` avec du SQL brut, alors que leurs fichiers sont déjà nommés `prisma-*.repository.ts` et que `PrismaService` est établi. Le schéma Prisma existe (25 models) et `PrismaService` est déjà fourni dans les modules NestJS. Objectif : remplacer toutes les requêtes SQL brut par Prisma Client pour cohérence, type-safety et maintenabilité.

## User story
As a backend developer, I want all remaining repositories (Applications, Screen Time, Commands, Sync, Activities, Notifications, Education, Administration, Audit, Identity) to use Prisma Client so that data access is type-safe and consistent with the Families/Children/Devices/Policies migration.

## Acceptance criteria
- [ ] Each of the 10 modules has its repositories rewritten to use injected `PrismaService` + `this.prisma.<model>` instead of `BaseRepository`/`pg.Pool`/raw SQL
- [ ] Unit tests exist for every migrated repository (mocked PrismaService via vi.fn())
- [ ] `tsc --noEmit` passes with zero errors
- [ ] `prisma generate` succeeds
- [ ] All unit tests pass
- [ ] `base.repository.ts` and `pg.Pool` usage removed from migrated modules (out of scope for T-002, planned here)

## Out of scope
- Changing database schema (unless a missing Prisma model is required — see Technical notes)
- Removing `base.repository.ts` entirely (may remain if other modules still use it)
- Frontend changes
- Module provider changes beyond adding `PrismaService` where missing

## Technical notes
- Pattern à suivre : `PrismaChildRepository` (T-002) — inject `PrismaService`, use `this.prisma.<model>`, `mapToDomain` with null→undefined conversion
- `PrismaService` path: `src/shared/infrastructure/database/prisma.service.ts`
- Schéma : `database/schema.prisma` (25 models)
- Certains models d'Administration et d'Identity (ex: admin, team, ticket, compliance) peuvent ne pas exister dans le schéma Prisma — ajouter les models manquants avant migration si nécessaire
- Découpage : T-003 est une épic. Sous-tâches recommandées (une par module) : T-003-01 Applications, T-003-02 Screen Time, T-003-03 Commands, T-003-04 Sync, T-003-05 Activities, T-003-06 Notifications, T-003-07 Education, T-003-08 Administration, T-003-09 Audit, T-003-10 Identity
- Administration (6 répos) et Identity (8 répos) sont les plus volumineux — surveiller la taille des PR (< 400 lignes idéalement)

## Implementation log
(filled by the implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by the QA agent)
