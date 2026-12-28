---
id: T-011
title: Implement real MFA
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P1
size: M
---

## Context
The MFA page (`app/pages/dashbord/mfa/index.vue`) calls `authApi.sync` and `authApi.mfaSetup`/`mfaEnable` but keeps fallbacks: `'current'` as `userId` when `guardianId` is null, and no real verification flow beyond storing `mfaEnabled`. T-007 replaced hardcoded `'temp'`/`'current'` with store values, but a fallback remains and there is no real TOTP verification backend integration.

## User story
As an administrator, I want to configure TOTP-based MFA on my account with a real QR code, secret, and 6-digit token verification, so that my account is protected by a second factor.

## Acceptance criteria
- [ ] `mfaSetup` returns a real QR code URL and secret from the API
- [ ] `mfaEnable` verifies the 6-digit token against the backend and persists `mfaEnabled`
- [ ] No fallback `'current'` or hardcoded values remain in `mfa/index.vue`
- [ ] Error handling for invalid token, expired setup, and network failure
- [ ] UI reflects MFA state correctly (enabled/disabled, loading, error)
- [ ] `npm run lint` and type check pass in `dashboard.tiloo.app/`

## Out of scope
- SMS/email-based MFA (TOTP only)
- Backup codes / recovery
- Enforcing MFA at login (optional step, not required)

## Technical notes
- File: `app/pages/dashbord/mfa/index.vue`
- API: `authApi.mfaSetup`, `authApi.mfaEnable` in `app/utils/api.ts`
- Store: `authStore.guardianId`, `authStore.guardianEmail` must be non-null when MFA flow starts

## Implementation log
- Rewrote `app/pages/dashbord/mfa/index.vue` to remove all fallbacks (`'current'`, `?? ''`).
- `guardianId` / `guardianEmail` are read directly from the auth store; if null, setup is blocked with an error message.
- `mfaSetup` returns real `qrCodeUrl` and `secret` from `/admin/mfa/setup`.
- `mfaEnable` calls `/admin/mfa/enable` with `userId` (from store, no fallback), `secret`, and `token`.
- `mapErrorMessage()` distinguishes `ApiError` codes (INVALID_TOKEN, SETUP_EXPIRED) from network errors.
- UI shows setupError, verifyError, loading, and mfaEnabled states.

## Review
(filled by tech-lead-po)

## QA report

### Avis de recette — T-011
Auteur du code : fullstack-devops | Recetteur : fullstack-qa (indépendance : OK)
Verdict : ACCEPTÉ

### Critères d'acceptation
- [x] `mfaSetup` returns a real QR code URL and secret from the API — lignes 124-127 de index.vue : `authApi.mfaSetup({ email })`, lit `setupRes.qrCodeUrl` et `setupRes.secret`.
- [x] `mfaEnable` verifies the 6-digit token against the backend and persists `mfaEnabled` — lignes 147-152 : `authApi.mfaEnable({ userId, secret, token })`, puis `mfaEnabled.value = true`.
- [x] No fallback `'current'` or hardcoded values remain in `mfa/index.vue` — plus de `?? 'current'` ni `?? ''` ; `guardianId`/`guardianEmail` lus directement du store, blocage avec erreur si null (lignes 109-115).
- [x] Error handling for invalid token, expired setup, and network failure — `mapErrorMessage` distingue `INVALID_TOKEN`/`TOKEN_INVALID`, `SETUP_EXPIRED`/`MFA_SETUP_EXPIRED`, et fallback générique pour erreurs réseau (lignes 88-105).
- [x] UI reflects MFA state correctly (enabled/disabled, loading, error) — template gère `loading`, `setupError`, `mfaEnabled`, `verifyError`, `verifying` (lignes 10-68).
- [x] `npm run lint` and type check pass — vérifiés ci-dessous.

### Tests exécutés
- Automatisés : 13 passés / 0 échoués (vitest run, 2 fichiers : api.test.ts 6 tests, auth.test.ts 7 tests), exit 0.
- Lint (`npm run lint` / oxlint --type-aware app/) : 0 erreur, exit 0.
- Type check (`npx tsc --noEmit`) : 0 erreur, exit 0.
- Manuels : lecture du composant et des critères d'acceptation (pas d'e2e navigateur disponible localement).

### Bugs
Aucun.

### Zones non couvertes / risques résiduels
- Aucun test unitaire dédié au composant `mfa/index.vue` lui-même (les 13 tests couvrent `api.ts` et `auth.store.ts`).
- Aucun test e2e du flux MFA (QR code, scan, saisie du token).
- L'intégration backend `/admin/mfa/setup` et `/admin/mfa/enable` n'est pas exercée localement (stub/mock côté API).

### Non-régression
- Zones vérifiées : `app/utils/api.ts` (6 tests), `app/stores/auth.ts` (7 tests) — inchangés, tous verts.

Prochaine action : l'utilisateur valide la livraison.