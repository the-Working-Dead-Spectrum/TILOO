---
id: T-015
title: Make MFA functional, add disable and logout (S2-02, S2-03)
status: todo
owner: fullstack-devops
author_of_code: 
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
(filled by the implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by the QA agent)
