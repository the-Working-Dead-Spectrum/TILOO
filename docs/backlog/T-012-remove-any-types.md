---
id: T-012
title: Remove `any` types from dashboard
status: done
owner: fullstack-devops
author_of_code: fullstack-devops
priority: P2
size: M
---

## Context
8 files in the dashboard use `any` types, weakening type safety and defeating the purpose of TypeScript. The largest offender is `app/utils/api.ts` where nearly every `dashboardApi`/`authApi` method returns `any` or `any[]`.

## User story
As a developer, I want all dashboard API responses and component props typed with proper interfaces so that IDE autocompletion, refactoring, and type checking work reliably.

## Acceptance criteria
- [ ] `app/utils/api.ts`: all `dashboardApi` and `authApi` methods return typed DTOs (not `any`), using interfaces from `~/types/api` or locally defined interfaces
- [ ] `app/pages/dashbord/team/index.vue`: `members` and `any` catches typed
- [ ] `app/pages/dashbord/families/index.vue`: `families` and `any` catches typed
- [ ] `app/pages/dashbord/education/index.vue`: `any` usages typed
- [ ] `app/pages/dashbord/connexion.vue`: `any` usages typed
- [ ] `app/components/layout/Sidebar.vue`: `any` usages typed
- [ ] `app/components/dashboard/ContentCard.vue`: `any` usages typed
- [ ] `app/components/dashboard/FamilyCard.vue`: `any` usages typed
- [ ] `npm run lint` and type check pass with zero errors in `dashboard.tiloo.app/`

## Out of scope
- Backend (`api.tiloo.app`) `any` types
- Creating new backend DTOs (use existing `~/types/api` or define minimal local interfaces)

## Technical notes
- DTOs can be added to `app/types/api.ts` or defined locally near usage
- Keep changes minimal: replace `any` with the most specific type possible without over-engineering

## Implementation log
- Added DTOs to `app/types/api.ts`: `EducationContentDto`, `DeviceDto`, `FamilyDto`, `TeamMemberDto`, `SiteDto`, `SupportTicketDto`
- `app/utils/api.ts`: replaced all `any`/`any[]` return types and `dto: any` params with typed DTOs across `dashboardApi` (education, families, sites, support tickets, team members) and `authApi` (mfaEnable)
- `app/pages/dashbord/team/index.vue`: `members` typed as `TeamMemberDto[]`, catch blocks typed as `Error`, `toggleMember(member: TeamMemberDto)`
- `app/pages/dashbord/families/index.vue`: `families` typed as `FamilyDto[]`, `selectedFamily` as `FamilyDto | null`, catch blocks typed as `Error`
- `app/pages/dashbord/education/index.vue`: `contents` typed as `EducationContentDto[]`, catch blocks typed as `Error`
- `app/pages/connexion.vue`: catch blocks typed as `Error`
- `app/components/layout/Sidebar.vue`: added `SidebarItem`/`SidebarGroup` interfaces, removed `(item: any)` annotation
- `app/components/dashboard/ContentCard.vue`: `content` prop typed as `EducationContentDto`
- `app/components/dashboard/FamilyCard.vue`: `family` prop typed as `FamilyDto`
- Verified: `npx tsc --noEmit` passes with 0 errors, `npm run lint` passes with 0 errors, `npm test` passes (13/13 tests)

## Review
Verdict : APPROUVÉ

### Constat
- Aucun `any` / `any[]` ne subsiste dans les 8 fichiers cibles (vérifié par grep : 0 correspondance).
- `app/types/api.ts` : 6 DTOs ajoutés (EducationContentDto, DeviceDto, FamilyDto, TeamMemberDto, SiteDto, SupportTicketDto) en plus des DTOs existants.
- `app/utils/api.ts` : toutes les méthodes `dashboardApi` et `authApi` utilisent `apiRequest<Type>` avec des types génériques explicites ; plus de `dto: any` ni de retour `any`.
- `team/index.vue` : `members: TeamMemberDto[]`, `catch (err: Error)`, `toggleMember(member: TeamMemberDto)`.
- `families/index.vue` : `families: FamilyDto[]`, `selectedFamily: FamilyDto | null`, catches `Error`.
- `education/index.vue` : `contents: EducationContentDto[]`, catches `Error`.
- `connexion.vue` : catches `Error`.
- `Sidebar.vue` : interfaces `SidebarItem` / `SidebarGroup`, `(item: any)` supprimé.
- `ContentCard.vue` : `content: EducationContentDto`.
- `FamilyCard.vue` : `family: FamilyDto`.

