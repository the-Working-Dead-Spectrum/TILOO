# TILOO — API d'administration

**Document :** Référentiel API Interface d'administration  
**Produit :** TILOO — Plateforme de contrôle parental Android  
**Version :** 1.0 (brouillon)  
**Statut :** À valider  
**Stack cible :** NestJS, TypeScript, PostgreSQL, Prisma, OpenAPI/Swagger  
**Date :** 25 décembre 2026

---

## 1. Objet du document

Ce document définit les contrats API de l'interface d'administration TILOO. Il complète le référentiel backend (`api_guideline.md`) et les spécifications fonctionnelles (`admin_specifity.md`, `admin_guideline.md`).

Tous les endpoints de ce module sont réservés aux administrateurs de plateforme. L'authentification et l'autorisation sont vérifiées côté serveur sur chaque requête. Aucun identifiant transmis par le client ne constitue une preuve d'autorisation.

---

## 2. Authentification et autorisation

### 2.1. Authentification

- Sessions sécurisées avec double authentification (MFA) obligatoire pour tous les administrateurs.
- JWT d'accès de courte durée, refresh token avec rotation.
- Expiration automatique des sessions inactives.
- Déconnexion à distance d'un administrateur possible par un super administrateur.

### 2.2. Rôles et permissions

Six rôles sont supportés. Un administrateur peut cumuler plusieurs rôles ; le cumul est visible et traçable.

| Rôle | Domaine | Permissions principales |
|------|---------|-------------------------|
| Super administrateur | Équipe, rôles, paramètres | Gestion équipe, attribution/retrait rôles, MFA, configuration |
| Éditeur | Contenus et listes de sites | Création/modification contenus et sites |
| Validateur | Relecture et publication | Relecture éditoriale, publication/retrait contenus |
| Support | Comptes, appareils, tickets | Recherche familles, fiche famille, tickets, révocation appareil |
| Responsable des données | Droits des personnes, registre, incidents | Demandes RGPD, registre traitements, incidents, conformité |
| Exploitation | Supervision, versions, sauvegardes | Santé serveurs, synchronisations, sauvegardes, annonces service |

### 2.3. Niveaux de contrôle

Trois niveaux de contrôle sont appliqués :

1. **Navigation** : les menus non autorisés sont masqués (frontend).
2. **Interface** : les actions non autorisées sont masquées ou désactivées (frontend).
3. **Backend** : chaque endpoint vérifie les permissions du caller. Une opération non autorisée est refusée avec HTTP 403, même si appelée manuellement via l'API.

Le niveau 3 est obligatoire et appliqué par des Guards NestJS sur chaque controller admin.

### 2.4. Interdits absolus (tous les rôles)

- Consulter l'historique de navigation, les sites visités ou le temps d'écran d'un enfant.
- Voir un mot de passe ou un PIN.
- Modifier les règles parentales d'une famille.
- Se connecter à la place d'un parent.
- Modifier ou supprimer le journal d'audit.
- Consulter une fiche famille sans motif valide (accès motivé).

---

## 3. Structure des endpoints

Toutes les routes sont préfixées par `/api/v1/admin`.

### 3.1. Équipe et habilitations

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/team` | Liste des administrateurs et rôles cumulés | Super admin |
| POST | `/team/invitations` | Inviter un administrateur | Super admin |
| POST | `/team/invitations/:id/accept` | Accepter une invitation | Invité |
| POST | `/team/invitations/:id/reject` | Refuser une invitation | Invité |
| PATCH | `/team/:id/roles` | Attribuer ou retirer des rôles | Super admin |
| PATCH | `/team/:id/status` | Désactiver / réactiver un compte | Super admin |
| GET | `/team/sessions` | Consulter les sessions actives | Super admin |
| POST | `/team/sessions/:id/revoke` | Déconnecter un administrateur à distance | Super admin |
| POST | `/team/mfa/setup` | Configurer la double authentification | Connecté |
| POST | `/team/mfa/verify` | Vérifier la double authentification | Connecté |

### 3.2. Tableau de bord et KPI

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/dashboard/kpis` | Cartes KPI agrégées (familles, enfants, appareils, familles actives 30j, autorisations retirées, disponibilité, temps de réponse, plantages) | Tous (lecture) |
| GET | `/dashboard/health` | État général des services | Exploitation |

**Règles :**
- Aucune donnée nominative d'enfant.
- Aucune statistique segmentée pour moins de 10 familles (valeur masquée).
- Chaque indicateur inclut `periodeCalcul` et `dateDerniereActualisation`.
- Données agrégées uniquement.

