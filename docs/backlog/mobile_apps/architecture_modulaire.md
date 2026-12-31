Nous allons développer TILOO progressivement, avec un backlog structuré comme un véritable projet logiciel, et non comme une simple liste de fonctionnalités.

J'ai repris le **cahier des charges TILOO V2.0** pour construire ce découpage. Il y a une règle d'architecture importante à respecter :

- **Flutter / Dart** : interfaces enfant, mode parent, navigation et activités éducatives.
- **Kotlin** : véritable intégration Android du launcher, moteur de règles, mesure du temps, blocage et synchronisation.
- **Room / SQLite** : stockage local, écrit exclusivement par Kotlin.
- **Pigeon / Platform Channels** : échanges typés entre Flutter et Kotlin.
- **Backend NestJS existant** : API centrale à consommer, sans reconstruire inutilement ce qui est déjà développé.

Le développement doit commencer par la **phase 0 : prouver que TILOO fonctionne réellement comme launcher Android et que les mécanismes de blocage du mode standard sont viables**. C'est un préalable obligatoire : inutile de construire toutes les interfaces si Android ne permet pas de garantir le comportement attendu.

## **1. Découpage de l'application en modules**

## **Architecture fonctionnelle de TILOO**

**Application Android TILOO**

Flutter / Dart + Kotlin

**01. Launcher**

Écran HOME, navigation, applications

**02. Applications**

Détection, autorisations, lancement

**03. Profils enfants**

Sélection, identité, tranches d'âge

**04. Moteur de règles**

Autorisations, restrictions, blocage

**05. Temps d'écran**

Compteurs, quotas, horaires

**06. Mode parent**

PIN, actions locales, sécurité

**07. Association & synchronisation**

Appareils, API, fonctionnement hors ligne

**08. Navigateur sécurisé**

WebView, liste blanche, navigation

**09. Espace éducatif**

Activités, vidéos, catalogue

**10. Demandes & notifications**

Demandes enfant, décisions parentales

**11. Statistiques**

Usage, rapports, données incomplètes

**12. Qualité & publication**

Tests, sécurité, compatibilité Android

**Services externes consommés**

API NestJS · PostgreSQL · Firebase Auth (Google uniquement) · Firebase Cloud Messaging · stockage compatible S3

## **2. Ordre de développement**

| Phase   | Modules    | Objectif                                |
| ------- | ---------- | --------------------------------------- |
| Phase 0 | 00, 01, 02 | Prouver le fonctionnement du launcher   |
| Phase 1 | 03, 04     | Profils et moteur de règles             |
| Phase 2 | 05, 06     | Temps d'écran et mode parent            |
| Phase 3 | 07         | Association et synchronisation          |
| Phase 4 | 10, 11     | Demandes et statistiques                |
| Phase 5 | 08         | Navigateur sécurisé                     |
| Phase 6 | 09         | Espace éducatif                         |
| Phase 7 | 12         | Tests complets et préparation du pilote |

Le portail parent et le backend ne sont pas reconstruits dans ce backlog Android : ils constituent des dépendances à intégrer. Le cahier des charges indique notamment que le backend NestJS est déjà implémenté.

## **3. Backlog détaillé de développement**

Voici le backlog initial. Les identifiants sont conçus pour faciliter leur reprise dans Jira Cloud.

# TILOO — Backlog de développement Android

**Version :** 1.0\
**Date :** 31 décembre 2026\
**Référence :** Cahier des charges TILOO V2.0\
**Périmètre :** Application Android enfant\
**Technologies :** Flutter, Dart, Kotlin, Room, Pigeon, Android SDK

## Convention

- **EPIC** : grand module fonctionnel.
- **STORY** : fonctionnalité visible ou capacité métier.
- **TASK** : travail technique nécessaire à une fonctionnalité.
- **MVP** : indispensable à la première version.
- **CONDITIONNEL** : dépend d'une validation technique ou réglementaire.

---

# EPIC 00 — Faisabilité technique et préparation

**Objectif :** vérifier les capacités réelles d'Android avant d'engager le développement complet.