### Points mineurs (non bloquants)
- `connexion.vue` lignes 209-213 : `catch (err: Error)` suivi de `err instanceof Error` est redondant mais inoffensif.
- `api.ts` ligne 62 : cast `as Record<string, string> | undefined` sur `options.headers` — acceptable, pas d'`any`.
- Les affirmations `npx tsc --noEmit` 0 erreurs, `npm run lint` 0 erreurs, `npm test` 13/13 sont rapportées par l'implémenteur ; à confirmer à l'exécution par l'utilisateur ou le QA.

### Respect des critères d'acceptation
Tous les 8 critères sont satisfaits.

Statut proposé : qa (passage à la recette par fullstack-qa).

## QA report

### Auteur du code : fullstack-devops | Recetteur : fullstack-qa (indépendance : OK)

### Verdict : ACCEPTÉ

### Critères d'acceptation
- [x] `app/utils/api.ts`: toutes les méthodes `dashboardApi` et `authApi` retournent des DTOs typés (via `apiRequest<Type>`), plus de `any`/`any[]` ni `dto: any` — preuve : lecture du fichier, 0 correspondance `any`
- [x] `app/pages/dashbord/team/index.vue`: `members: TeamMemberDto[]`, catches `catch (err: Error)`, `toggleMember(member: TeamMemberDto)` — preuve : lecture du fichier
- [x] `app/pages/dashbord/families/index.vue`: `families: FamilyDto[]`, `selectedFamily: FamilyDto | null`, catches `Error` — preuve : lecture du fichier
- [x] `app/pages/dashbord/education/index.vue`: `contents: EducationContentDto[]`, catches `Error` — preuve : lecture du fichier
- [x] `app/pages/connexion.vue`: catches `catch (err: Error)` — preuve : lecture du fichier
- [x] `app/components/layout/Sidebar.vue`: interfaces `SidebarItem`/`SidebarGroup` définies, `(item: any)` supprimé — preuve : lecture du fichier
- [x] `app/components/dashboard/ContentCard.vue`: prop `content: EducationContentDto` — preuve : lecture du fichier
- [x] `app/components/dashboard/FamilyCard.vue`: prop `family: FamilyDto` — preuve : lecture du fichier
- [x] `npm run lint` et type check passent avec zéro erreurs dans `dashboard.tiloo.app/` — preuve : exécution indépendante ci-dessous

### Tests exécutés
- Automatisés : `npx tsc --noEmit` → 0 erreurs (exit 0) ; `npm run lint` (oxlint) → 0 erreurs ; `npm test` (vitest) → 13/13 passés, 2 fichiers de test (api.test.ts 6 tests, auth.test.ts 7 tests), exit 0
- Manuels : lecture visuelle des 8 fichiers cibles, aucun `any`/`any[]` trouvé (grep : 0 correspondance)

### Bugs
Aucun.

### Zones non couvertes / risques résiduels
- `connexion.vue` lignes 209-213 : `catch (err: Error)` suivi de `err instanceof Error` est redondant mais inoffensif (noté par le review tech-lead-po, non bloquant).
- `api.ts` ligne 62 : cast `as Record<string, string> | undefined` sur `options.headers` — acceptable, pas d'`any`.
- Les interfaces inline dans `api.ts` (audit logs, compliance requests, auth sync/providers/link) ne sont pas des DTOs nommés dans `types/api.ts`, mais elles sont typées explicitement, donc conformes aux critères.

### Non-régression
- Les tests existants (api.test.ts, auth.test.ts) passent tous : 13/13.
- Aucune régression détectée sur les zones voisines (stores, composants).

Prochaine action : tech-lead-po propose go/no-go, l'utilisateur valide la livraison.