### 3.3. Familles et appareils

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/families/search` | Recherche par email exact ou identifiant (pas d'annuaire parcourable) | Support, Responsable données |
| GET | `/families/:id` | Fiche famille : email masqué, état, appareils, versions, synchronisation | Support, Responsable données (avec motif) |
| POST | `/families/:id/verification-email` | Renvoi email de vérification | Support |
| POST | `/families/:id/reset-email` | Renvoi email de réinitialisation | Support |
| POST | `/families/:id/suspend` | Suspension avec motif | Support |
| POST | `/families/:id/reactivate` | Réactivation avec motif | Support |
| POST | `/devices/:id/revoke` | Révocation d'un appareil (demande vérifiée parent) | Support |

**Règles :**
- Recherche par email exact ou identifiant uniquement.
- Aucun listing parcourable de familles.
- Email affiché masqué.
- Ouverture d'une fiche famille exige un motif ou numéro de demande (accès motivé).
- La suspension ne doit ni bloquer les urgences ni lever les restrictions parentales déjà appliquées.

### 3.4. Contenus éducatifs

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/education` | Liste des contenus (brouillon, relecture, publié, retiré) | Éditeur, Validateur |
| POST | `/education` | Ajouter un contenu (statut brouillon) | Éditeur |
| PATCH | `/education/:id` | Modifier un contenu | Éditeur |
| POST | `/education/:id/submit-review` | Soumettre à la relecture | Éditeur |
| POST | `/education/:id/publish` | Publier un contenu (preuve de droits requise) | Validateur |
| POST | `/education/:id/withdraw` | Retirer un contenu (urgent, propagation synchronisation) | Validateur |
| GET | `/education/:id/preview` | Prévisualisation comme un enfant le verra | Éditeur, Validateur |

**Règles :**
- Cycle de vie : `brouillon` → `relecture` → `publié` → `retiré`.
- Aucun contenu ne peut être publié sans preuve des droits d'utilisation (`proofOfRights` obligatoire).
- Retrait urgent transmis aux appareils à leur prochaine synchronisation.
- Types : activités éducatives, vidéos.

### 3.5. Sites et applications

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/sites` | Liste des sites proposés, signalés et retirés | Éditeur |
| POST | `/sites` | Ajouter un site | Éditeur |
| PATCH | `/sites/:id` | Modifier un site | Éditeur |
| DELETE | `/sites/:id` | Retirer un site | Éditeur |
| GET | `/sites/reports` | Consulter les signalements de sites/contenus | Support |
| POST | `/sites/reports/:id/process` | Traiter un signalement (sans identité enfant) | Support |

**Règles :**
- Distinguer clairement sites proposés, signalés et retirés.
- Traitement des signalements sans afficher l'identité de l'enfant.
- Définir tranche d'âge pour chaque site.

### 3.6. Support

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/support/tickets` | Liste des tickets | Support |
| GET | `/support/tickets/:id` | Détail d'un ticket | Support |
| POST | `/support/tickets` | Créer un ticket | Support |
| POST | `/support/tickets/:id/response` | Créer ou compléter une réponse | Support |
| PATCH | `/support/tickets/:id/assign` | Affecter un ticket | Support |
| PATCH | `/support/tickets/:id/status` | Changer le statut (`ouvert`, `en cours`, `résolu`) | Support |
| GET | `/support/tickets/:id/diagnostic` | Informations techniques utiles au diagnostic | Support |

**Règles :**
- Diagnostic technique sans données d'usage de l'enfant.
- L'interface de saisie doit rappeler de ne pas transmettre de données personnelles inutiles.

### 3.7. Données personnelles et conformité

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/compliance/requests` | Liste des demandes (accès, rectification, opposition, effacement, export) | Responsable données |
| POST | `/compliance/requests` | Créer une demande | Responsable données |
| PATCH | `/compliance/requests/:id` | Traiter une demande (statut, responsable, dates, résultat) | Responsable données |
| POST | `/compliance/requests/:id/verify-identity` | Vérifier l'identité du demandeur | Responsable données |
| POST | `/compliance/requests/:id/delete` | Déclencher une suppression automatisée | Responsable données |
| GET | `/compliance/requests/:id/proof` | Consulter la preuve d'exécution | Responsable données |
| GET | `/compliance/retention` | Consulter durées de conservation et état des purges | Responsable données |
| GET | `/compliance/versions` | Gérer versions CGU et politique de confidentialité | Responsable données |
| GET | `/compliance/acceptance-proofs` | Consulter preuves d'acceptation | Responsable données |
| GET | `/compliance/registry` | Consulter le registre des traitements | Responsable données |
| GET | `/compliance/arctic-dossier` | Suivre le dossier des formalités ARTCI | Responsable données |
| GET | `/compliance/incidents` | Consulter et enregistrer les incidents | Responsable données |
| GET | `/compliance/providers` | Consulter prestataires et pays d'hébergement | Responsable données |

### 3.8. Audit et sécurité

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/audit/logs` | Consultation du journal avec filtres | Tous (lecture) |
| GET | `/audit/logs/:id` | Détail d'un événement d'audit | Tous (lecture) |