| ID      | Type | Résumé                                                               | Priorité |
| ------- | ---- | -------------------------------------------------------------------- | -------- |
| TIL-001 | TASK | Auditer le projet Flutter existant et son environnement Android      | Haute    |
| TIL-002 | TASK | Vérifier les versions Android et appareils ciblés                    | Haute    |
| TIL-003 | TASK | Créer un prototype d'activité Android HOME                           | Critique |
| TIL-004 | TASK | Vérifier la déclaration de TILOO comme launcher par défaut           | Critique |
| TIL-005 | TASK | Vérifier la détection des applications lançables avec PackageManager | Critique |
| TIL-006 | TASK | Vérifier le lancement d'une application depuis TILOO                 | Critique |
| TIL-007 | TASK | Vérifier le retour vers TILOO après fermeture d'une application      | Critique |
| TIL-008 | TASK | Étudier UsageStatsManager et les autorisations nécessaires           | Haute    |
| TIL-009 | TASK | Tester le mécanisme de blocage en mode standard                      | Critique |
| TIL-010 | TASK | Étudier les restrictions Google Play et les permissions sensibles    | Haute    |
| TIL-011 | TASK | Tester le comportement après redémarrage                             | Haute    |
| TIL-012 | TASK | Rédiger le rapport de faisabilité et les limites constatées          | Haute    |

**Critères de validation :**

- TILOO apparaît dans la liste des applications d'accueil Android.
- L'utilisateur peut définir TILOO comme launcher.
- Les applications lançables sont détectées.
- Une application peut être ouverte depuis TILOO.
- Le retour vers l'environnement TILOO est démontré.
- Le blocage standard est testé et ses limites documentées.
- Les tests sont réalisés sur des appareils physiques, dont Tecno et Infinix.

# EPIC 01 — Socle technique et intégration Flutter/Kotlin

**Objectif :** établir une architecture stable et séparer clairement l'interface Flutter des responsabilités natives Android.

| ID      | Type | Résumé                                                    | Priorité |
| ------- | ---- | --------------------------------------------------------- | -------- |
| TIL-013 | TASK | Nettoyer et configurer le projet Flutter                  | Haute    |
| TIL-014 | TASK | Organiser le projet Flutter par fonctionnalités           | Haute    |
| TIL-015 | TASK | Configurer le module Android Kotlin                       | Critique |
| TIL-016 | TASK | Définir les conventions d'architecture Kotlin             | Haute    |
| TIL-017 | TASK | Configurer Room et les migrations de la base locale       | Haute    |
| TIL-018 | TASK | Configurer Pigeon pour les échanges typés                 | Haute    |
| TIL-019 | TASK | Définir les contrats Flutter/Kotlin                       | Haute    |
| TIL-020 | TASK | Mettre en place la gestion centralisée des erreurs        | Moyenne  |
| TIL-021 | TASK | Configurer les environnements de développement et de test | Moyenne  |

**Contrats Flutter/Kotlin à prévoir :**

- Récupérer les applications installées.
- Lancer une application.
- Récupérer l'état du launcher.
- Récupérer les capacités de l'appareil.
- Récupérer l'état des autorisations.
- Observer les événements Android utiles à l'interface.

**Règle d'architecture :** Kotlin est le seul composant autorisé à écrire dans Room. Flutter transmet des intentions et affiche les données exposées par les interfaces natives.

# EPIC 02 — Launcher Android et environnement enfant

**Objectif :** construire le véritable écran d'accueil Android de TILOO.

| ID      | Type  | Résumé                                                  | Priorité |
| ------- | ----- | ------------------------------------------------------- | -------- |
| TIL-022 | STORY | Déclarer TILOO comme activité HOME Android              | Critique |
| TIL-023 | STORY | Afficher l'écran d'accueil enfant                       | Critique |
| TIL-024 | STORY | Afficher le profil enfant actif                         | Haute    |
| TIL-025 | STORY | Afficher les applications autorisées                    | Critique |
| TIL-026 | STORY | Organiser les applications sous forme de grandes tuiles | Haute    |
| TIL-027 | STORY | Organiser les applications par catégories               | Moyenne  |
| TIL-028 | STORY | Afficher le temps restant sur l'accueil                 | Haute    |
| TIL-029 | STORY | Afficher les accès navigateur, éducation et demandes    | Haute    |
| TIL-030 | STORY | Adapter l'interface à la tranche d'âge                  | Haute    |
| TIL-031 | STORY | Afficher les messages de restriction adaptés à l'enfant | Haute    |
| TIL-032 | STORY | Revenir au sélecteur ou à l'accueil après redémarrage   | Haute    |

