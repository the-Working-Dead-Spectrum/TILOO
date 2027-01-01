# TILOO : recommandations au 31 décembre 2026

Ces recommandations viennent d’une lecture des fichiers du projet. Rien n’a été compilé ni exécuté : les anomalies ci-dessous sont à confirmer par un test.

## 1. En bref

Le portail parent et le backend sont nettement plus avancés que ne l’indique la feuille de route. Le point faible est **le lien entre l’application enfant et le serveur** : en l’état, un appareil ne peut ni s’associer correctement, ni recevoir des règles, ni remonter son temps d’écran.

La priorité est donc de faire fonctionner un parcours complet, de bout en bout, avant d’ouvrir de nouveaux chantiers (éducatif, navigateur, administration).

## 2. La feuille de route à corriger

| Sujet | La feuille de route dit | Le code montre |
|---|---|---|
| Portail parent (§15) | Tout à faire | Connexion, inscription, tableau de bord, enfants, appareils, demandes, rapports et temps sont écrits et reliés à l’API |
| Room (§6) | À faire | Entités, DAO, base, repository et canal Flutter existent |
| Backend (§16) | À auditer | Profils, association par code, demandes, temps supplémentaire et rapports existent |
| Authentification | NestJS + Argon2id, Firebase pour Google seul | Firebase gère aussi e-mail et mot de passe |
| Association | QR code | Code à 6 caractères |
| Pigeon | Décision retenue | Un contrat existe, mais la communication passe par `MethodChannel` |
| Ordre (§23) | Commence par Room | L’étude de faisabilité du blocage (EPIC 00) n’y figure pas |

Recommandation : marquer ces lignes « partiel » et ne cocher « réalisé » qu’après un test de bout en bout.

## 3. Blocages à traiter en premier

### 3.1 Application Android

1. **Mauvaise adresse d’association.** L’application appelle `/api/v1/pairing/validate`. Le serveur expose `/api/v1/devices/pair` et attend `code` et `name`.
2. **Pas d’accès Internet en version release.** La permission `INTERNET` n’est déclarée que dans les manifestes `debug` et `profile`.
3. **Stockage du jeton défaillant.** `KeystoreHelper` ne conserve pas le vecteur d’initialisation, donc le jeton ne peut pas être déchiffré. Le fournisseur passé à `Cipher` devrait aussi provoquer une erreur. Comme le serveur consomme le code avant cet enregistrement, chaque essai raté gaspille un code et crée un appareil fantôme.
4. **Réponses envoyées depuis le mauvais thread.** `MainActivity` appelle `result.success` depuis `Dispatchers.IO`, alors que Flutter exige le thread principal.
5. **Création de profil sur l’appareil.** Un écran de création existe encore, contrairement à la décision prise.

### 3.2 Backend

1. **Aucune authentification d’appareil.** L’appareil reçoit un jeton, mais aucune route ne l’accepte. Les routes de synchronisation, de commandes et de demandes exigent un compte parent. C’est le blocage central.
2. **`lastSyncAt` n’est jamais mis à jour** dans le code lu. Le portail affichera les appareils « Hors ligne ».
3. **Les règles d’applications sont inutilisables depuis le portail.** Rien n’y crée ni ne publie de politique. Accepter une demande d’application ou de site échoue donc sans politique publiée.
4. **Une politique publiée est figée.** Elle ne peut plus être modifiée, et une seule peut être créée par enfant.
5. **Jeton d’appareil exposé.** Il est stocké en clair et renvoyé au parent par `GET /devices`. Il faut le hacher et ne plus le renvoyer.
6. **Retrait d’appareil fragile.** Seuls les profils sont détachés. Un appareil ayant des commandes ou des sessions risque de ne pas pouvoir être supprimé.
7. **Schéma de base incertain.** Du SQL brut utilise des colonnes et des tables absentes de `schema.prisma`, et `introspection.prisma` décrit une autre structure. Il faut comparer avec la base réelle, puis n’avoir qu’une seule référence avec des migrations.

