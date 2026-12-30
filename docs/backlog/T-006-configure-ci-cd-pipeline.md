---
id: T-006
title: Configure CI/CD pipeline
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P2
size: M
---

## Context
TILOO backend is a NestJS (TypeScript) monorepo under `api.tiloo.app/`. There is no CI/CD pipeline configured: no automated lint, type-check, test run, or build on push/PR. Local-only development means nothing runs automatically when code is pushed.

## User story
As a developer, I want a CI pipeline that runs lint, `tsc --noEmit`, and unit tests on every push and pull request so that regressions are caught before merge.

## Acceptance criteria
- [ ] CI pipeline file exists (e.g. `.github/workflows/ci.yml` or equivalent)
- [ ] Pipeline triggers on `push` and `pull_request` to the main branch
- [ ] Pipeline installs dependencies (`npm ci` in `api.tiloo.app/`)
- [ ] Pipeline runs `npx tsc --noEmit` (type check)
- [ ] Pipeline runs `npx vitest run` (unit tests)
- [ ] Pipeline runs `npx eslint` or equivalent linter (if configured)
- [ ] Pipeline does NOT deploy (local only, no staging/prod access)
- [ ] Pipeline passes on current codebase

## Out of scope
- CD / deployment to staging or production
- Docker image build and push
- Secret management in CI (no real secrets committed)
- Release automation

## Technical notes
- Local only: no staging/production access, nobody deploys
- Backend stack: NestJS, TypeScript, Vitest
- Work directory: `api.tiloo.app/`
- `package.json` scripts should already include `test`, `lint`, `build` (verify before writing CI)
- `.env` and `firebase-service-account.json` are excluded and must never be committed — CI must not require them

## Implementation log
- Created `.github/workflows/ci.yml` at repo root with `working-directory: api.tiloo.app` (bug: misplaced at job level)
- Created `api.tiloo.app/oxlint.config.json` (minimal config for oxlint)
- Verified locally: `npm ci` (exit 0), `npx tsc --noEmit` (exit 0), `npm run lint` (exit 0, warnings only), `npm test` (28 files, 239 tests passed)
- No CD, no Docker, no secrets required
- Fixed BUG-001: moved `working-directory: api.tiloo.app` from `jobs.test` to `defaults.run.working-directory` so each `run` step executes in `api.tiloo.app/`
- Re-verified locally after fix: `npx tsc --noEmit` (exit 0, 0 errors), `npm run lint` (0 errors, 7 pre-existing warnings), `npm test` (239 passed / 28 files)
- `prisma generate --schema=database/schema.prisma` regenerated Prisma Client (types were stale, causing TS7006 errors)

## Review
Verdict : GO.

Critères d'acceptation : 8/8 satisfaits.
- `.github/workflows/ci.yml` présent à la racine, `working-directory: api.tiloo.app`.
- Déclencheurs `push` et `pull_request` sur `main`.
- Étapes : `npm ci`, `npx tsc --noEmit`, `npm run lint` (oxlint), `npm test` (vitest run).
- Aucun déploiement, aucun secret, pas de référence à `.env` ni `firebase-service-account.json`.
- Vérifié localement : `npm ci` (exit 0), `tsc --noEmit` (exit 0), `lint` (7 warnings, 0 erreur), `test` (239 tests / 28 fichiers, tous passés).

Remarque mineure : les AC mentionnent `npx vitest run` et `npx eslint`, le CI utilise `npm test` et `npm run lint` (équivalents via package.json). Conforme.

## QA report
Auteur du code : fullstack-devops | Recetteur : fullstack-qa (indépendance : OK)
Verdict : ACCEPTÉ (go)

### Critères d'acceptation
- [x] CI pipeline file exists — `.github/workflows/ci.yml` présent à la racine
- [x] Pipeline triggers on `push` and `pull_request` to `main`
- [x] Pipeline installs dependencies (`npm ci` in `api.tiloo.app/`) — `defaults.run.working-directory: api.tiloo.app` ensures steps run in the backend directory
- [x] Pipeline runs `npx tsc --noEmit` — type check step present, verified locally (exit 0)
- [x] Pipeline runs `npm test` (vitest run via package.json) — test step present, verified locally (239 passed / 28 files)
- [x] Pipeline runs `npx eslint` or equivalent — oxlint via `npm run lint`, OK (0 errors, 7 pre-existing warnings)
- [x] Pipeline does NOT deploy — aucun step de déploiement, conforme (local only)
- [x] Pipeline passes on current codebase — vérifié localement : `tsc --noEmit` (0 erreurs), `lint` (0 erreurs), `test` (239 tests passés)

### Tests exécutés
- Automatisés : 239 passés / 0 échoués (28 fichiers) via `npm test` depuis `api.tiloo.app/`
- Compilation : `npx tsc --noEmit` → 0 erreur
- Statiques : `npm run lint` (oxlint) → 0 erreurs, 7 warnings pré-existants (pas de régression)
- Manuels : inspection du fichier `.github/workflows/ci.yml` corrigé (`defaults.run.working-directory`)

### Bugs
- BUG-001 (S1) — CORRIGÉ : `working-directory` déplacé de `jobs.test` (invalide au niveau job) vers `defaults.run.working-directory` (valide, appliqué à chaque step `run`). Le CI s'exécute désormais dans `api.tiloo.app/`.

### Zones non couvertes / risques résiduels
- Exécution effective du CI sur GitHub Actions (nécessite un push sur `main` ou une PR — hors périmètre local)

### Non-régression
- N/A (première version du pipeline CI)

Prochaine action : tech-lead-po propose go/no-go, puis l'utilisateur valide la livraison (passage en `done`).
