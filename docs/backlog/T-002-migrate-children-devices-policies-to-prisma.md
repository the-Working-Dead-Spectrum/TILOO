---
id: T-002
title: Migrate Children, Devices, Policies repositories to Prisma Client
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: M
---

## Context
Suite de T-001 (migration pilot du module Families vers Prisma Client). Les modules Children, Devices et Policies utilisent encore `BaseRepository` + `pg.Pool` avec du SQL brut, alors que le schéma Prisma existe et que `PrismaService` est déjà fourni dans leurs modules NestJS.

## User story
As a backend developer, I want the Children, Devices and Policies repositories to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [x] `PrismaChildRepository` uses injected `PrismaService` + `this.prisma.child` instead of `BaseRepository`/`pg.Pool`
- [x] `PrismaDeviceRepository` uses injected `PrismaService` + `this.prisma.device` instead of `BaseRepository`/`pg.Pool`
- [x] `PrismaPolicyRepository` uses injected `PrismaService` + `this.prisma.policy` instead of `BaseRepository`/`pg.Pool`, including `updateWithOptimisticLock`
- [x] Unit tests exist for all three repositories (mocked PrismaService)
- [x] `tsc --noEmit` passes with zero errors
- [x] `prisma generate` succeeds
- [x] All unit tests pass

## Out of scope
- Migrating modules beyond Children, Devices, Policies
- Changing database schema
- Removing `base.repository.ts` (planned for T-003)

## Technical notes
- `PrismaService` is already provided in ChildrenModule, DevicesModule, PoliciesModule — no module change needed for injection
- `PrismaPolicyRepository.updateWithOptimisticLock` must handle optimistic locking (version check) — Prisma will throw P2025 if no row matches `where: { id, version: expectedVersion }`
- Related: [[t-001-migrate-database-to-prisma]]

## Implementation log
- Rewrote `prisma-child.repository.ts` (findById, findByFamily, create, update, delete) using injected PrismaService + this.prisma.child
- Rewrote `prisma-device.repository.ts` (findById, findByFamily, create, delete) using injected PrismaService + this.prisma.device
- Rewrote `prisma-policy.repository.ts` (findCurrentByChild, findById, create, updateWithOptimisticLock) using injected PrismaService + this.prisma.policy
- Created spec files: prisma-child.repository.spec.ts (7 tests), prisma-device.repository.spec.ts (7 tests), prisma-policy.repository.spec.ts (8 tests) — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 3 files / 22 tests passed
- Verified mapToDomain null->undefined conversion matches test expectations (avatar, profileCode, lastSyncAt, publishedAt)

## Review
Verdict : APPROUVÉ — passage en qa.
- 3 repositories réécrits avec PrismaService injecté, cohérents avec les interfaces de domaine.
- mapToDomain null->undefined vérifié (avatar, profileCode, lastSyncAt, publishedAt).
- updateWithOptimisticLock : where { id, version } + version increment, P2025 attendu en cas de conflit.
- 22 tests unitaires passent (mocked PrismaService), tsc --noEmit : 0 erreur.
- PrismaService déjà fourni dans ChildrenModule, DevicesModule, PoliciesModule — aucun changement de module.
- Remarque mineure : prisma generate non listé explicitement comme vérifié dans l'implementation log (à confirmer par QA).

## QA report
(filled by the QA agent)

Verdict : ACCEPTÉ (go)

Indépendance : OK — author_of_code = fullstack-devops, recette par fullstack-qa (n'a pas écrit le code).

### Critères d'acceptation
- [x] PrismaChildRepository uses injected PrismaService + this.prisma.child — vérifié dans prisma-child.repository.ts (lignes 12, 15-54)
- [x] PrismaDeviceRepository uses injected PrismaService + this.prisma.device — vérifié dans prisma-device.repository.ts (lignes 12, 10-33)
- [x] PrismaPolicyRepository uses injected PrismaService + this.prisma.policy, including updateWithOptimisticLock — vérifié dans prisma-policy.repository.ts (lignes 12, 36-49)
- [x] Unit tests exist for all three repositories (mocked PrismaService) — 7 + 7 + 8 = 22 tests
- [x] tsc --noEmit passes with zero errors — 0 erreurs
- [x] prisma generate succeeds — Prisma Client v5.22.0 généré
- [x] All unit tests pass — 22/22

### Vérifications effectuées
- Lecture des 3 repositories sources et des 3 spec files
- Confirmation indépendance (author_of_code: fullstack-devops ≠ fullstack-qa)
- npx prisma generate --schema database/schema.prisma → OK
- npx vitest run sur les 3 spec files → 22/22 passés
- npx tsc --noEmit → 0 erreur

### Remarques / risques résiduels
- updateWithOptimisticLock : Prisma lèverait P2025 si aucune ligne ne correspond à where { id, version } ; aucun test ne couvre ce cas d'erreur (non bloquant, à couvrir ultérieurement).
- mapToDomain null->undefined cohérent avec les attentes des tests (avatar, profileCode, lastSyncAt, publishedAt).

### Non-régression
- Aucun autre module impacté (Children, Devices, Policies uniquement, conforme à l'out of scope).
- BaseRepository non supprimé (prévu T-003).

Prochaine action : utilisateur valide la livraison → tâche passe en done.