### 3.3 Portail parent

- **Ne pas lancer `redesign.mjs`**, y compris avec `--restore` : il peut remplacer des pages actuelles par d’anciennes pages à données fictives. Supprimer ce script et `.redesign-backup` après vérification dans Git.
- « Commande envoyée » ne garantit rien tant qu’aucun appareil ne lit les commandes. Afficher plutôt « En attente », puis « Appliquée » après accusé de réception.

## 4. Décisions à prendre

| Question | Recommandation | Raison |
|---|---|---|
| Qui gère e-mail et mot de passe ? | **Garder Firebase** | Déjà en place. Retirer ensuite le code JWT et Argon2 inutilisé, dont la clé de secours `fallback-secret` |
| QR code ou code saisi ? | **Code à 6 caractères pour le MVP** | Déjà écrit côté serveur et portail. Le QR viendra ensuite |
| Pigeon maintenant ? | **Après le parcours complet** | Migrer un canal qui fonctionne est plus sûr |
| Où créer les profils ? | **Portail uniquement** | Confirme la décision existante : le serveur fait foi, Room garde une copie |
| Nom du paquet Android ? | **Remplacer `com.example.tiloo_app` tôt** | Google Play refuse `com.example`, et le changer après diffusion crée une autre application |

## 5. Plan recommandé

### Lot 0 : lever le risque principal (en parallèle du lot 1)

Prototyper le blocage sur au moins deux téléphones réels (par exemple Tecno et Infinix). Un launcher seul n’empêche pas d’ouvrir une application par une notification ou les applications récentes.

**Terminé quand :** on sait par écrit ce qui peut être bloqué, avec quelles autorisations, et ce que Google Play accepte.

### Lot 1 : associer et recevoir les profils

- Corriger les points Android 1 à 4.
- Créer l’authentification par jeton d’appareil, avec le bon contexte de famille pour les règles d’accès en base.
- Créer une route qui renvoie à l’appareil ses profils liés et leur limite quotidienne.
- Faire correspondre les champs (`pseudonym` / `nickname`, `ageBand` / `ageGroupIndex`, `avatar` / `avatarId`).
- Retirer la création de profil et les profils de démonstration.

**Terminé quand :** un profil créé sur le portail apparaît sur le téléphone, puis reste visible hors ligne après redémarrage.

### Lot 2 : appliquer une première règle

- Mesurer le temps d’écran et l’envoyer au serveur, sans doublon en cas de renvoi.
- Appliquer la limite quotidienne et le temps supplémentaire.
- Recevoir `LOCK` et `UNLOCK` et accuser réception.

**Terminé quand :** le parent voit le temps réel sur le portail et l’enfant est bloqué à l’épuisement du quota, dans les limites établies au lot 0.

### Lot 3 : mode parent et applications

- PIN parent local.
- Cycle de vie des politiques : brouillon, publication, nouvelle version.
- Remontée des applications installées et blocage par défaut des nouvelles.
- Demandes envoyées par l’enfant.

### Lot 4 : le reste du MVP

Navigateur, contenus éducatifs, notifications, administration, puis pilote.

## 6. Points à ne pas repousser

- **Droit et données des mineurs :** lancer tôt les démarches ARTCI et le choix du pays d’hébergement, car ils peuvent modifier l’architecture.
- **Migrations Room :** retirer `fallbackToDestructiveMigration()` avant le pilote, sinon une mise à jour peut effacer les données locales.
- **Publication :** remplacer la signature de debug utilisée en release.
- **Périmètre :** le MVP décrit est très large. Envisager de reporter les 60 contenus éducatifs et une partie de l’administration après le premier pilote. C’est un choix produit qui modifie le critère de fin (§25).

## 7. Prochaine action

Ouvrir trois tickets, dans cet ordre :

1. Authentification par jeton d’appareil et route de récupération des profils.
2. Correction de l’association Android (adresse, corps, permission, Keystore, thread).
3. Prototype de blocage sur téléphones réels.
