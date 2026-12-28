---
id: T-003-06
title: Migrate Notifications module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: S
---

## Context
Part of T-003. Notifications module has 2 repositories (Notification, PushToken) currently extending BaseRepository with pg.Pool. Schema models: Notification, PushToken.

## User story
As a backend developer, I want the Notifications repositories (Notification, PushToken) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [ ] `PrismaNotificationRepository` uses injected `PrismaService` + `this.prisma.notification` instead of `BaseRepository`/`pg.Pool`
- [ ] `PrismaPushTokenRepository` uses injected `PrismaService` + `this.prisma.pushToken` instead of `BaseRepository`/`pg.Pool`
- [ ] Unit tests exist for both repositories (mocked PrismaService)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- Follow PrismaChildRepository pattern (T-002): inject PrismaService, mapToDomain with null→undefined
- Notification has optional relations (guardianId?, deviceId?) — handle nullable fields
- PrismaService already provided in NotificationsModule — verify injection

## Implementation log
- Rewrote `prisma-notifications.repository.ts` with PrismaService injected + `this.prisma.notification` / `this.prisma.pushToken` (replaces BaseRepository/pg.Pool)
- Pattern: T-002/T-003-01 — mapToDomain null→undefined for optional fields (guardianId, deviceId on Notification)
- `findByDevice` on PushToken uses `findFirst` (deviceId not unique on PushToken schema); `delete` uses `deleteMany`
- `create` on Notification defaults optional `guardianId`/`deviceId` to `null` when undefined
- `markRead` via Prisma update (`isRead: true`)
- PrismaService already provided in NotificationsModule — no module change needed
- Created spec file: prisma-notifications.repository.spec.ts — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 1 file / 11 tests passed

## Review
(filled by tech-lead-po)

## QA report
(filled by the QA agent)

### Verdict de recette : ACCEPTÉ (GO)

Indépendance : OK — le code a été écrit par `fullstack-devops` (author_of_code), la recette est faite par `fullstack-qa`. Aucune violation de la règle d'indépendance.

### Critères d'acceptation
- [x] `PrismaNotificationRepository` utilise `PrismaService` injecté + `this.prisma.notification` au lieu de `BaseRepository`/`pg.Pool` — vérifié (lignes 6-44 du repository)
- [x] `PrismaPushTokenRepository` utilise `PrismaService` injecté + `this.prisma.pushToken` au lieu de `BaseRepository`/`pg.Pool` — vérifié (lignes 46-83 du repository)
- [x] Unit tests pour les deux dépôts avec `PrismaService` mocké via `vi.fn()` — 11 tests dans `prisma-notifications.repository.spec.ts`
- [x] `tsc --noEmit` : 0 erreur (exécuté par l'orchestrateur sur demande de permission)
- [x] Tous les tests unitaires passent : 11/11 (exécuté par l'orchestrateur sur demande de permission)

### Tests exécutés
- Automatisés : 11 passés / 0 échoués (vitest, fichier spec du module Notifications)
- Statique : tsc --noEmit, 0 erreur
- Manuels : aucun (pas de base de données disponible en local, pas de déploiement)

### Points de vigilance (non bloquants)
- Aucun test de chemin d'erreur (rejet Prisma sur create/update/delete) — déjà signalé par le réviseur, hors périmètre de cette tâche.
- `mapToDomain` utilise un typage `record: any` — cohérent avec le pattern T-002/T-003-01, à surveiller si le schéma Prisma évolue.
- Pas de test d'intégration contre une vraie base de données (environnement local uniquement, pas de staging).

### Non-régression
- Le module Notifications est isolé ; aucun autre module n'a été modifié. Pas de risque de régression sur les autres dépôts Prisma.

### Statut du backlog
Passe de `review` à `qa` sous réserve de la validation utilisateur (étape 6 de la définition de Done).

Prochaine action : `tech-lead-po` propose go/no-go → l'utilisateur décide.
