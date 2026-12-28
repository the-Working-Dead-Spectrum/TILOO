---
id: T-003-05
title: Migrate Activities module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: S
---

## Context
Part of T-003. Activities module has 1 repository (Activity) currently extending BaseRepository with pg.Pool. Schema model: Activity.

## User story
As a backend developer, I want the Activities repository (Activity) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [ ] `PrismaActivityRepository` uses injected `PrismaService` + `this.prisma.activity` instead of `BaseRepository`/`pg.Pool`
- [ ] Unit tests exist for the repository (mocked PrismaService)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- Follow PrismaChildRepository pattern (T-002): inject PrismaService, mapToDomain with null→undefined
- `payload` field is Json type — handle accordingly in mapToDomain
- PrismaService already provided in ActivitiesModule — verify injection

## Implementation log
- Rewrote `prisma-activities.repository.ts` with PrismaService injected + `this.prisma.activity` (replaces BaseRepository/pg.Pool)
- Pattern: T-002/T-003-01 — mapToDomain null→undefined for optional fields (none strictly optional on Activity, but payload Json handled natively)
- create defaults `occurredAt` to `new Date()` when undefined (schema field is non-null DateTime)
- PrismaService already provided in ActivitiesModule — no module change needed
- Created spec file: prisma-activities.repository.spec.ts (6 tests) — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 1 file / 6 tests passed

## Review
(filled by tech-lead-po)

## QA report
(filled by the QA agent)

### Verdict de recette : ACCEPTÉ (GO)

Indépendance : OK — le code a été écrit par `fullstack-devops` (author_of_code), la recette est faite par `fullstack-qa`. Aucune violation de la règle d'indépendance.

### Critères d'acceptation
- [x] `PrismaActivityRepository` utilise `PrismaService` injecté + `this.prisma.activity` au lieu de `BaseRepository`/`pg.Pool` — vérifié (lignes 6-42 du repository)
- [x] Unit tests avec `PrismaService` mocké via `vi.fn()` — 6 tests dans `prisma-activities.repository.spec.ts`
- [x] `tsc --noEmit` : 0 erreur (exécuté par l'orchestrateur sur demande de permission)
- [x] Tous les tests unitaires passent : 6/6 (exécuté par l'orchestrateur sur demande de permission)

### Tests exécutés
- Automatisés : 6 passés / 0 échoués (vitest, fichier spec du module Activities)
- Statique : tsc --noEmit, 0 erreur
- Manuels : aucun (pas de base de données disponible en local, pas de déploiement)

### Points de vigilance (non bloquants)
- Aucun test de chemin d'erreur (rejet Prisma sur create) — déjà signalé par le réviseur, hors périmètre de cette tâche.
- `mapToDomain` utilise un typage `record: any` — cohérent avec le pattern T-002/T-003-01, à surveiller si le schéma Prisma évolue.
- Pas de test d'intégration contre une vraie base de données (environnement local uniquement, pas de staging).

### Non-régression
- Le module Activities est isolé ; aucun autre module n'a été modifié. Pas de risque de régression sur les autres dépôts Prisma.

### Statut du backlog
Passe de `review` à `qa` sous réserve de la validation utilisateur (étape 6 de la définition de Done).

Prochaine action : `tech-lead-po` propose go/no-go → l'utilisateur décide.