**Règles :**
- Chaque événement enregistre : auteur, action, cible, motif (quand exigé), date et heure, adresse IP.
- Filtres : par administrateur, type d'action, période, cible.
- Le journal est **non modifiable** depuis l'interface. Même le super administrateur ne peut pas supprimer ou modifier les événements d'audit.
- Aucun endpoint `PUT/PATCH/DELETE` sur `/audit/logs`.
- Alertes sur les accès inhabituels en V1.5.

### 3.9. Exploitation technique

| Méthode | Endpoint | Description | Rôles autorisés |
|---------|----------|-------------|-----------------|
| GET | `/operations/health` | Santé des serveurs | Exploitation |
| GET | `/operations/sync` | État des synchronisations | Exploitation |
| GET | `/operations/notifications` | État des notifications | Exploitation |
| GET | `/operations/backups` | État des sauvegardes et tests de restauration | Exploitation |
| GET | `/operations/versions` | Versions installées et version minimale requise (V1.5) | Exploitation |
| GET | `/operations/compatible-devices` | Liste des appareils officiellement compatibles (V1.5) | Exploitation |
| POST | `/operations/announcements` | Publication d'annonces de service aux parents (V1.5, sans publicité) | Exploitation |

---

## 4. DTOs et schémas

### 4.1. Conventions

- Chaque endpoint utilise des DTO dédiés (création, modification, réponse distincts).
- Les entités Prisma ne sont jamais exposées directement comme réponses API.
- Les erreurs suivent le format RFC 9457 (Problem Details for HTTP APIs).
- Les erreurs ne doivent jamais exposer : traces d'exécution, requêtes SQL, secrets, tokens, informations internes d'infrastructure.

### 4.2. Exemples de DTO

**Fiche famille (réponse) :**
```json
{
  "id": "uuid",
  "emailMasked": "a*****@example.com",
  "accountState": "active|suspended",
  "devices": [
    {
      "id": "uuid",
      "name": "Samsung Galaxy",
      "version": "2.1.0",
      "syncStatus": "synced|pending|error"
    }
  ],
  "lastSyncAt": "2026-12-25T14:30:00Z"
}
```

**KPI (réponse) :**
```json
{
  "indicator": "activeFamilies30Days",
  "value": 1240,
  "masked": false,
  "periodeCalcul": "2026-11-25 au 2026-12-25",
  "dateDerniereActualisation": "2026-12-25T06:00:00Z"
}
```

**Événement d'audit (réponse) :**
```json
{
  "id": "uuid",
  "auteurId": "uuid",
  "auteurEmail": "admin@tiloo.app",
  "action": "family.suspend",
  "cible": "family:uuid",
  "motif": "Demande parent #4521",
  "date": "2026-12-25T14:30:00Z",
  "ip": "203.0.113.45"
}
```

**Contenu éducatif (réponse) :**
```json
{
  "id": "uuid",
  "title": "Les nombres de 1 à 10",
  "type": "activity|video",
  "ageRange": "3-5 ans",
  "category": "mathématiques",
  "language": "fr",
  "status": "brouillon|relecture|publié|retiré",
  "proofOfRights": "url|document-id",
  "publishedAt": "2026-12-25T10:00:00Z",
  "withdrawnAt": null
}
```

---

## 5. Accès motivé aux dossiers sensibles

L'ouverture d'une fiche famille impose le parcours suivant côté API :

1. Recherche par email exact ou identifiant (`GET /families/search`).
2. Vérification des permissions de l'administrateur appelant (Guard).
3. Saisie du motif ou numéro de demande dans le corps de la requête (`GET /families/:id?motif=...` ou header dédié).
4. Vérification du droit d'accès par le serveur (motif valide, rôle autorisé, durée de validité).
5. Retour de la fiche avec les informations strictement nécessaires (email masqué, pas de données enfant).
6. Enregistrement de l'accès dans le journal d'audit (action `family.access`, motif enregistré).

Refus (HTTP 403) si :
- Motif absent ou vide.
- Administrateur sans rôle Support ou Responsable des données.
- Motif expiré ou non approuvé quand une approbation est requise.

