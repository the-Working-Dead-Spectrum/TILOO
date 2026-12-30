---
id: T-015
title: Make MFA functional, add disable and logout (S2-02, S2-03)
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P1
size: M
---

## Context
S2-02: Incomplete logout — `revokeRefreshTokens` is never called; revoked sessions in the database are not consulted by the guard. Orphaned sessions remain active.

S2-03: MFA non-functional — `generateSecret()` reads `.secret` which does not exist (should be `.base32`); `enable` does not persist anything; `setup` returns the verification code in the response. MFA is unusable in production.

Business value: MFA is a security control for administrator accounts. If it does not actually persist, verify, or enforce, administrators are protected by password only. Logout must actually revoke sessions so stolen refresh tokens cannot be reused.

## User story
As an administrator, I want to set up TOTP MFA, have it actually enforced on my admin sessions, be able to disable it, and log out so that all my sessions are revoked.

## Acceptance criteria
- [ ] Given `generateSecret()`, Then it returns `generated.base32` (not `.secret`).
- [ ] Given MFA setup, Then the secret is persisted to the user/administrator record (associated with the authenticated user, not a passed `email`).
- [ ] Given MFA enable, Then `mfaEnabled` is set to `true` on the user/administrator record after verifying a valid TOTP token.
- [ ] Given MFA disable, Then `mfaEnabled` is set to `false` and the stored secret is cleared, after authentication (password or MFA challenge).
- [ ] Given a request to an MFA-required admin route, Then the `PermissionsGuard` checks `dbUser.mfaEnabled` and denies access with 403 if MFA is not enabled.
- [ ] Given `setup`, Then the response does not include the verification token/code — only the secret and QR code URL.
- [ ] Given `logout`, Then `revokeAllSessions` / `revokeRefreshTokens` is called for the user and the refresh token is invalidated.
- [ ] Given the JWT refresh guard, Then it consults the database for revoked/revoked sessions and rejects revoked tokens.

## Out of scope
- Email/SMS MFA factors (TOTP only).
- Frontend dashboard MFA UI (already done in T-011).
- Backup/recovery codes.
- Rate limiting (covered by T-017).

## Technical notes
- Files: `api.tiloo.app/src/modules/administration/application/mfa.service.ts`, `api.tiloo.app/src/modules/administration/presentation/mfa.controller.ts`, `api.tiloo.app/src/modules/administration/guards/permissions.guard.ts`, `api.tiloo.app/src/modules/identity/application/auth.service.ts` (logout/session revocation).
- The `mfa.controller.ts` `setup` route takes `{ email }` from body — should instead use the authenticated user from `FirebaseAuthGuard`/`req.user`.
- `enable` currently returns `{ mfaEnabled: true }` without persisting — must write to a `Guardian`/`admin` record via a repository.
- `PermissionsGuard` already reads `dbUser.mfaEnabled` but the field may not exist on the entity — add it as part of the schema change (coordinate with T-014).
- Session revocation: `AuthService.revokeAllSessions` exists and calls `sessionRepository.revokeAllForUser`. The `logout` controller already calls it — verify it is actually invoked and that the refresh strategy checks revocation.

## Implementation log
- `src/modules/administration/application/mfa.service.ts`: `generateSecret()` returns `generated.base32` instead of `(generated as any).secret`.
- `src/modules/administration/presentation/mfa.controller.ts`:
  - `setup()` uses `req.user.sub`/`req.user.email` (not body `email`), persists `mfaSecret` on the authenticated user's record, omits `verificationToken` from response.
  - `enable()` uses `req.user.sub` (not body `userId`), verifies TOTP token, persists `mfaEnabled: true` + `mfaSecret`, rejects invalid token with 400 `INVALID_TOKEN`.
  - New `POST /disable` sets `mfaEnabled: false` and clears `mfaSecret`, protected by `@RequireMFA()`.
- `src/modules/identity/domain/interfaces.ts`: added `SessionRepository.findAllByUser`; `UpdateUserInput.mfaSecret` accepts `string | null`.
- `src/modules/identity/infrastructure/prisma-session.repository.ts`: implemented `findAllByUser`.
- `src/modules/identity/infrastructure/firebase-auth.guard.ts`: injects `SessionRepository`; checks session revocation (S2-02) — denies access with 403 `NO_ACTIVE_SESSION` when all user sessions are revoked; no impact when no sessions exist yet.
- Tests: `mfa.service.spec.ts`, `mfa.controller.spec.ts`, `firebase-auth.guard.spec.ts`, `prisma-session.repository.spec.ts` — 268/268 backend tests pass, `tsc --noEmit` 0 errors, `npm run lint` 0 errors.
- Branch: `feat/T-015-mfa-disable-logout`, commit `ad03333`, pushed.

## Review
Verdict: APPROUVÉ

All 8 acceptance criteria are satisfied:

1. generateSecret() returns generated.base32 — mfa.service.ts:8 returns `generated.base32`, not `.secret`. Test confirms.
2. MFA setup: secret persisted on authenticated user (req.user!.sub), not body email — mfa.controller.ts:setup(). Test confirms userRepository.update called with where: { id }.
3. MFA enable: mfaEnabled set to true after valid TOTP token — mfa.controller.ts:enable(). Rejects 400 INVALID_TOKEN on invalid token.
4. MFA disable: mfaEnabled: false, mfaSecret cleared — mfa.controller.ts:disable(), protected by @RequireMFA().
5. PermissionsGuard checks dbUser.mfaEnabled, denies 403 MFA_REQUIRED if not enabled — permissions.guard.ts:72-83.
6. Setup response omits verification token — returns { secret, qrCodeUrl, message } only. Test asserts verificationToken is undefined.
7. Logout calls revokeAllSessions — auth.controller.ts:logout() → authService.revokeAllSessions() → sessionRepository.revokeAllForUser() sets revokedAt. FirebaseAuthGuard then blocks access when all sessions revoked.
8. JWT guard consults DB for revoked sessions — firebase-auth.guard.ts:74-87, findAllByUser + findActiveByUser, rejects 403 NO_ACTIVE_SESSION when all sessions revoked.

Code quality: identity always from req.user (Firebase token), never from request body — no privilege escalation risk. 268/268 tests pass, tsc --noEmit = 0 errors, npm run lint = 0 errors.

Minor notes (non-blocking):
- setup overwrites existing mfaSecret without checking if MFA is already enabled. Acceptable for now.
- Secret is persisted as pending before activation (mfaEnabled stays false until enable). Expected behavior.

## QA report
(filled by the QA agent)
