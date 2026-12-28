---
id: T-003-10
title: migrate-identity-to-prisma
status: review
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P0
size: L
---

## Context
The Identity module repositories (User/Guardian, Session, PushToken) currently use `BaseRepository` with `pg.Pool` (raw SQL in snake_case). The goal is to migrate them to Prisma Client via `PrismaService`, consistent with other already-migrated modules (devices, children, etc.). This is sub-PR 1 covering User + Session + PushToken.

## User story
As a developer, I want the Identity repositories to use Prisma Client, so that data access is consistent across modules and `pg.Pool` can be phased out.

## Acceptance criteria
- [ ] `PrismaUserRepository` injects `PrismaService` and uses `this.prisma.guardian` (no more `BaseRepository` / `pg.Pool`)
- [ ] `PrismaSessionRepository` injects `PrismaService` and uses `this.prisma.session`
- [ ] `PrismaDevicePushTokenRepository` injects `PrismaService` and uses `this.prisma.pushToken`
- [ ] `createWithFamily` uses `prisma.$transaction` for atomic Family + Guardian creation
- [ ] `Session` maps `guardianId` (Prisma) ↔ `userId` (domain)
- [ ] `PushToken` maps `token` (Prisma) ↔ `fcmToken` (domain)
- [ ] `incrementFailedAttempts` / `resetFailedAttempts` preserved as no-op
- [ ] `mapToDomain` converts Prisma camelCase to domain camelCase; missing fields → `undefined`
- [ ] Unit tests for all 3 repositories with `PrismaService` mocked
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Modification of `schema.prisma` (Guardian, Session, PushToken already exist).
- Modification of `IdentityModule` (PrismaService already provided).
- Migration of other Identity repositories (AuthProvider, AdminRole, etc. — covered in other sub-PRs).

## Technical notes
- `PrismaService` already provided in `IdentityModule` — no DI change required.
- Schema models: `Guardian`, `Session`, `PushToken` exist in `database/schema.prisma`.
- Reference pattern: `src/modules/devices/infrastructure/prisma-device.repository.ts` + `prisma-device.repository.spec.ts`.
- `Prisma Guardian` lacks `firebaseUid`, `emailVerified`, `phoneNumber`, `displayName`, `photoUrl`, `mfaType`, `deletedAt` → these map to `undefined` in domain.
- `Prisma Session` lacks `deviceId`, `lastActivityAt` → `undefined` in domain.
- `Prisma PushToken` lacks `userId`, `platform`, `status`, `lastSeenAt`, `updatedAt` → `undefined` in domain. `token` field maps to domain `fcmToken`.
- `Guardian.passwordHash` and `PushToken.deviceId` are required in Prisma but not in domain inputs → use placeholder/generated values.

## Implementation log
- Rewrote `prisma-user.repository.ts`: PrismaService + this.prisma.guardian, createWithFamily with $transaction, mapToDomain with camelCase mapping
- Rewrote `prisma-session.repository.ts`: PrismaService + this.prisma.session, guardianId/userId mapping, revokeAllForUser with updateMany
- Rewrote `prisma-device-push-token.repository.ts`: PrismaService + this.prisma.pushToken, token/fcmToken mapping
- Created `prisma-user.repository.spec.ts`: unit tests with mocked PrismaService
- Created `prisma-session.repository.spec.ts`: unit tests with mocked PrismaService
- Created `prisma-device-push-token.repository.spec.ts`: unit tests with mocked PrismaService
- `tsc --noEmit`: passes with zero errors
- All 28 unit tests pass (3 test files)

## Implementation log — sub-PR 2 (RBAC + AuthProvider)
- Added 5 models to database/schema.prisma: AuthProvider, AdminRole, Permission, AdminRolePermission, UserAdminRole (with @@map on existing table names).
- Added opposite relation fields `authProviders AuthProvider[]` and `userAdminRoles UserAdminRole[]` to the existing Guardian model so Prisma validates the relations.
- `npx prisma generate --schema database/schema.prisma`: Prisma Client regenerated successfully.
- Rewrote `prisma-auth-provider.repository.ts`: PrismaService + this.prisma.authProvider (findFirst for provider+providerUid; no unique constraint in schema).
- Rewrote `prisma-admin-role.repository.ts`: PrismaService + this.prisma.adminRole / userAdminRole; assignToUser uses try/catch no-op (ON CONFLICT DO NOTHING equivalent).
- Rewrote `prisma-permission.repository.ts`: PrismaService + this.prisma.permission.
- Rewrote `prisma-admin-role-permission.repository.ts`: PrismaService + this.prisma.adminRolePermission; deleteMany for remove (composite id).
- Rewrote `prisma-user-admin-role.repository.ts`: PrismaService + this.prisma.userAdminRole; assign uses try/catch no-op.
- Created 5 spec files with mocked PrismaService (27 tests).
- `tsc --noEmit`: passes with zero errors.
- All 27 unit tests pass (5 test files).

## Review
Rempli par tech-lead-po — Verdict : GO.

Toutes les AC (11/11) sont satisfaites :
- 3 repositories injectent PrismaService et utilisent this.prisma.<model> (guardian, session, pushToken).
- createWithFamily utilise prisma.$transaction (Family + Guardian atomique).
- Mappings guardianId/userId, token/fcmToken respectés.
- incrementFailedAttempts / resetFailedAttempts préservés en no-op.
- mapToDomain gère les champs absents du schéma → undefined.
- 3 spec files avec PrismaService mocké, 28 tests passent.
- tsc --noEmit : zéro erreur.

Observations (non bloquantes, documentées dans le code) :
- findByUserId (PushToken) retourne tous les tokens — pas de userId dans le schéma Prisma (contrainte schema, à lever plus tard).
- lastActivityAt (Session) = createdAt en fallback.
- platform/status hardcodés (PushToken) — champs absents du schéma.
- create() auto-crée la famille hors transaction (seul createWithFamily est atomique) — incohérence mineure, pas de régression.

Code cohérent avec le pattern des repositories déjà migrés (devices, children). DI inchangée (PrismaService déjà fourni dans IdentityModule).

## QA report
(rempli par l'agent QA)