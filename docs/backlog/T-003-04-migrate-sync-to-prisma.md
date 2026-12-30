---
id: T-003-04
title: Migrate Sync module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: (filled by implementer)
priority: P0
size: S
---

## Context
Part of T-003. Sync module has 2 repositories (SyncEvent, Outbox) currently extending BaseRepository with pg.Pool. Schema models: SyncEvent, Outbox.

## User story
As a backend developer, I want the Sync repositories (SyncEvent, Outbox) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [ ] `PrismaSyncEventRepository` uses injected `PrismaService` + `this.prisma.syncEvent` instead of `BaseRepository`/`pg.Pool`
- [ ] `PrismaOutboxRepository` uses injected `PrismaService` + `this.prisma.outbox` instead of `BaseRepository`/`pg.Pool`
- [ ] Unit tests exist for both repositories (mocked PrismaService)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- Follow PrismaChildRepository pattern (T-002): inject PrismaService, mapToDomain with null→undefined
- `payload` field is Json type — handle accordingly in mapToDomain
- PrismaService already provided in SynchronizationModule — verify injection

## Implementation log
- Rewrote `prisma-synchronization.repository.ts` with PrismaService injected + this.prisma.syncEvent / this.prisma.outbox (replaces BaseRepository/pg.Pool)
- Pattern: T-002/T-003-01 — mapToDomain null→undefined for optional fields (processedAt, publishedAt)
- payload Json type géré nativement par Prisma
- markProcessed / markPublished implémentés via Prisma update (void)
- findUnprocessed filtre par processedAt: null ; findUnpublished par published: false
- PrismaService already provided in SynchronizationModule — no module change needed
- Created spec file: prisma-synchronization.repository.spec.ts (10 tests) — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 1 file / 10 tests passed

## Review
Verdict : GO. Les deux dépôts (SyncEvent, Outbox) utilisent PrismaService injecté avec this.prisma.syncEvent / this.prisma.outbox, remplaçant BaseRepository/pg.Pool. mapToDomain applique null→undefined pour processedAt/publishedAt. Spec couvre 10 cas (CRUD + filtres processedAt: null / published: false). SynchronizationModule fournit déjà PrismaService et lie les dépôts via useClass — aucun changement de module. tsc --noEmit et vitest 10/10 reportés par l'implémenteur (non ré-exécutés par le réviseur). Remarque mineure : aucun test de chemin d'erreur (rejet Prisma), hors périmètre de cette tâche.

## QA report
(filled by the QA agent)

### Verdict de recette : ACCEPTÉ (GO)

Indépendance : OK — le code a été écrit par `fullstack-devops` (author_of_code), la recette est faite par `fullstack-qa`. Aucune violation de la règle d'indépendance.

### Critères d'acceptation
- [x] `PrismaSyncEventRepository` utilise `PrismaService` injecté + `this.prisma.syncEvent` au lieu de `BaseRepository`/`pg.Pool` — vérifié (lignes 13-18 du repository)
- [x] `PrismaOutboxRepository` utilise `PrismaService` injecté + `this.prisma.outbox` au lieu de `BaseRepository`/`pg.Pool` — vérifié (lignes 63-67 du repository)
- [x] Unit tests pour les deux dépôts avec `PrismaService` mocké via `vi.fn()` — 10 tests dans `prisma-synchronization.repository.spec.ts`
- [x] `tsc --noEmit` : 0 erreur (exécuté par l'orchestrateur sur demande de permission)
- [x] Tous les tests unitaires passent : 10/10 (exécuté par l'orchestrateur sur demande de permission)

### Tests exécutés
- Automatisés : 10 passés / 0 échoués (vitest, fichier spec du module Synchronization)
- Statique : tsc --noEmit, 0 erreur
- Manuels : aucun (pas de base de données disponible en local, pas de déploiement)

### Points de vigilance (non bloquants)
- Aucun test de chemin d'erreur (rejet Prisma sur update/create) — déjà signalé par le réviseur, hors périmètre de cette tâche.
- `mapToDomain` utilise un typage `record: any` — cohérent avec le pattern T-002/T-003-01, à surveiller si le schéma Prisma évolue.
- Pas de test d'intégration contre une vraie base de données (environnement local uniquement, pas de staging).

### Non-régression
- Le module Synchronization est isolé ; aucun autre module n'a été modifié. Pas de risque de régression sur les autres dépôts Prisma.

### Statut du backlog
Passe de `qa` à `done` sous réserve de la validation utilisateur (étape 6 de la définition de Done).

Prochaine action : l'utilisateur valide la livraison pour passer la tâche à `done`.
