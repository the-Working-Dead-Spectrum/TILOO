---
id: T-003-09
title: migrate-audit-to-prisma
status: todo
owner: fullstack-devops
author_of_code: (rempli par l'implémenteur)
priority: P0
size: S
---

## Context
Le module Audit utilise actuellement un repository nommé `PrismaAuditRepository` qui étend `BaseRepository` avec `pg.Pool` (accès SQL direct en snake_case). L'objectif est de le faire basculer sur Prisma Client via `PrismaService` et `this.prisma.auditLog`, comme les autres modules déjà migrés (devices, children, etc.). La valeur business est l'uniformisation de la couche d'accès aux données sur Prisma, supprimant la dépendance à `pg.Pool` pour ce module.

## User story
As a developer, I want the Audit repository to use Prisma Client, so that data access is consistent across modules and `pg.Pool` can be phased out.

## Acceptance criteria
- [ ] `PrismaAuditRepository` injecte `PrismaService` et utilise `this.prisma.auditLog` (plus de `BaseRepository` / `pg.Pool`)
- [ ] `findAll` supporte les filtres `familyId`, `guardianId`, `action` avec pagination (`take`/`skip`) et tri `createdAt desc`
- [ ] `create` insère via `this.prisma.auditLog.create` et retourne un `AuditEntry`
- [ ] `countByAction` utilise `this.prisma.auditLog.count`
- [ ] `mapToDomain` convertit les champs Prisma (camelCase, `details` Json préservé) vers `AuditEntry`
- [ ] Tests unitaires présents (`prisma-audit.repository.spec.ts`) avec `PrismaService` mocké sur `prisma.auditLog`
- [ ] `tsc` clean, tests verts

## Out of scope
- Modification du schéma Prisma (`auditLog` existe déjà).
- Ajout/suppression d'endpoints ou de DTOs.
- Migration d'autres modules.

## Technical notes
- `PrismaService` déjà fourni dans `AuditModule` (`audit.module.ts`) — aucune modification DI requise.
- Le modèle `auditLog` existe dans `database/schema.prisma` (relations optionnelles `familyId`, `guardianId`, `policyId` ; `details` Json).
- Pattern de référence : `src/modules/devices/infrastructure/prisma-device.repository.ts` + son spec.
- Attention : passer du `snake_case` (pg) au `camelCase` (Prisma) dans `mapToDomain`.

## Implementation log
(rempli par l'implémenteur)

## Review
(rempli par tech-lead-po)

## QA report
(rempli par l'agent QA)
