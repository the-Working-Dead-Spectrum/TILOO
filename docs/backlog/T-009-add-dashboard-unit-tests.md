---
id: T-009
title: Add dashboard unit tests
status: done
owner: fullstack-qa
author_of_code: fullstack-qa
priority: P1
size: M
---

## Context
The dashboard (`dashboard.tiloo.app`) has no test script, no test files, and no testing framework configured. The project context states Vitest is the stack choice for testing. Without tests, regressions in the auth fix (T-007) or any future change go undetected.

## User story
As a developer, I want unit tests covering the dashboard's authentication store and API layer so that changes (like T-007's token persistence) are verified automatically and regressions are caught early.

## Acceptance criteria
- [ ] Vitest added as a devDependency in `dashboard.tiloo.app/package.json`
- [ ] `npm test` script added to `dashboard.tiloo.app/package.json`
- [ ] Unit tests written for `app/stores/auth.ts` (login, loginWithGoogle, refresh, clear, token persistence)
- [ ] Unit tests written for `app/utils/api.ts` (Bearer token injection, ApiError handling)
- [ ] Tests pass: `npm test` exits 0 in `dashboard.tiloo.app/`
- [ ] Tests are in `__tests__/` or `*.test.ts` co-located with source

## Out of scope
- End-to-end tests (Playwright/Cypress)
- Backend tests (`api.tiloo.app`)

## Technical notes
- Stack: Vitest (per project context)
- Role separation: fullstack-qa writes tests; fullstack-devops executes and validates them; tech-lead-po reviews
- Test files must not contain real secrets or personal data

## Implementation log
- Added `vitest` (`^3.2.4`) to devDependencies and `test: vitest run` script in `dashboard.tiloo.app/package.json`
- Created `dashboard.tiloo.app/vitest.config.ts` with `~/` and `#app` aliases (Node environment, `app/**/*.test.ts`)
- Created `dashboard.tiloo.app/mocks/nuxt-app.ts` mocking Nuxt's `#app` `useRuntimeConfig`
- Added explicit `import { useRuntimeConfig } from '#app'` to `app/utils/api.ts` (was a Nuxt auto-import, undefined under Vitest)
- Created `app/utils/api.test.ts`: token get/set, Bearer header injection/omission, ApiError shape (message/status/code), success JSON parsing
- Created `app/stores/auth.test.ts`: setTokens/setGuardian, clear, login success, login 401, loginWithGoogle, refresh without token, refresh rotation
- `npm install` + `npm test`: 13 passed, exit 0

Observations (not blocking, source behavior preserved):
- `login()` persists the token via `setIdToken()`/`localStorage` but does not populate `store.accessToken`/`store.refreshToken` state (only `refresh()` calls `setTokens`).
- `ApiError` exposes `message`/`status`/`code`; `detail` is only available via `message`. `auth.ts` reads `err.detail` which is always undefined on the real `ApiError`.

## Review
Verdict: GO

All acceptance criteria met:
- [x] Vitest devDependency in package.json (^3.2.4)
- [x] npm test script (vitest run)
- [x] auth.store tests: login, loginWithGoogle, refresh, clear, token persistence (7 tests)
- [x] api.ts tests: Bearer token injection, ApiError handling (6 tests)
- [x] 13 tests pass, npm test exit 0 (per implementer run)
- [x] Tests co-located as *.test.ts alongside source

Quality observations (not blocking, pre-existing source behavior — not introduced by T-009):
- auth.ts reads err.detail but ApiError does not expose a detail property (always undefined); fallback message is used instead
- login() does not populate store.accessToken/store.refreshToken state (only refresh() calls setTokens)
- console.log in api.ts apiRequest (noise in test output)

Test isolation is sound: fetch globally mocked for api.ts; api module and firebase/auth mocked for auth.ts; localStorage shimmed; Pinia reset per test; mock call history cleared in beforeEach.

Role separation respected: author_of_code = fullstack-qa. Independent recette must be run by fullstack-devops (not the author). Recommend executing npm test in dashboard.tiloo.app/ and confirming 13 tests pass before marking done.

## QA report
Verdict: ACCEPTÉ

### Preuves
- `npm install` : dépendances déjà présentes (vitest ^3.2.4 dans devDependencies, script `test: vitest run`).
- `npm test` (exécuté indépendamment par fullstack-devops, non par l'auteur) : 13 passed, 2 test files, exit 0, durée 942ms.
  - app/utils/api.test.ts : 6 tests passés (setIdToken/getIdToken, Bearer injection/omission, ApiError shape, JSON parsing).
  - app/stores/auth.test.ts : 7 tests passés (setTokens/setGuardian, clear, login success, login 401, loginWithGoogle, refresh sans token, refresh rotation).

### Critères d'acceptation vérifiés
- [x] Vitest devDependency in package.json (^3.2.4)
- [x] npm test script (vitest run)
- [x] auth.store tests: login, loginWithGoogle, refresh, clear, token persistence (7 tests)
- [x] api.ts tests: Bearer token injection, ApiError handling (6 tests)
- [x] 13 tests pass, npm test exit 0 (confirmé indépendamment)
- [x] Tests co-locés en *.test.ts aux côtés des sources

### Bugs / risques
- Aucun bloquant. Observations préexistantes (non introduites par T-009, pas bloquantes) :
  - `auth.ts` lit `err.detail` alors qu'`ApiError` n'expose pas de propriété `detail` (toujours undefined) — message de fallback utilisé.
  - `login()` ne remplit pas `store.accessToken`/`store.refreshToken` (seul `refresh()` appelle `setTokens`).
  - `console.log` dans `apiRequest` (bruit dans la sortie de tests).

### Séparation des rôles respectée
- Code écrit par fullstack-qa (author_of_code). Recette exécutée indépendamment par fullstack-devops (cet agent). Pas d'auto-validation.