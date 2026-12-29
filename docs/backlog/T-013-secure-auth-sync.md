---
id: T-013
title: Secure /auth/sync endpoint (S1-01, S1-02, S1-03)
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: L
---

## Context
The `/auth/sync` endpoint (NestJS backend, `api.tiloo.app`) has three critical vulnerabilities (S1-01 to S1-03):
- S1-01: Privilege escalation — a caller can supply any email in the request body and get assigned the `super_administrator` role. The email is used without verifying the Firebase ID token.
- S1-02: MFA secret leak — the endpoint returns the full user object including `mfaSecret` for any email requested.
- S1-03: Account takeover by email — `findByFirebaseUid` may return null, and the account is re-attached by email alone without checking `emailVerified`.

Business value: `/auth/sync` is the identity bridge between Firebase Auth and TILOO's backend. If compromised, an attacker can escalate to super_admin, read MFA secrets, and hijack accounts. This is the highest-priority fix in the audit report. The audit report explicitly warns: do not remove `APP_GUARD` before `/auth/sync` is secured and ownership checks are added.

## User story
As a platform user authenticating via Firebase, I want my TILOO account to be created or updated based solely on my verified Firebase ID token, so that no one can impersonate me, escalate privileges, or read my MFA secret.

## Acceptance criteria
- [ ] Given a valid Firebase ID token in the Authorization header, When `/auth/sync` is called, Then the user identity is extracted from the token (firebaseUid, email, emailVerified), not from the request body.
- [ ] Given a request body containing a different email or firebaseUid than the token, When `/auth/sync` is called, Then the request is rejected (401/403) and no account is created or modified.
- [ ] Given an existing user, When `/auth/sync` is called, Then no `super_administrator` (or any admin) role is assigned automatically.
- [ ] Given any `/auth/sync` response, Then the response does not include `mfaSecret`, `role`, or any sensitive internal field — only a filtered public profile.
- [ ] Given an email that exists but `emailVerified` is false in the Firebase token, When account re-attachment by email is attempted, Then the operation is rejected.
- [ ] Given the Firebase token is missing or invalid, When `/auth/sync` is called, Then the request is rejected with 401 before any database access.

## Out of scope
- Creating new admin roles or permission systems (covered by T-017).
- Adding `familyId` ownership checks on parent routes (covered by T-014).
- MFA enable/disable logic (covered by T-015).
- Frontend dashboard changes.

## Technical notes
- Files to modify: `api.tiloo.app/src/modules/identity/presentation/auth.controller.ts`, `api.tiloo.app/src/modules/identity/application/auth.service.ts`, possibly `api.tiloo.app/src/modules/identity/infrastructure/firebase-auth.guard.ts`.
- The `FirebaseAuthGuard` already verifies the Firebase token and attaches `req.user` with `firebaseUid`, `email`, `emailVerified`. The `/auth/sync` route must use `@Request() req` and `FirebaseAuthGuard` instead of reading raw body fields.
- `syncFirebase` in `AuthService` must stop assigning `super_administrator` and must stop re-attaching by email without `emailVerified`.
- Response must be mapped through a DTO that excludes `mfaSecret`, `role`, `status`, etc.
- No database migration required for this task (no schema change).
- ADR: none yet — consider creating one if a structural auth decision is made.

## Implementation log
- [fullstack-devops] Secured /auth/sync (S1-01/S1-02/S1-03):
  - `api.tiloo.app/src/modules/identity/presentation/auth.controller.ts`: route now protected by `FirebaseAuthGuard` + `@ApiBearerAuth`; identity extracted from `req.user` (verified Firebase token) instead of the request body; body-supplied `email`/`firebaseUid` must match the token or the request is rejected 403 (`IDENTITY_MISMATCH`); missing authenticated user → 401.
  - `api.tiloo.app/src/modules/identity/application/auth.service.ts`: `syncFirebase` looks up by the real Firebase UID from the token; no automatic `super_administrator`/admin role assignment (roles come from the DB only); email-based re-attachment requires `emailVerified` from the token (`EmailNotVerifiedException` 403 otherwise); returns a filtered public profile via `mapToPublicProfile` (excludes `mfaSecret`, `mfaEnabled`, `mfaType`, `firebaseUid`, `role`). Removed now-unused `AdminRoleRepository`/`UserAdminRoleRepository` injections.
  - `api.tiloo.app/src/modules/identity/application/dto/sync-user.dto.ts` (new): `SyncUserDto` (public profile, no sensitive fields), `SyncFirebaseOutput`, `SyncFirebaseBodyDto`.
  - `api.tiloo.app/src/modules/identity/infrastructure/firebase-auth.guard.ts`: `req.user.firebaseUid` now preserves the real Firebase UID from the verified token instead of being overwritten with the empty DB column (Prisma Guardian has no `firebaseUid` yet — tracked as known debt, S1-04).
  - Tests: `auth.service.spec.ts` + `auth.controller.spec.ts` (11 tests) covering identity-from-token, body/token mismatch rejection (403), missing user (401), unverified-email rejection (403), deleted/suspended accounts, filtered profile (no mfaSecret/role), and create-without-admin-role.
  - Full suite: 250/250 tests pass; `tsc --noEmit` clean; lint introduces no new warnings (only pre-existing ones remain).
