---
id: T-010
title: Add dashboard CI
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P1
size: M
---

## Context
The CI workflow (`.github/workflows/ci.yml`) only runs in `api.tiloo.app/` (`defaults.run.working-directory`). The dashboard (`dashboard.tiloo.app/`) is never built, linted, or type-checked in CI, so regressions there go undetected.

## User story
As a maintainer, I want CI to install, lint, type-check, and test the dashboard on every push/PR so that dashboard changes are validated before merging.

## Acceptance criteria
- [ ] CI workflow includes a job (or matrix step) for `dashboard.tiloo.app/`
- [ ] Dashboard job installs dependencies (`npm ci`)
- [ ] Dashboard job runs `npm run lint` (zero errors)
- [ ] Dashboard job runs type check (`npx tsc --noEmit`, zero errors)
- [ ] Dashboard job runs `npm test` (zero failures) — depends on T-009
- [ ] CI passes on `main` and on PR branches

## Out of scope
- Deployment (local only, per project constraints)
- Backend CI changes (already covered by existing job)

## Technical notes
- File: `.github/workflows/ci.yml`
- Working directory for dashboard steps: `dashboard.tiloo.app/`
- Node version: 20 (consistent with existing CI)
- Infra preparation only: agent prepares workflow file, never executes CI

## Implementation log
- Added `dashboard` job to `.github/workflows/ci.yml` alongside the existing `test` job (unchanged).
- Dashboard job: runs on `ubuntu-latest`, job-level `defaults.run.working-directory: dashboard.tiloo.app`.
- Steps: checkout → setup Node.js 20 (npm cache) → `npm ci` → `npx tsc --noEmit` → `npm run lint` (oxlint) → `npm test` (vitest run).
- Triggered on push to `main` and PRs to `main`, same as the backend job.
- No secrets, no deployment, infra preparation only (CI not executed).

## Review
Verdict : GO

All acceptance criteria verified against `.github/workflows/ci.yml` and `dashboard.tiloo.app/package.json`:
- `dashboard` job added alongside existing `test` job (unchanged) — OK
- `npm ci` present — OK
- `npx tsc --noEmit` present — OK
- `npm run lint` (oxlint) present; `lint` script exists in package.json — OK
- `npm test` (vitest run) present; `test` script exists in package.json — OK
- Triggers on push main and pull_request main — OK
- Job-level `defaults.run.working-directory: dashboard.tiloo.app` correctly overrides global `api.tiloo.app` — OK
- No secrets, no deployment, infra preparation only — OK

Non-verifiable locally: "CI passes on main and PR" (requires GitHub Actions run). Structurally correct.

Filled by tech-lead-po.

## QA report
Verdict : ACCEPTÉ

### Critères d'acceptation
- [x] CI workflow includes a job (or matrix step) for `dashboard.tiloo.app/` — preuve : job `dashboard` ajouté dans `.github/workflows/ci.yml` (lignes 39-65)
- [x] Dashboard job installs dependencies (`npm ci`) — preuve : step "Install dependencies" ligne 56
- [x] Dashboard job runs `npm run lint` (zero errors) — preuve : step "Lint" ligne 62 ; script `lint` présent dans `package.json` ; vérifié localement : 0 erreur
- [x] Dashboard job runs type check (`npx tsc --noEmit`, zero errors) — preuve : step "Type check" ligne 59 ; vérifié localement : 0 erreur
- [x] Dashboard job runs `npm test` (zero failures) — preuve : step "Run unit tests" ligne 65 ; script `test` présent dans `package.json` ; vérifié localement : 13 tests passés, 0 échec (2 fichiers : `app/utils/api.test.ts`, `app/stores/auth.test.ts`)
- [ ] CI passes on `main` and on PR branches — non vérifiable localement (nécessite GitHub Actions). Structure correcte : triggers sur `push` branches `[main]` et `pull_request` branches `[main]` (lignes 3-7). Job-level `defaults.run.working-directory: dashboard.tiloo.app` (lignes 41-43) écrase correctement le défaut global `api.tiloo.app`.

### Tests exécutés
- Automatisés : `npx tsc --noEmit` (passé), `npm run lint` (passé), `npm test` (13 passés / 0 échoué)
- Manuels : inspection du fichier `.github/workflows/ci.yml` et de `dashboard.tiloo.app/package.json`

### Bugs
Aucun.

### Zones non couvertes / risques résiduels
- L'exécution réelle du CI sur GitHub Actions n'a pas pu être faite (environnement local uniquement). Le verdict repose sur la structure du workflow et la vérification locale des scripts.
- `npm ci` a échoué localement sur Windows à cause d'un conflit de répertoire `node_modules` préexistant (ENOTEMPTY), mais `npm install` a fonctionné. Sur CI (checkout frais), `npm ci` s'exécutera sans ce problème.

### Non-régression
- Le job `test` existant (backend) n'est pas modifié — vérifié.
- Aucun secret, aucun déploiement, infra preparation uniquement.

Prochaine action : passer le statut à `done` (validation utilisateur en attente).