**Critères de validation :**

- L'accueil TILOO est utilisé comme écran HOME.
- Les applications interdites ne sont pas affichées.
- Les tuiles sont facilement utilisables sur téléphone et tablette.
- Le temps restant est visible.
- Les appels d'urgence et applications essentielles restent accessibles.

# EPIC 03 — Gestion des applications Android

**Objectif :** détecter, présenter et lancer les applications disponibles sur l'appareil.

| ID      | Type  | Résumé                                                                  | Priorité     |
| ------- | ----- | ----------------------------------------------------------------------- | ------------ |
| TIL-033 | STORY | Détecter les applications lançables                                     | Critique     |
| TIL-034 | STORY | Récupérer les noms et icônes des applications                           | Haute        |
| TIL-035 | STORY | Exclure les composants système non lançables                            | Haute        |
| TIL-036 | STORY | Afficher les applications dans le launcher                              | Critique     |
| TIL-037 | STORY | Lancer une application depuis le launcher                               | Critique     |
| TIL-038 | STORY | Associer une règle à chaque application et profil                       | Critique     |
| TIL-039 | STORY | Bloquer par défaut toute nouvelle application détectée                  | Critique     |
| TIL-040 | STORY | Préserver les applications essentielles                                 | Critique     |
| TIL-041 | TASK  | Étudier et implémenter les restrictions sur les réglages et la boutique | Conditionnel |

**États d'une application :**

1. Toujours autorisée.
2. Autorisée avec limite de temps.
3. Bloquée.

# EPIC 04 — Profils enfants et appareil partagé

**Objectif :** permettre à plusieurs enfants d'utiliser le même appareil avec des environnements distincts.

| ID      | Type  | Résumé                                          | Priorité |
| ------- | ----- | ----------------------------------------------- | -------- |
| TIL-042 | STORY | Afficher le sélecteur de profils                | Haute    |
| TIL-043 | STORY | Sélectionner un profil enfant                   | Haute    |
| TIL-044 | STORY | Afficher l'avatar et le pseudonyme              | Haute    |
| TIL-045 | STORY | Saisir le code de profil facultatif             | Moyenne  |
| TIL-046 | STORY | Charger les applications du profil sélectionné  | Haute    |
| TIL-047 | STORY | Charger les règles propres au profil            | Critique |
| TIL-048 | STORY | Isoler les compteurs de temps entre enfants     | Critique |
| TIL-049 | STORY | Revenir au sélecteur après une veille prolongée | Haute    |

# EPIC 05 — Moteur de règles et restrictions

**Objectif :** centraliser les décisions d'autorisation et de blocage dans un moteur Kotlin indépendant de l'interface.

| ID      | Type | Résumé                                                      | Priorité |
| ------- | ---- | ----------------------------------------------------------- | -------- |
| TIL-050 | TASK | Concevoir le modèle de politique parentale                  | Critique |
| TIL-051 | TASK | Développer le moteur de règles Kotlin                       | Critique |
| TIL-052 | TASK | Gérer les applications toujours autorisées                  | Critique |
| TIL-053 | TASK | Gérer les applications bloquées                             | Critique |
| TIL-054 | TASK | Gérer les plages horaires autorisées                        | Critique |
| TIL-055 | TASK | Gérer les quotas de temps                                   | Critique |
| TIL-056 | TASK | Gérer le verrouillage demandé par le parent                 | Haute    |
| TIL-057 | TASK | Développer l'écran natif de blocage                         | Critique |
| TIL-058 | TASK | Afficher une explication lorsqu'une application est bloquée | Haute    |
| TIL-059 | TASK | Détecter les autorisations retirées lorsque possible        | Haute    |
| TIL-060 | TASK | Tester les priorités et conflits entre règles               | Critique |

**Ordre d'évaluation du moteur :**

1. Urgences et applications essentielles : autorisées.
2. Mode parent actif : autorisé.
3. Verrouillage demandé par le parent : bloqué.
4. Application interdite : bloquée.
5. Heure du coucher ou plage non autorisée : bloquée.
6. Quota épuisé : bloqué.
7. Sinon : autorisé.

