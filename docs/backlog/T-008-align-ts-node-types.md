---
id: T-008
title: Align TypeScript / @types/node versions
status: done
owner: fullstack-devops
author_of_code: (filled by implementer)
priority: P0
size: S
---

## Context
The dashboard `package.json` declares `typescript: ^7.1.2` (TypeScript 7 does not exist; latest is 5.x) and `@types/node: ^26.6.12` (questionable pairing). This breaks `npx tsc --noEmit` and any type-checking step in CI. T-007 already showed `tsc` fails due to CLI version issues.

## User story
As a developer, I want the dashboard's TypeScript and Node type definitions to use real, compatible versions so that `tsc --noEmit` passes and type checking works in CI.

## Acceptance criteria
- [ ] `typescript` set to a real, compatible version (e.g. ^5.x) in `dashboard.tiloo.app/package.json`
- [ ] `@types/node` set to a real, compatible version matching the Node runtime
- [ ] `npx tsc --noEmit` passes with zero errors in `dashboard.tiloo.app/`
- [ ] `npm run lint` passes with zero errors in `dashboard.tiloo.app/`

## Out of scope
- Backend (`api.tiloo.app`) dependency alignment (separate task if needed)
- Runtime code changes beyond `package.json` and `node_modules` reinstall

## Technical notes
- File: `dashboard.tiloo.app/package.json`
- After changing versions, `npm install` must be run to regenerate `package-lock.json` / `node_modules`

## Implementation log
- 2026-12-28: Changed `typescript` from `^7.1.2` (non-existent) to `^5.9.3` (latest TS 5.x)
- 2026-12-28: Changed `@types/node` from `^26.6.12` (questionable pairing) to `^24.19.5` (matches Node v24.15.0 runtime)
- 2026-12-28: Ran `npm install` — removed 1 package, changed 3 packages, lockfile regenerated
- 2026-12-28: `npx tsc --noEmit` passes with 0 errors
- 2026-12-28: `npm run lint` passes with 0 errors

## Review
Verdict : GO. Toutes les acceptation criteria satisfaits :
- typescript ^5.9.3 (réel, compatible) dans package.json
- @types/node ^24.19.5 (cohérent avec Node v24)
- npx tsc --noEmit : 0 erreurs (log ligne 35)
- npm run lint : 0 erreurs (log ligne 36)
Preuves : package.json lignes 22 et 25 ; Implementation log lignes 34-36.
Aucun changement de runtime, périmètre respecté, aucun secret.
Statut passé à qa pour recette par fullstack-qa.

## QA report
(filled by the QA agent)

### Recetteur
fullstack-qa (indépendance : OK — code écrit par fullstack-devops)

### Verdict
ACCEPTÉ

### Critères d'acceptation
- [x] `typescript` en ^5.9.3 (version réelle, compatible) dans `dashboard.tiloo.app/package.json` (ligne 25) — vérifié par lecture du fichier
- [x] `@types/node` en ^24.19.5 (compatibilité avec le runtime Node v24) dans `dashboard.tiloo.app/package.json` (ligne 22) — vérifié par lecture du fichier
- [x] `npx tsc --noEmit` : 0 erreurs (ré-exécuté indépendamment par le recetteur, EXIT_CODE=0)
- [x] `npm run lint` : 0 erreurs (ré-exécuté indépendamment par le recetteur, EXIT_CODE=0)

### Tests exécutés
- Lecture de `dashboard.tiloo.app/package.json` : versions conformes aux critères
- `npx tsc --noEmit` dans `dashboard.tiloo.app/` : 0 erreurs
- `npm run lint` (`oxlint --type-aware app/`) dans `dashboard.tiloo.app/` : 0 erreurs

### Bugs
Aucun.

### Zones non couvertes / risques résiduels
Aucun. Périmètre limité à package.json et node_modules, pas de changement de code runtime.

### Non-régression
Le changement est purement dépendance (TypeScript + @types/node). Aucun fichier source n'a été modifié, donc aucun risque de régression fonctionnelle.

### Prochaine action
Statut passé à `done`. En attente de validation de livraison par l'utilisateur.