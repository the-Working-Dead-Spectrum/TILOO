---
id: T-003-01
title: Migrate Applications module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: (filled by implementer)
priority: P0
size: S
---

## Context
Part of T-003. Applications module has 2 repositories (AppRule, InstalledApp) currently extending BaseRepository with pg.Pool. Schema models: AppRule, InstalledApp.

## User story
As a backend developer, I want the Applications repositories (AppRule, InstalledApp) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [x] `PrismaAppRuleRepository` uses injected `PrismaService` + `this.prisma.appRule` instead of `BaseRepository`/`pg.Pool`
- [x] `PrismaInstalledAppRepository` uses injected `PrismaService` + `this.prisma.installedApp` instead of `BaseRepository`/`pg.Pool`
- [x] Unit tests exist for both repositories (mocked PrismaService)
- [x] `tsc --noEmit` passes with zero errors
- [x] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- Follow PrismaChildRepository pattern (T-002): inject PrismaService, mapToDomain with null→undefined
- PrismaService already provided in ApplicationsModule — verify injection

## Implementation log
- Rewrote `prisma-application.repository.ts` with PrismaService injected + this.prisma.appRule / this.prisma.installedApp (replaces BaseRepository/pg.Pool)
- Pattern: T-002 (PrismaChildRepository) — mapToDomain null→undefined for optional fields
- findByDevice on AppRule: filters by childId (schema has no deviceId on AppRule)
- upsert on InstalledApp: findFirst + create/update (no unique constraint on deviceId+packageName in schema)
- PrismaService already provided in ApplicationsModule — no module change needed
- Created spec file: prisma-application.repository.spec.ts (10 tests) — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 1 file / 10 tests passed
- Fixed: spec used expect.any(Date) for dynamic new Date() fields in create/upsert

## Review
Verdict : APPROUVÉ — passage en qa.
- 2 repositories réécrits avec PrismaService injecté, cohérents avec le pattern T-002.
- mapToDomain null→undefined vérifié (packageName, dailyLimit optionnels).
- findByDevice sur AppRule filtre par childId (schéma sans deviceId) — commentaire expliqué en anglais.
- upsert sur InstalledApp via findFirst + create/update (pas de contrainte unique sur deviceId+packageName).
- PrismaService déjà fourni dans ApplicationsModule — aucun changement de module.
- tsc --noEmit : 0 erreur. vitest : 10/10 tests passés.
- Remarque mineure corrigée : commentaire en français → anglais (ligne 24, prisma-application.repository.ts).

## QA report
Verdict : ACCEPTÉ (go). Indépendance respectée : code écrit par fullstack-devops, recette par fullstack-qa.

### Critères d'acceptation
- [x] PrismaAppRuleRepository injecte PrismaService et utilise this.prisma.appRule (plus BaseRepository/pg.Pool)
- [x] PrismaInstalledAppRepository injecte PrismaService et utilise this.prisma.installedApp
- [x] Unit tests for both repositories with mocked PrismaService (10 tests)
- [x] tsc --noEmit: 0 errors
- [x] All unit tests pass

### Vérifications effectuées
- npx tsc -p tsconfig.json --noEmit → 0 erreur
- npx vitest run --config vitest.config.ts src/modules/applications/infrastructure/prisma-application.repository.spec.ts → 10/10 passés
- Lecture du code : injection de PrismaService, mapToDomain null→undefined, PrismaService déjà fourni dans ApplicationsModule (aucun changement de module nécessaire)

### Points de vigilance
- findByDevice sur AppRule filtre par childId (le schéma n'a pas de deviceId) : le nom de la méthode est sémantiquement trompeur pour un appelant qui passerait un vrai deviceId. Documenté par un commentaire.
- upsert sur InstalledApp via findFirst + create/update : pas de contrainte unique sur (deviceId, packageName) → risque de doublon en cas de concurrence (race condition), non atomique.
- mapToDomain(record: any) typé en any : perte de type-sécurité sur l'enregistrement Prisma, contenue dans le repository.

### Risque résiduel (non bloquant)
- Race condition sur l'upsert InstalledApp sous concurrence forte. À réévaluer si un besoin d'atomicité émerge ; pas de blocage de livraison.

### Tests exécutés
- Automatisés : 10 passés / 0 échoués
- Manuels : lecture de code (pas de base de données disponible en local)

### Non-régression
- Zones vérifiées : module Applications uniquement (AppRule, InstalledApp). Aucun autre module touché.

Statut backlog : qa (prêt pour go/no-go tech-lead-po puis validation utilisateur).