# EPIC 06 — Temps d'écran et mesure d'utilisation

**Objectif :** mesurer l'utilisation et appliquer les limites quotidiennes.

| ID      | Type | Résumé                                              | Priorité |
| ------- | ---- | --------------------------------------------------- | -------- |
| TIL-061 | TASK | Intégrer UsageStatsManager                          | Critique |
| TIL-062 | TASK | Détecter les applications utilisées                 | Critique |
| TIL-063 | TASK | Calculer les durées d'utilisation                   | Critique |
| TIL-064 | TASK | Développer le compteur quotidien par enfant         | Critique |
| TIL-065 | TASK | Gérer les quotas selon le jour de la semaine        | Haute    |
| TIL-066 | TASK | Gérer les plages horaires et l'heure du coucher     | Haute    |
| TIL-067 | TASK | Gérer les alertes avant expiration                  | Haute    |
| TIL-068 | TASK | Déclencher le blocage à expiration du quota         | Critique |
| TIL-069 | TASK | Restaurer les compteurs après redémarrage           | Critique |
| TIL-070 | TASK | Gérer le changement manuel de l'heure système       | Haute    |
| TIL-071 | TASK | Gérer le partage du quota entre plusieurs appareils | Haute    |
| TIL-072 | TASK | Enregistrer les événements d'utilisation hors ligne | Haute    |

**Règles de calcul :**

- Le temps est comptabilisé écran allumé, déverrouillé et profil enfant actif.
- Le mode parent ne consomme pas le temps de l'enfant.
- Le calcul utilise une horloge monotone.
- Le quota est partagé entre les appareils après synchronisation.
- Les appels d'urgence ne sont jamais bloqués.

# EPIC 07 — Mode parent local et sécurité PIN

**Objectif :** permettre au parent d'intervenir directement sur l'appareil.

| ID      | Type  | Résumé                                                 | Priorité |
| ------- | ----- | ------------------------------------------------------ | -------- |
| TIL-073 | STORY | Accéder au mode parent depuis TILOO                    | Haute    |
| TIL-074 | STORY | Protéger l'accès par un PIN                            | Critique |
| TIL-075 | TASK  | Stocker une empreinte salée du PIN                     | Critique |
| TIL-076 | TASK  | Gérer les tentatives incorrectes et délais progressifs | Haute    |
| TIL-077 | STORY | Fermer automatiquement le mode parent après inactivité | Haute    |
| TIL-078 | STORY | Changer de profil depuis le mode parent                | Haute    |
| TIL-079 | STORY | Autoriser temporairement une application               | Haute    |
| TIL-080 | STORY | Ajouter du temps à l'enfant                            | Haute    |
| TIL-081 | STORY | Traiter une demande de l'enfant                        | Haute    |
| TIL-082 | STORY | Mettre TILOO en pause                                  | Moyenne  |
| TIL-083 | TASK  | Gérer la récupération du PIN et le code de secours     | Haute    |

# EPIC 08 — Association des appareils et synchronisation

**Objectif :** relier l'application enfant au compte familial et appliquer les règles reçues du serveur.

| ID      | Type  | Résumé                                                        | Priorité |
| ------- | ----- | ------------------------------------------------------------- | -------- |
| TIL-084 | STORY | Afficher le parcours d'association                            | Haute    |
| TIL-085 | STORY | Scanner ou saisir le code d'association                       | Haute    |
| TIL-086 | TASK  | Consommer le code auprès de l'API                             | Critique |
| TIL-087 | TASK  | Stocker la clé d'appareil dans Android Keystore               | Critique |
| TIL-088 | TASK  | Récupérer la politique parentale                              | Critique |
| TIL-089 | TASK  | Enregistrer les règles dans Room                              | Critique |
| TIL-090 | TASK  | Développer la file locale d'événements                        | Haute    |
| TIL-091 | TASK  | Implémenter la synchronisation avec WorkManager               | Haute    |
| TIL-092 | TASK  | Implémenter la gestion des curseurs de synchronisation        | Haute    |
| TIL-093 | TASK  | Gérer les accusés de réception des commandes                  | Haute    |
| TIL-094 | TASK  | Garantir l'idempotence des événements et commandes            | Critique |
| TIL-095 | TASK  | Gérer les conflits de politiques versionnées                  | Haute    |
| TIL-096 | TASK  | Appliquer la dernière politique valide hors ligne             | Critique |
| TIL-097 | TASK  | Effacer les données familiales après révocation de l'appareil | Haute    |

