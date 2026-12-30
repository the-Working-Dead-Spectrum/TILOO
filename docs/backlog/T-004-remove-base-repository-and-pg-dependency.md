---
id: T-004
title: Remove base.repository.ts and pg dependency
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P1
size: S
---

## Context
All modules (T-001 to T-003) have been migrated to PrismaClient via `PrismaService` + `$queryRaw`. The legacy `BaseRepository`/`pg.Pool` pattern in `src/shared/infrastructure/database/base.repository.ts` is no longer used by any repository. Keeping dead code and an unused dependency increases attack surface and maintenance burden.

## User story
As a backend developer, I want to remove the unused `BaseRepository` class and `pg` dependency so that the codebase only contains the active data access layer (Prisma) and no dead code remains.

## Acceptance criteria
- [ ] No file in `src/` imports `BaseRepository` or `pg.Pool`
- [ ] `src/shared/infrastructure/database/base.repository.ts` is deleted
- [ ] `pg` dependency is removed from `package.json` / `package-lock.json`
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] All existing unit tests still pass

## Out of scope
- Migrating any remaining repository (all are already on Prisma)
- Changing database schema
- Modifying `PrismaService` or `sql.ts` helper

## Technical notes
- `base.repository.ts` is at `src/shared/infrastructure/database/base.repository.ts`
- Grep confirms no `src/` file imports `BaseRepository` or `pg` (verified before task creation)
- `pg` is a direct dependency in `api.tiloo.app/package.json`
- Deleting `base.repository.ts` is safe since nothing references it

## Implementation log
- Supprimé `src/shared/infrastructure/database/base.repository.ts` (classe BaseRepository utilisant pg.Pool).
- Retiré `pg` (^8.23.1) et `@types/pg` (^8.23.1) de package.json.
- Synchronisé package-lock.json via `npm install` (15 paquets retirés).
- `npx tsc --noEmit` : 0 erreur.
- `npx vitest run` : 239 tests passés sur 28 fichiers.
- Vérifié qu'aucun fichier dans src/ n'importe plus BaseRepository ni pg.

## Review
Review by tech-lead-po: GO.
- Grep sur `src/` : aucune importation de `BaseRepository`, `pg.Pool` ou `pg` (0 match).
- `src/shared/infrastructure/database/base.repository.ts` : bien supprimé (glob = 0 fichier).
- `package.json` : `pg` et `@types/pg` absents des dépendances.
- `package-lock.json` : `pg` et `@types/pg` absents.
- `npx tsc --noEmit` : 0 erreur (reporté par l'implémenteur).
- `npx vitest run` : 239 tests / 28 fichiers, tous passés (reporté par l'implémenteur).
- Tous les critères d'acceptation sont satisfaits.

Statut passé à `qa` pour recette par fullstack-qa.

## QA report

### Avis de recette — T-004
Auteur du code : fullstack-devops  |  Recetteur : fullstack-qa  (indépendance : OK)
Verdict : ACCEPTÉ

### Critères d'acceptation
- [x] Aucun fichier dans `src/` n'importe `BaseRepository` ou `pg.Pool` — Grep sur `src/` : 0 match (vérifié indépendamment).
- [x] `src/shared/infrastructure/database/base.repository.ts` est supprimé — Glob : 0 fichier trouvé.
- [x] Dépendance `pg` retirée de `package.json` — Grep : 0 match.
- [x] Dépendance `pg` retirée de `package-lock.json` — Grep : 0 match.
- [x] `npx tsc --noEmit` passe avec zéro erreur — Exécuté par le recetteur, sortie vide, code 0.
- [x] Tous les tests unitaires passent — Exécuté par le recetteur : 239 tests / 28 fichiers, tous passés.

### Tests exécutés
- Automatisés : `npx vitest run` → 239 passés / 0 échoués (28 fichiers).
- Compilation : `npx tsc --noEmit` → 0 erreur.
- Statiques : grep d'import `BaseRepository`/`pg.Pool` dans `src/` → 0 match.

### Bugs
Aucun.

### Zones non couvertes / risques résiduels
Aucun. La tâche est limitée à la suppression de code mort et d'une dépendance inutilisée.

### Non-régression
Zones vérifiées : tout `src/` (pas d'import résiduel), compilation globale, suite de tests complète (239 tests).

Prochaine action : `tech-lead-po` propose go/no-go, puis l'utilisateur valide la livraison.
