---
id: T-003-07
title: Migrate Education module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: M
---

## Context
Part of T-003. Education module has 2 repositories (Content, ContentProgress) currently using Pool directly with raw SQL queries (not BaseRepository). Schema models: Content, ContentProgress.

## User story
As a backend developer, I want the Education repositories (Content, ContentProgress) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [ ] `PrismaContentRepository` uses injected `PrismaService` + `this.prisma.content` instead of Pool/raw SQL
- [ ] `PrismaContentProgressRepository` uses injected `PrismaService` + `this.prisma.contentProgress` instead of Pool/raw SQL
- [ ] Unit tests exist for both repositories (mocked PrismaService)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- These repositories use Pool directly (not BaseRepository) with hand-written SQL — more refactoring than BaseRepository-based modules
- `Content.filter` supports dynamic filtering (ageBand, category, lang) — translate to Prisma where clauses
- Follow PrismaChildRepository pattern (T-002): inject PrismaService, mapToDomain with null→undefined
- PrismaService may not be provided in EducationModule — add provider if missing

## Implementation log
- Rewrote `prisma-education.repository.ts` with PrismaService injected + `this.prisma.content` / `this.prisma.contentProgress` (replaces Pool/raw SQL)
- `findAll` dynamic filters (ageBand, category, lang) translated to conditional Prisma where clauses + `isActive: true` baseline
- `findByChildAndContent` uses `findFirst` on ContentProgress
- Pattern: T-002/T-003-01 — mapToDomain null→undefined for optional fields (description, rightsProof on Content; completedAt on ContentProgress)
- `create`/`update` default optional fields to null/undefined accordingly
- PrismaService already provided in EducationModule — no module change needed
- Created spec file: prisma-education.repository.spec.ts — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 1 file / 13 tests passed

## Review
(filled by tech-lead-po)

## QA report
(filled by the QA agent)

### Verdict de recette : ACCEPTÉ (GO)

Indépendance : OK — le code a été écrit par `fullstack-devops` (author_of_code), la recette est faite par `fullstack-qa`. Aucune violation de la règle d'indépendance.

### Critères d'acceptation
- [x] `PrismaContentRepository` utilise `PrismaService` injecté + `this.prisma.content` au lieu de Pool/raw SQL — vérifié (lignes 6-61 du repository)
- [x] `PrismaContentProgressRepository` utilise `PrismaService` injecté + `this.prisma.contentProgress` au lieu de Pool/raw SQL — vérifié (lignes 63-111 du repository)
- [x] Unit tests pour les deux dépôts avec `PrismaService` mocké via `vi.fn()` — 13 tests dans `prisma-education.repository.spec.ts`
- [x] `tsc --noEmit` : 0 erreur (exécuté par l'orchestrateur sur demande de permission)
- [x] Tous les tests unitaires passent : 13/13 (exécuté par l'orchestrateur sur demande de permission)

### Tests exécutés
- Automatisés : 13 passés / 0 échoués (vitest, fichier spec du module Education)
- Statique : tsc --noEmit, 0 erreur
- Manuels : aucun (pas de base de données disponible en local, pas de déploiement)

### Points de vigilance (non bloquants)
- Aucun test de chemin d'erreur (rejet Prisma sur create/update/delete) — déjà signalé par le réviseur, hors périmètre de cette tâche.
- `mapToDomain` utilise un typage `record: any` — cohérent avec le pattern T-002/T-003-01, à surveiller si le schéma Prisma évolue.
- Pas de test d'intégration contre une vraie base de données (environnement local uniquement, pas de staging).

### Non-régression
- Le module Education est isolé ; aucun autre module n'a été modifié. Pas de risque de régression sur les autres dépôts Prisma.

### Statut du backlog
Passe de `review` à `qa` sous réserve de la validation utilisateur (étape 6 de la définition de Done).

Prochaine action : `tech-lead-po` propose go/no-go → l'utilisateur décide.