# EPIC 09 — Navigateur sécurisé

**Objectif :** proposer une navigation contrôlée dans un navigateur intégré.

| ID      | Type  | Résumé                                                              | Priorité     |
| ------- | ----- | ------------------------------------------------------------------- | ------------ |
| TIL-098 | STORY | Intégrer Android WebView                                            | Haute        |
| TIL-099 | STORY | Créer l'interface du navigateur                                     | Haute        |
| TIL-100 | TASK  | Implémenter la liste blanche de sites                               | Critique     |
| TIL-101 | TASK  | Contrôler les navigations et redirections                           | Critique     |
| TIL-102 | TASK  | Bloquer les protocoles externes et liens vers d'autres applications | Critique     |
| TIL-103 | TASK  | Désactiver les téléchargements et fenêtres surgissantes             | Haute        |
| TIL-104 | TASK  | Refuser les erreurs de certificat non fiables                       | Critique     |
| TIL-105 | STORY | Afficher une page de blocage                                        | Haute        |
| TIL-106 | STORY | Permettre une demande d'autorisation de site                        | Haute        |
| TIL-107 | TASK  | Enregistrer l'historique selon la politique de conservation         | Haute        |
| TIL-108 | TASK  | Bloquer les autres navigateurs selon les capacités validées         | Conditionnel |

# EPIC 10 — Espace éducatif et ludique

**Objectif :** proposer des activités adaptées à l'âge, sans publicité et utilisables hors ligne.

| ID      | Type  | Résumé                                                 | Priorité |
| ------- | ----- | ------------------------------------------------------ | -------- |
| TIL-109 | STORY | Créer l'accueil de l'espace éducatif                   | Haute    |
| TIL-110 | STORY | Afficher le catalogue par tranche d'âge                | Haute    |
| TIL-111 | STORY | Filtrer les activités par catégorie                    | Haute    |
| TIL-112 | STORY | Développer les activités de lettres et langage         | Haute    |
| TIL-113 | STORY | Développer les activités de chiffres et calcul         | Haute    |
| TIL-114 | STORY | Développer les jeux de logique                         | Haute    |
| TIL-115 | STORY | Intégrer les vidéos éducatives autorisées              | Haute    |
| TIL-116 | TASK  | Mettre en cache les activités pour un usage hors ligne | Haute    |
| TIL-117 | TASK  | Synchroniser le catalogue depuis le serveur            | Haute    |
| TIL-118 | TASK  | Vérifier les droits d'utilisation des contenus         | Critique |

# EPIC 11 — Demandes et notifications

**Objectif :** permettre à l'enfant de solliciter son parent et de recevoir une réponse.

| ID      | Type  | Résumé                                                   | Priorité |
| ------- | ----- | -------------------------------------------------------- | -------- |
| TIL-119 | STORY | Créer l'interface des demandes                           | Haute    |
| TIL-120 | STORY | Demander du temps supplémentaire                         | Haute    |
| TIL-121 | STORY | Demander l'autorisation d'une application                | Haute    |
| TIL-122 | STORY | Demander l'autorisation d'un site                        | Haute    |
| TIL-123 | TASK  | Enregistrer les demandes hors ligne                      | Haute    |
| TIL-124 | TASK  | Gérer les états des demandes                             | Haute    |
| TIL-125 | STORY | Afficher la réponse du parent                            | Haute    |
| TIL-126 | TASK  | Intégrer les notifications FCM                           | Moyenne  |
| TIL-127 | TASK  | Afficher les messages de restriction et alertes de temps | Haute    |

# EPIC 12 — Statistiques, tests et publication

**Objectif :** fiabiliser l'application et préparer le pilote familial.

