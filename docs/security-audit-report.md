# Rapport d'audit — Vulnérabilités détectées (TILOO)

## 1. Résumé exécutif

**Verdict : CRITIQUE** — Plusieurs vulnérabilités de haute gravité ont été identifiées, notamment une élévation de privilèges sur `/auth/sync`, une fuite du secret MFA, une prise de compte par e-mail, et des IDOR sur les données familles. Ces défauts se situent principalement sur le **backend NestJS** (`api.tiloo.app/`), pas sur le dashboard Nuxt.

Le dashboard (`dashboard.tiloo.app/`, tâches T-007 à T-012) a été corrigé : persistance du token d'authentification, suppression des appels `$fetch` directs, tests unitaires, CI, MFA réelle et typage strict. Ces correctifs ne traitent **pas** les vulnérabilités backend listées ci-dessous.

## 2. Périmètre et méthode

| Élément | Détail |
|---|---|
| Source d'analyse | Rapport d'analyse statique du code backend fourni (non exécuté) |
| Périmètre couvert | Backend NestJS (`api.tiloo.app/`) : authentification, MFA, familles, administration, SQL |
| Périmètre non couvert | Frontend parents (`parents.tiloo.app/`), enfants (3–6, 7–9, 10–12 ans), infrastructure |
| Statut des conclusions | Non exécutées localement — à valider par des tests d'intrusion et une revue de code backend |
| Langue du rapport | Français (échanges utilisateur), anglais pour le code et les noms techniques |

## 3. Vulnérabilités critiques (S1)

| # | Vulnérabilité | Composant | Impact | Preuve / localisation |
|---|---|---|---|---|
| S1-01 | **Élévation de privilèges** | `/auth/sync` (backend) | Un éditeur peut se créer un compte `super_administrator` avec un e-mail tiers | Le corps de la requête contient l'e-mail, utilisé sans vérification du token Firebase |
| S1-02 | **Fuite du secret MFA** | `/auth/sync` (backend) | Retourne `mfaSecret` pour n'importe quel e-mail demandé | Même route expose l'utilisateur complet |
| S1-03 | **Prise de compte par e-mail (account takeover)** | `/auth/sync` (backend) | `findByFirebaseUid` retourne toujours `null` ; rattachement par e-mail sans vérification `emailVerified` | Compte retrouvé par e-mail seul |
| S1-04 | **IDOR — Accès aux données d'autres familles** | Routes parents (enfants, appareils, politiques, commandes `LOCK`, activités, notifications, audit) | Aucun contrôle de propriété (`familyId`) sur les routes | Limité aux administrateurs aujourd'hui, mais s'ouvrira à tout parent dès la correction de S1-02 |

## 4. Vulnérabilités importantes (S2)

| # | Vulnérabilité | Composant | Impact | Preuve / localisation |
|---|---|---|---|---|
| S2-01 | **Désactivation sans effet** | `admin` vs `Guardian` | La désactivation modifie la table `admin`, mais la connexion lit `Guardian` — un compte "désactivé" peut toujours se connecter | Mauvais ciblage de table |
| S2-02 | **Déconnexion incomplète** | `revokeRefreshTokens` | Jamais appelé ; les sessions révoquées en base ne sont pas consultées par la garde | Sessions orphelines actives |
| S2-03 | **MFA non fonctionnelle** | `generateSecret()`, `enable`, `setup` | `generateSecret()` lit `.secret` inexistant (doit être `.base32`) ; `enable` n'enregistre rien ; `setup` renvoie le code de vérification | MFA inutilisable en production |
| S2-04 | **Injection SQL latente** | Routes sites, contenus, tickets | Concaténation avec `sql.raw(JSON.stringify(...))` | Risque d'exécution de code SQL arbitraire |

## 5. Vulnérabilités mineures et observations

| # | Vulnérabilité | Composant | Détail |
|---|---|---|---|
| M-01 | **SQL d'administration inopérant** | `sql.ts` | Prisma ne devrait pas accepter `{query, values}` ; plusieurs tables visées absentes du schéma |
| M-02 | **Contrôles de rôle absents** | Contenus éducatifs | Modifiables sans contrôle de rôle |
| M-03 | **Journal d'audit falsifiable** | Audit | Pas de protection contre la modification/rétention |
| M-04 | **Corps de requêtes non validés** | API | Types en ligne, pas de validation stricte (DTO) |
| M-05 | **Swagger exposé** | Documentation API | Documentation publique sans restriction d'accès |
| M-06 | **Aucune limitation de débit** | API | Pas de rate limiting — vulnérable aux attaques par force brute et par déni de service |
| M-07 | **Garde admin globale** | `APP_GUARD` | Trois gardes globaux dans `administration.module.ts` renvoient `403 NOT_ADMIN` aux parents sur toutes les routes |
| M-08 | **Permissions cassées** | `AdminPermissionService` | Passe le *nom* du rôle à `findPermissionsByRoleId` qui attend un UUID → erreur 500 sur `@RequirePermission` |

## 6. Ordre de correction recommandé

1. **S1-01 à S1-03** — Sécuriser `/auth/sync` : identité tirée du token Firebase (pas du corps de requête), pas d'attribution de rôle, réponse filtrée (pas de `mfaSecret`, pas de `role` attribué côté client).
2. **S1-04** — Ajouter `firebaseUid` à `Guardian` et exiger un `emailVerified` pour tout rattachement.
3. **S2-01 à S2-04** — Corriger désactivation, déconnexion, MFA, et injection SQL.
4. **M-01 à M-08** — Corriger les gardes, permissions, validation, rate limiting, Swagger.

> **Ne pas** retirer les `APP_GUARD` avant d'avoir sécurisé `/auth/sync` et ajouté les contrôles de propriété, sous peine d'exposer l'administration aux parents.

## 7. Limites de ce rapport

- L'analyse est statique, basée sur un document fourni ; aucun test dynamique n'a été exécuté.
- Le dashboard (T-007 à T-012) n'est pas concerné par ces vulnérabilités backend ; ses propres correctifs (token Bearer, typage, tests, CI, MFA front) sont déployés sur `feat/T-007-fix-authentication` (commit `c760882`).
- Toute modification backend nécessite une nouvelle tâche cadrée par `tech-lead-po` (T-013+), avec revue et recette indépendantes avant tout commit.

## 8. Statut des tâches liées

| Tâche | Titre | Statut |
|---|---|---|
| T-007 | Fix authentication (dashboard) | done ✅ |
| T-008 | Aligner TypeScript / @types/node versions | done ✅ |
| T-009 | Add dashboard unit tests | done ✅ |
| T-010 | Add dashboard CI | done ✅ |
| T-011 | Implement real MFA (frontend) | done ✅ |
| T-012 | Remove `any` types from dashboard | done ✅ |
| T-013+ | Corrections des vulnérabilités backend (S1, S2) | à créer |

## Prochaine action

Valider ce rapport avec l'utilisateur, puis créer les tâches T-013+ pour traiter les vulnérabilités backend, en commençant par S1-01 à S1-04 (sécurisation de `/auth/sync`). Chaque tâche fera l'objet d'un fichier de backlog, d'une branche dédiée, d'une revue tech-lead-po et d'une recette indépendante avant tout commit.