- [fullstack-devops] No database migration required (no schema change), per task technical notes.

## Review
Verdict : GO

### Preuves par critère d'acceptation
- AC1 (identité depuis le token) : `auth.controller.ts:42-54` — `req.user` de `FirebaseAuthGuard`, jamais du corps.
- AC2 (mismatch body/token → 403, pas de modification) : `auth.controller.ts:69-87` — `IDENTITY_MISMATCH` avant tout appel au service.
- AC3 (pas de rôle admin auto-assigné) : `auth.service.ts:70-71, 96-97` — aucune assignation de rôle ; `mapToPublicProfile` n'expose pas `role`.
- AC4 (pas de mfaSecret/role/firebaseUid dans la réponse) : `auth.service.ts:105-118` + `sync-user.dto.ts` — champs sensibles exclus du DTO public.
- AC5 (re-attachment rejetée si email non vérifié) : `auth.service.ts:78-80` — `EmailNotVerifiedException` avant `findByEmail`.
- AC6 (token manquant/invalide → 401 avant DB) : `FirebaseAuthGuard` rejette avant le controller ; `auth.controller.ts:43-51, 56-64` — 401 `USER_NOT_AUTHENTICATED`.

### Qualité
- 11 nouveaux tests (auth.service.spec.ts + auth.controller.spec.ts). Suite complète : 250/250.
- `tsc --noEmit` propre. Lint : aucun avertissement nouveau.

### Remarques (non bloquantes)
- `FirebaseAuthGuard` fait un accès DB même quand le token est valide (dette connue S1-04, préexistante, hors périmètre T-013).
- `SyncFirebaseBodyDto.emailVerified` est présent dans le DTO de body mais ignoré par le controller (seul le token fait foi) — légèrement confusant, à nettoyer en follow-up.

## QA report

### Independent verification of acceptance criteria

| # | Criterion | Verdict | Evidence |
|---|-----------|---------|----------|
| AC1 | Identity extracted from token (firebaseUid, email, emailVerified), not from body | CONFORME | `auth.controller.ts:42-54` — `req.user` from `FirebaseAuthGuard`, never from request body |
| AC2 | Body email/firebaseUid different from token → 403, no account created/modified | CONFORME | `auth.controller.ts:69-87` — `IDENTITY_MISMATCH` before any service call; test confirms `syncFirebase` not called |
| AC3 | No `super_administrator`/admin role assigned automatically | CONFORME | `auth.service.ts:70-71, 96-97` — no role assignment; roles come from DB only |
| AC4 | Response excludes `mfaSecret`, `role`, `firebaseUid` and other sensitive fields | CONFORME | `auth.service.ts:105-118` + `sync-user.dto.ts` — `mapToPublicProfile` omits all sensitive fields |
| AC5 | Email-based re-attachment rejected when `emailVerified` is false | CONFORME | `auth.service.ts:78-80` — `EmailNotVerifiedException` before `findByEmail` |
| AC6 | Missing/invalid token → 401 before any DB access | CONFORME | `firebase-token.guard.ts:14-36` — 401 `TOKEN_MISSING`/`TOKEN_INVALID` before DB; `super.canActivate` runs before DB in `FirebaseAuthGuard` |

### Tests executed
- Automated: 250/250 passed (30 test files), including 11 new T-013 tests (`auth.service.spec.ts` + `auth.controller.spec.ts`)
- `tsc --noEmit`: clean, no errors
- `npm run lint`: no new warnings (only pre-existing ones remain)

### Bugs
No blocking bug found.

### Non-blocking remarks (known debt)
- `FirebaseAuthGuard` performs a DB access even when the token is valid (known debt S1-04, pre-existing, out of scope for T-013).
- `SyncFirebaseBodyDto.emailVerified` is present in the body DTO but ignored by the controller (only the token matters) — slightly confusing, cleanup scheduled as follow-up.

### Residual risks / uncovered areas
- DB access in `FirebaseAuthGuard` before reaching the controller (S1-04) is out of scope for T-013 but means a valid token still triggers a DB query for `/auth/sync`.

### Regression check
- Full suite 250/250: all adjacent areas pass.

### Verdict
**ACCEPTÉ** — all 6 acceptance criteria verified, tests pass, tsc and lint clean.

Prochaine action : statut T-013 passé à `done`.