---

## 6. Journal d'audit immuable

- Table `audit_logs` : id, auteur_id, action, cible, motif, date, ip, metadata.
- Endpoints `GET` et filtres uniquement.
- Protection base de données : contrainte ou déclencheur empêchant `UPDATE`/`DELETE` sur les logs d'audit, y compris pour le super administrateur.
- Actions tracées obligatoirement : connexion/déconnexion, modification rôles, suspension compte, révocation appareil, publication/retrait contenu, traitement demande suppression, accès fiche famille, modification configuration.

---

## 7. Protection des données enfants

Les réponses API de l'administration ne doivent jamais contenir :

- Mots de passe ou PIN.
- Historiques de navigation.
- Sites visités par un enfant.
- Données détaillées d'usage (temps d'écran, applications utilisées).
- Règles parentales d'une famille.

Les données retournées par les API sont limitées aux besoins du module appelant (minimisation).

---

## 8. Erreurs

Format RFC 9457 :

```json
{
  "type": "https://api.tiloo.app/errors/access-denied",
  "title": "Accès refusé",
  "status": 403,
  "detail": "Vous ne disposez pas des permissions nécessaires pour cette opération.",
  "code": "FAMILY_ACCESS_DENIED"
}
```

Codes d'erreur admin pertinents :
- `ADMIN_AUTHENTICATION_REQUIRED` (401)
- `ADMIN_MFA_REQUIRED` (401)
- `FAMILY_ACCESS_DENIED` (403)
- `FAMILY_MOTIF_REQUIRED` (403)
- `FAMILY_NOT_FOUND` (404)
- `CONTENT_RIGHTS_MISSING` (400)
- `CONTENT_ALREADY_PUBLISHED` (409)
- `AUDIT_LOG_IMMUTABLE` (405)
- `DEVICE_REVOCATION_DENIED` (403)

---

## 9. Pagination et recherche

- Toutes les listes susceptibles de contenir un grand nombre d'éléments sont paginées (pagination serveur).
- Recherche serveur avec limitation des résultats.
- Limites maximales imposées côté serveur.
- Curseur privilégié pour les historiques volumineux (journal d'audit, tickets).

---

## 10. Critères de recette obligatoires (API)

| ID | Scénario | Résultat attendu |
|----|----------|------------------|
| ADM-01 | Un éditeur appelle `GET /families/:id` | HTTP 403 accès refusé par le serveur |
| ADM-02 | Le support appelle `GET /families/:id` sans motif | HTTP 403 accès refusé |
| ADM-03 | Un validateur publie un contenu sans `proofOfRights` | HTTP 400 publication refusée |
| ADM-04 | Une statistique concerne 3 familles | Valeur masquée (`masked: true`) |
| ADM-05 | Tentative `DELETE /audit/logs/:id` par super admin | HTTP 405 opération impossible |
| ADM-06 | Exécution d'une demande d'effacement | Données effacées et preuve d'exécution conservée |
| ADM-07 | Accès à une route admin non autorisée | HTTP 403 accès refusé |
| ADM-08 | Un administrateur désactivé réutilise sa session | Session invalidée, HTTP 401 |
| ADM-09 | Ouverture d'un dossier sensible | Événement journalisé en audit |
| ADM-10 | Accès à une famille hors périmètre du rôle | HTTP 403 accès refusé |

---

## 11. Développement et tests

- Contrats OpenAPI documentés pour tous les endpoints ci-dessus.
- Tests unitaires des règles métier (permissions, cycle de vie contenus, accès motivé).
- Tests d'intégration NestJS + PostgreSQL (repositories, transactions).
- Tests E2E via endpoints HTTP pour les parcours admin critiques.
- Tests de sécurité : élévation de privilèges, accès inter-familles, manipulation de propriétés non autorisées.
- Tests automatisés des permissions (chaque endpoint testé avec chaque rôle).

---

## 12. Points à arbitrer

| Sujet | Décision à prendre |
|-------|--------------------|
| Cumul des rôles | Quels rôles peuvent être cumulés ? |
| Accès aux dossiers | Un motif suffit-il ou faut-il une validation ? |
| MFA | TOTP, passkeys ou les deux ? |
| Suspension | Quelle procédure de contestation pour un parent ? |
| Suppression | Comment gérer les données présentes dans les sauvegardes ? |
| Statistiques | Le seuil de 10 familles est-il définitif ? |
| Conservation | Les durées proposées sont-elles validées ? |
| Conformité | Qui est responsable du traitement et qui pilote les demandes ? |