| ID      | Type  | Résumé                                                    | Priorité |
| ------- | ----- | --------------------------------------------------------- | -------- |
| TIL-128 | STORY | Afficher le temps total d'utilisation                     | Haute    |
| TIL-129 | STORY | Afficher le temps par application                         | Haute    |
| TIL-130 | TASK  | Signaler les périodes de données incomplètes              | Haute    |
| TIL-131 | TASK  | Tester le moteur de règles                                | Critique |
| TIL-132 | TASK  | Tester les calculs de temps                               | Critique |
| TIL-133 | TASK  | Tester les scénarios hors ligne                           | Critique |
| TIL-134 | TASK  | Tester les redémarrages et mises à jour                   | Haute    |
| TIL-135 | TASK  | Tester sur Tecno, Infinix, Samsung et Xiaomi              | Critique |
| TIL-136 | TASK  | Tester les performances et la consommation batterie       | Haute    |
| TIL-137 | TASK  | Réaliser une revue de sécurité Android                    | Critique |
| TIL-138 | TASK  | Vérifier la conformité Google Play Familles               | Critique |
| TIL-139 | TASK  | Préparer le build de test Android                         | Haute    |
| TIL-140 | TASK  | Préparer la documentation d'installation et d'utilisation | Moyenne  |

---

## Dépendances et règles de livraison

1. EPIC 00 doit être validé avant d'engager les mécanismes de blocage.
2. EPIC 01 constitue le socle technique.
3. EPIC 02 et EPIC 03 forment le premier launcher utilisable.
4. EPIC 04, EPIC 05 et EPIC 06 permettent d'appliquer les règles par enfant.
5. EPIC 07 et EPIC 08 permettent la gestion locale et distante.
6. Les EPIC 09, 10 et 11 complètent les fonctionnalités MVP.
7. EPIC 12 valide la qualité avant le pilote.

## Règles de développement

- Une fonctionnalité doit être testable avant de passer à la suivante.
- Le moteur de règles reste indépendant de Flutter.
- Les règles doivent fonctionner lorsque Flutter n'est pas ouvert.
- Room est écrit exclusivement par Kotlin.
- Les restrictions ne doivent jamais bloquer les appels d'urgence.
- Une panne réseau ne doit pas supprimer les dernières règles valides.
- Aucune fonction de surveillance cachée ne doit être ajoutée.
- Chaque ticket doit avoir des critères d'acceptation et des tests.
- Toute modification passe par une branche de travail et une Pull Request.
- Les valeurs marquées d'un astérisque dans le cahier des charges doivent être confirmées avant leur implémentation définitive.

## **4. Notre premier sprint : construire le socle du launcher**

Je propose de ne pas commencer par les écrans de profils, les couleurs ou les animations. Il faut d'abord démontrer que le cœur Android fonctionne.

**Sprint 1 — Launcher Android**

Priorité critique

Périmètre initial : TIL-001 à TIL-007 et TIL-015, selon les dépendances.

0 / 8 terminées

0 %

TIL-001

Auditer le projet Flutter existant

TIL-002

Vérifier l'environnement Android

TIL-003

Créer le prototype de l'activité HOME

TIL-004

Déclarer TILOO comme launcher Android

TIL-005

Lister les applications lançables

TIL-006

Lancer une application depuis TILOO

TIL-007

Vérifier le retour vers TILOO

TIL-015

Configurer le socle Kotlin

Copier les tâches terminées

**Critère de réussite du premier sprint :** depuis un appareil Android physique, TILOO est sélectionnable comme écran d'accueil, affiche les applications lançables et permet de les ouvrir.

## **5. Avant de commencer à modifier le code**

J'ai connaissance de ton projet Flutter situé dans :

`C:\Users\Aristide Adouko\Downloads\tiloo\com.tiloo.app`

Les dernières informations disponibles indiquent que `flutter pub get` et `flutter analyze` fonctionnaient, mais que `main.dart` contenait encore l'application compteur par défaut. Je ne considère pas ces informations comme une vérification de l'état actuel.

**Première étape : faisons un audit de l'état réel du projet.** Envoie-moi le résultat de ces commandes PowerShell, exécutées depuis le dossier du projet :

```powershell
Get-ChildItem
Get-ChildItem .\lib -Recurse
Get-Content .\pubspec.yaml
Get-Content .\android\app\src\main\AndroidManifest.xml
Get-Content .\lib\main.dart
```

À partir de ces éléments, nous commencerons par le ticket TIL-001 et avancerons ticket par ticket, sans écraser inutilement le travail déjà effectué.