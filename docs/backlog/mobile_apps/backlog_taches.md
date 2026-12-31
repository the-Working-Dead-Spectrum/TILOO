# Backlog de tâches — TILOO Mobile (Application enfant Android)

**Projet :** TILOO — Contrôle parental enfant  
**Version :** 1.0  
**Date :** 31 décembre 2026  
**Référence :** docs/backlog/mobile_apps/architecture_modulaire.md et architecture_v2.md  
**Périmètre :** Application Android enfant (Flutter + Kotlin)

---

## Convention

- **EPIC** : grand module fonctionnel
- **TÂCHE** : travail concret et actionnable
- **CRITÈRE DE FIN** : définition de "fait" (Definition of Done)
- **[x] Réalisé / [ ] À faire / [~] Partiel** — état de suivi à cocher pendant l'exécution

---

## Phase 0 — Faisabilité technique du launcher (priorité critique)

Objectif : prouver que TILOO peut fonctionner comme vrai launcher Android sur des appareils physiques avant de construire le reste. EPIC 00 doit être validé avant tout mécanisme de blocage.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-001 | Auditer le projet Flutter existant (pubspec.yaml, main.dart, AndroidManifest.xml, build.gradle.kts, lib/) | Rapport d'audit écrit, état du projet connu | [ ] |
| TIL-002 | Vérifier les versions Android et appareils ciblés (minSdk/targetSdk, appareils physiques : Tecno, Infinix, Samsung, Xiaomi) | Cible Android documentée | [ ] |
| TIL-003 | Créer un prototype d'activité Android HOME (déclarer l'activité comme launcher dans AndroidManifest.xml) | TILOO apparaît dans la liste des launchers | [ ] |
| TIL-004 | Vérifier la déclaration de TILOO comme launcher par défaut | Utilisateur peut définir TILOO comme launcher | [ ] |
| TIL-005 | Vérifier la détection des applications lançables avec PackageManager | Apps détectées et listées | [ ] |
| TIL-006 | Vérifier le lancement d'une application depuis TILOO | App se lance depuis TILOO | [ ] |
| TIL-007 | Vérifier le retour vers TILOO après fermeture d'une application | Retour vers TILOO démontré | [ ] |
| TIL-008 | Étudier UsageStatsManager et les autorisations nécessaires | Autorisations identifiées | [ ] |
| TIL-009 | Tester le mécanisme de blocage en mode standard (sans Device Owner) | Limites du blocage standard documentées | [ ] |
| TIL-010 | Étudier les restrictions Google Play et permissions sensibles | Restrictions identifiées | [ ] |
| TIL-011 | Tester le comportement après redémarrage de l'appareil | Comportement post-redémarrage validé | [ ] |
| TIL-012 | Rédiger le rapport de faisabilité et les limites constatées | Rapport de faisabilité rédigé | [ ] |
| TIL-015 | Configurer le socle Kotlin (module Android, build) | Module Kotlin compilable | [ ] |

---

## Phase 1 — Socle technique Flutter / Kotlin

Objectif : établir une architecture stable et séparer clairement l'interface Flutter des responsabilités natives Android.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-013 | Définir l'architecture globale des modules (organiser lib/ par fonctionnalités) | Arborescence Flutter claire | [ ] |
| TIL-014 | Définir les contrats de communication Flutter/Kotlin | Contrats documentés | [ ] |
| TIL-016 | Mettre en place Pigeon pour les communications typées | Pigeon fonctionnel, typage strict | [ ] |
| TIL-017 | Organiser les services, repositories et modèles Flutter | Séparation des responsabilités côté Dart | [ ] |
| TIL-018 | Organiser les packages et modules Kotlin | Arborescence Kotlin claire | [ ] |
| TIL-019 | Mettre en place la gestion centralisée des erreurs | Erreurs centralisées, pas de crash silencieux | [ ] |
| TIL-020 | Mettre en place les journaux techniques sans données sensibles | Logs sécurisés | [ ] |
| TIL-021 | Configurer les tests unitaires et d'intégration du socle | Tests du socle passent | [ ] |
| TIL-017 (suite) | Configurer Room et les migrations de la base locale (dépendances Room/KSP) | Room configuré | [ ] |

**Règle d'architecture :** Kotlin est le seul composant autorisé à écrire dans Room. Flutter transmet des intentions et affiche les données exposées par les interfaces natives.

---

## Phase 2 — Profils enfants et base Room (EPIC 04)

Objectif : supprimer les profils fictifs et disposer de vrais profils persistés localement.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| — | Vérifier l'intégration Room et KSP | Room compilable | [ ] |
| — | Créer l'entité ChildProfileEntity (id, pseudonyme, avatar, langue, tranche d'âge, statut, actif) | Entité Room créée | [ ] |
| — | Définir les champs conformément au modèle fonctionnel ChildProfile | Champs alignés avec le modèle Dart | [ ] |
| — | Créer le DAO des profils (insert, update, delete, getById, getAll, getActive) | DAO fonctionnel | [ ] |
| — | Créer la classe TilooDatabase (base Room, version initiale, export de schéma) | Base Room instanciable | [ ] |
| — | Définir la version initiale de la base | Version 1 définie | [ ] |
| — | Définir les stratégies de migration | Stratégie documentée | [ ] |
| — | Créer le repository Kotlin des profils | Repository créé | [ ] |
| — | Tester les opérations CRUD | Tests CRUD passent | [ ] |
| — | Vérifier la conservation des données après redémarrage | Données conservées | [ ] |
| — | Exposer les opérations de lecture des profils à Flutter (MethodChannel → Pigeon) | Flutter peut lire les profils | [ ] |
| — | Exposer les changements de profil actif | Changement répercuté vers Flutter | [ ] |
| — | Exposer les états des profils (actif/inactif/supprimé) | États exposés | [ ] |
| — | Connecter le repository Kotlin au contrat Pigeon | Intégration repo → Pigeon → Flutter fonctionnelle | [ ] |
| — | Adapter le modèle Dart ChildProfile aux données natives | Modèle Dart mis à jour | [ ] |
| — | Remplacer les profils fictifs par les profils de Room | Plus de profils fictifs en dur | [ ] |
| — | Gérer le cas où aucun profil n'est associé à l'appareil | Écran d'invite à créer/associer un profil | [ ] |
| — | Gérer les profils désactivés et supprimés (soft delete, filtrage) | Gestion des états | [ ] |
| — | Tester plusieurs profils sur un même appareil (basculer, isolation) | Multi-profil fonctionnel | [ ] |

**Règle :** l'appareil reçoit les profils créés côté parent. Il ne devient pas un outil autonome de création de profils enfants.

---

## Phase 3 — Launcher Android complet (EPIC 02 + EPIC 03)

Objectif : construire le véritable écran d'accueil Android de TILOO et gérer les applications.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-022 | Déclarer TILOO comme activité HOME Android (IntentFilter HOME/MAIN/LAUNCHER/DEFAULT) | Déclaration faite | [ ] |
| TIL-023 | Détecter les applications lançables (PackageManager) | Apps détectées | [ ] |
| TIL-024 | Récupérer les noms et icônes des applications | Noms et icônes disponibles | [ ] |
| TIL-025 | Lancer les applications depuis TILOO | App lancable | [ ] |
| TIL-026 | Gérer le retour d'une application vers TILOO (onResume, onRestart) | Retour géré | [ ] |
| TIL-027 | Gérer la reprise du launcher après veille | Reprise après veille fonctionnelle | [ ] |
| TIL-028 | Afficher le sélecteur de profils au démarrage | Sélecteur affiché avant l'accueil | [ ] |
| TIL-029 | Afficher l'accueil correspondant au profil actif | Accueil personnalisé | [ ] |
| TIL-030 | Afficher uniquement les applications autorisées (filtrage par moteur de règles) | Seules apps autorisées visibles | [ ] |
| TIL-031 | Afficher les restrictions avec messages adaptés à l'enfant (selon tranche d'âge) | Messages enfant affichés | [ ] |
| TIL-032 | Gérer le redémarrage de l'appareil et reprise du launcher (BOOT_COMPLETED) | Reprise après reboot | [ ] |
| TIL-033 | Détecter les applications installées et lançables | Détection stable | [ ] |
| TIL-034 | Enregistrer les applications détectées dans le système de données (Room) | Apps enregistrées | [ ] |
| TIL-035 | Associer les applications aux appareils | Association app ↔ device faite | [ ] |
| TIL-036 | Gérer les trois états d'autorisation par profil (Toujours autorisée / Limitée / Bloquée) | États gérés | [ ] |
| TIL-037 | Bloquer par défaut toute nouvelle application détectée | Blocage par défaut actif | [ ] |
| TIL-038 | Identifier et préserver les applications essentielles (téléphone, urgences) | Apps essentielles préservées | [ ] |
| TIL-039 | Bloquer les paramètres système et les boutiques lorsque techniquement possible | Paramètres bloqués si possible | [ ] |
| TIL-040 | Transmettre la liste des applications au backend (API NestJS) | Liste transmise | [ ] |
| TIL-041 | Afficher et gérer les autorisations depuis le portail parent | Portail parent prêt | [ ] |

**États d'une application :** 1. Toujours autorisée. 2. Autorisée avec limite de temps. 3. Bloquée.

---

## Phase 4 — Moteur de règles parentales (EPIC 05)

Objectif : disposer d'un moteur natif qui décide si une application ou une action est autorisée à un instant donné.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-050 | Concevoir le modèle de politique parentale | Modèle conçu | [ ] |
| TIL-051 | Développer le moteur de règles Kotlin (indépendant de Flutter) | Moteur Kotlin écrit | [ ] |
| TIL-052 | Définir les versions des politiques | Versioning géré | [ ] |
| TIL-053 | Évaluer les applications autorisées ou bloquées (isAllowed) | Évaluation fonctionne | [ ] |
| TIL-054 | Gérer les plages horaires autorisées | Plages horaires configurables | [ ] |
| TIL-055 | Gérer les heures de coucher | Heure de coucher appliquée | [ ] |
| TIL-056 | Gérer les quotas de temps | Quotas configurables | [ ] |
| TIL-057 | Gérer les applications essentielles et urgences (jamais bloquées) | Urgences préservées | [ ] |
| TIL-058 | Gérer les commandes de verrouillage et réactivation | Commandes appliquées | [ ] |
| TIL-059 | Gérer les règles hors ligne (dernière politique valide) | Hors ligne fonctionnel | [ ] |
| TIL-060 | Tester les priorités et conflits de règles | Conflits résolus, tests passent | [ ] |

**Ordre d'évaluation du moteur :**
1. Urgences et applications essentielles : autorisées
2. Mode parent actif : autorisé
3. Verrouillage demandé par le parent : bloqué
4. Application interdite : bloquée
5. Heure du coucher ou plage non autorisée : bloquée
6. Quota épuisé : bloqué
7. Sinon : autorisé

---

## Phase 5 — Temps d'écran et mesure d'utilisation (EPIC 06)

Objectif : mesurer et contrôler réellement le temps d'utilisation de chaque enfant.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-061 | Mettre en place la mesure native du temps (UsageStatsManager, foreground detection) | Mesure native active | [ ] |
| TIL-062 | Identifier le profil actif et l'application au premier plan | Profil + app identifiés | [ ] |
| TIL-063 | Compter uniquement le temps écran allumé et déverrouillé | Temps réel mesuré | [ ] |
| TIL-064 | Exclure le mode parent du temps enfant | Mode parent exclu du comptage | [ ] |
| TIL-065 | Gérer les quotas quotidiens selon les jours de la semaine | Quotas journaliers actifs | [ ] |
| TIL-066 | Gérer les plages horaires autorisées | Plages d'usage appliquées | [ ] |
| TIL-067 | Gérer les heures de coucher | Coupure à l'heure de coucher | [ ] |
| TIL-068 | Gérer le temps supplémentaire accordé par le parent | Temps bonus possible | [ ] |
| TIL-069 | Afficher les alertes avant expiration | Alertes affichées | [ ] |
| TIL-070 | Déclencher le blocage lorsque le quota est épuisé | Blocage automatique par quota | [ ] |
| TIL-071 | Restaurer les compteurs après redémarrage | Compteurs restaurés | [ ] |
| TIL-072 | Gérer les changements d'heure et incohérences d'horloge | Anti-triche heure en place | [ ] |

**Règles de calcul :**
- Temps = écran allumé, déverrouillé, profil enfant actif
- Mode parent ne consomme pas le temps de l'enfant
- Horloge monotone
- Quota partagé entre appareils après synchronisation
- Appels d'urgence jamais bloqués

---

## Phase 6 — Mode parent local et sécurité PIN (EPIC 07)

Objectif : permettre au parent d'intervenir directement sur l'appareil sans passer par Internet.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-073 | Créer l'accès au mode parent depuis TILOO | Accès créé | [ ] |
| TIL-074 | Créer l'écran de saisie du PIN | Écran PIN fonctionnel | [ ] |
| TIL-075 | Définir et sécuriser le PIN parent (création, modification) | PIN défini | [ ] |
| TIL-076 | Stocker uniquement une empreinte salée du PIN (pas de PIN en clair) | Empreinte stockée | [ ] |
| TIL-077 | Mettre en place les délais progressifs après erreurs | Délais appliqués | [ ] |
| TIL-078 | Conserver les délais de sécurité après redémarrage | Délais persistants | [ ] |
| TIL-079 | Fermer automatiquement le mode parent après inactivité | Fermeture auto après timeout | [ ] |
| TIL-080 | Permettre le changement de profil depuis le mode parent | Changement possible | [ ] |
| TIL-081 | Permettre l'ajout de temps et l'autorisation d'applications | Interventions parent possibles | [ ] |
| TIL-082 | Permettre le traitement des demandes et la pause de TILOO | Demandes traitées, pause fonctionnelle | [ ] |
| TIL-083 | Gérer la récupération du PIN et le code de secours | Récupération possible | [ ] |

---

## Phase 7 — Association des appareils et synchronisation (EPIC 08)

Objectif : relier l'application Android à la famille du parent et synchroniser les règles.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-084 | Générer un code d'association à usage unique | Code généré | [ ] |
| TIL-085 | Générer et afficher un QR code d'association | QR généré et scannable | [ ] |
| TIL-086 | Gérer l'expiration du code | Expiration gérée | [ ] |
| TIL-087 | Valider l'association côté backend (API NestJS) | Association validée | [ ] |
| TIL-088 | Émettre un jeton propre à chaque appareil | Jeton émis | [ ] |
| TIL-089 | Stocker les clés et jetons dans Android Keystore | Clés dans Keystore | [ ] |
| TIL-090 | Associer plusieurs profils à un appareil | Multi-profil device fonctionnel | [ ] |
| TIL-091 | Mettre en place la synchronisation initiale | Sync initiale des profils et politiques | [ ] |
| TIL-092 | Mettre en place l'envoi des événements locaux | Événements envoyés au backend | [ ] |
| TIL-093 | Mettre en place la récupération des nouvelles politiques | Politiques récupérées | [ ] |
| TIL-094 | Mettre en place la réception et l'application des commandes | Commandes parent appliquées | [ ] |
| TIL-095 | Gérer les accusés de réception et l'idempotence | Idempotence garantie | [ ] |
| TIL-096 | Mettre en place les tâches WorkManager (sync différée) | WorkManager configuré | [ ] |
| TIL-097 | Gérer la révocation d'un appareil et suppression des données familiales | Révocation propre, wipe local | [ ] |

**Fonctionnement hors ligne :** dernière politique valide conservée, file d'événements locaux.

---

## Phase 8 — Navigateur sécurisé (EPIC 09)

Objectif : intégrer un navigateur enfant avec contrôle des sites autorisés.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-098 | Créer le navigateur intégré basé sur Android WebView | WebView intégré | [ ] |
| TIL-099 | Créer la navigation et contrôles de base (avant, arrière, actualiser, adresse) | Navigation de base | [ ] |
| TIL-100 | Mettre en place une liste blanche de sites | Liste blanche active | [ ] |
| TIL-101 | Appliquer les listes selon les tranches d'âge | Filtres différenciés par âge | [ ] |
| TIL-102 | Permettre au parent d'ajouter ou retirer des sites | Gestion des sites fonctionnelle | [ ] |
| TIL-103 | Contrôler les navigations et redirections | Contrôle de navigation actif | [ ] |
| TIL-104 | Bloquer les protocoles externes et liens vers d'autres applications | Protocoles bloqués | [ ] |
| TIL-105 | Désactiver les téléchargements et fenêtres surgissantes | Téléchargements désactivés | [ ] |
| TIL-106 | Créer la page de blocage et mécanisme de demande | Page de blocage affichée | [ ] |
| TIL-107 | Enregistrer l'historique et événements de blocage | Historique enregistré | [ ] |
| TIL-108 | Bloquer les autres navigateurs via le moteur de règles | Autres navigateurs bloqués | [ ] |

**Note :** le filtrage concerne uniquement le navigateur TILOO, pas tout Internet sur l'appareil.

---

## Phase 9 — Espace éducatif et ludique (EPIC 10)

Objectif : proposer un environnement éducatif adapté à chaque âge, utilisable hors ligne.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-109 | Concevoir l'architecture de l'espace éducatif | Architecture conçue | [ ] |
| TIL-110 | Créer le catalogue de contenus | Catalogue créé | [ ] |
| TIL-111 | Gérer les tranches d'âge et catégories (3–5, 6–9, 10–13 ans) | Tranches gérées | [ ] |
| TIL-112 | Créer les activités de lettres et langage (5 par tranche d'âge) | Activités lettres créées | [ ] |
| TIL-113 | Créer les activités de chiffres et calcul (5 par tranche d'âge) | Activités chiffres créées | [ ] |
| TIL-114 | Créer les jeux de logique (5 par tranche d'âge) | Jeux de logique créés | [ ] |
| TIL-115 | Intégrer les vidéos éducatives autorisées (5 par tranche d'âge) | Vidéos intégrées | [ ] |
| TIL-116 | Mettre en place le stockage local des activités | Stockage local/cache offline | [ ] |
| TIL-117 | Mettre en place la mise à jour du catalogue depuis le serveur | Catalogue synchronisable | [ ] |
| TIL-118 | Tester l'espace éducatif hors ligne | Usage sans réseau validé | [ ] |

**Contraintes :** pas de publicité, pas de suggestion externe, téléchargements Wi-Fi par défaut, droits/licences vérifiés pour chaque contenu.

---

## Phase 10 — Demandes et notifications (EPIC 11)

Objectif : permettre à l'enfant de demander une autorisation et au parent de répondre.

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-119 | Créer l'interface des demandes enfant | Interface créée | [ ] |
| TIL-120 | Permettre de demander du temps supplémentaire | Demande de bonus temps | [ ] |
| TIL-121 | Permettre de demander une application | Demande d'autorisation app | [ ] |
| TIL-122 | Permettre de demander l'accès à un site | Demande de site web | [ ] |
| TIL-123 | Gérer les réponses depuis le PIN parent (mode parent local) | Réponses depuis PIN | [ ] |
| TIL-124 | Gérer les réponses depuis le portail parent | Réponses depuis portail | [ ] |
| TIL-125 | Gérer les états et expirations des demandes (En attente / Acceptée / Refusée / Expirée) | États gérés | [ ] |
| TIL-126 | Intégrer Firebase Cloud Messaging | FCM intégré | [ ] |
| TIL-127 | Gérer les notifications destinées au parent et à l'enfant | Notifications actives | [ ] |

**Contraintes :** limite de demandes en attente par profil, conservation hors ligne, expiration des demandes de temps à minuit, réponse jamais annoncée comme appliquée sans confirmation réelle.

---

## Phase 11 — Statistiques et administration (EPIC 12 partie 1)

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| TIL-128 | Enregistrer les sessions d'utilisation | Sessions enregistrées | [ ] |
| TIL-129 | Calculer le temps total par enfant | Temps total calculé | [ ] |
| TIL-130 | Calculer le temps par application | Temps par application calculé | [ ] |
| TIL-131 | Afficher les statistiques quotidiennes et sur 7 jours | Stats affichées | [ ] |
| TIL-132 | Signaler les périodes de données incomplètes | Incomplétude signalée | [ ] |

---

## Phase 12 — Tests, qualité, sécurité, conformité et publication (EPIC 12 partie 2-4)

| ID | Tâche | Critère de fin | État |
|----|-------|----------------|------|
| — | Tester le moteur de règles (tests unitaires d'évaluation) | Moteur testé | [ ] |
| — | Tester les calculs de temps | Calculs testés | [ ] |
| — | Tester les migrations Room | Migrations testées | [ ] |
| — | Tester les communications Flutter/Kotlin | Communications testées | [ ] |
| — | Tester la synchronisation | Sync testée | [ ] |
| — | Tester les conflits de synchronisation | Conflits gérés | [ ] |
| — | Tester le fonctionnement hors ligne | Dernière politique appliquée sans réseau | [ ] |
| — | Tester les redémarrages et mises à jour | Reprise correcte après reboot | [ ] |
| — | Tester les changements d'heure et incohérences | Anti-triche validé | [ ] |
| — | Tester les restrictions et contournements | Restrictions validées | [ ] |
| — | Tester les appels d'urgence | Urgences jamais bloquées | [ ] |
| — | Tester les appareils physiques de différentes marques (Tecno, Infinix, Samsung, Xiaomi) | Multi-marque testé | [ ] |
| — | Vérifier les performances et consommation batterie | Performances OK | [ ] |
| — | Réaliser une revue de sécurité Android (OWASP MASVS) | Revue sécurité effectuée | [ ] |
| — | Vérifier la conformité Google Play Familles | Conformité Play validée | [ ] |
| — | Préparer la signature de production (keystore de release) | Signé | [ ] |
| — | Préparer les variantes de build (debug/release) | Builds prêts | [ ] |
| — | Configurer l'intégration continue | CI/CD configuré | [ ] |
| — | Préparer captures d'écran et ressources Google Play | Assets prêts | [ ] |
| — | Préparer la fiche de présentation | Fiche prête | [ ] |
| — | Préparer les déclarations de permissions | Déclarations faites | [ ] |
| — | Préparer les informations de confidentialité | Politique de confidentialité prête | [ ] |
| — | Réaliser le pilote auprès de familles (20 familles) | Pilote concluant | [ ] |
| — | Corriger les problèmes issus du pilote | Problèmes corrigés | [ ] |
| — | Publier TILOO sur Google Play | Publié | [ ] |

---

## Critère de fin du projet MVP

TILOO ne sera pas considéré comme terminé simplement parce que l'APK compile. Le MVP est terminé lorsque :

- [ ] Un parent peut créer son compte et se connecter
- [ ] Un parent peut créer plusieurs profils enfants
- [ ] Un parent peut associer un appareil Android
- [ ] Les profils sont récupérés et stockés dans Room
- [ ] L'enfant peut sélectionner son profil
- [ ] TILOO fonctionne comme véritable launcher
- [ ] Seules les applications autorisées sont accessibles dans les limites techniquement validées
- [ ] Les règles de temps sont réellement mesurées et appliquées
- [ ] Le parent peut intervenir localement avec son PIN
- [ ] Les règles fonctionnent sans Internet avec les limites documentées
- [ ] Les demandes de l'enfant fonctionnent
- [ ] Le navigateur sécurisé fonctionne
- [ ] L'espace éducatif fonctionne hors ligne
- [ ] Le portail parent permet de gérer la famille et les appareils
- [ ] Les statistiques sont disponibles
- [ ] Les notifications sont opérationnelles
- [ ] La sécurité et la conformité sont validées
- [ ] Les tests de recette sont réussis
- [ ] Le pilote familial est concluant
- [ ] La publication Google Play est préparée et approuvée

---

## Ordre recommandé de réalisation

1. **Socle Android et Room** — finaliser la base locale, entités, DAO, repositories, migrations
2. **Profils enfants réels** — connecter Flutter à Room, remplacer les données fictives
3. **Launcher complet** — démarrage, veille, retour d'application, profils
4. **Applications et moteur de règles** — autorisations réelles, blocage natif
5. **Temps d'écran** — mesurer, calculer, afficher, appliquer les quotas
6. **Mode parent** — sécuriser l'accès, interventions locales par PIN
7. **Backend et association** — connecter l'appareil à la famille, synchroniser profils et politiques
8. **Portail parent** — écrans de configuration, gestion et supervision (Nuxt 4)
9. **Demandes et notifications** — échanges enfant ↔ parent
10. **Navigateur sécurisé** — WebView, listes blanches, contrôle de navigation
11. **Espace éducatif** — activités, vidéos, contenus hors ligne
12. **Statistiques et administration** — rapports, administration, support
13. **Sécurité, recette et publication** — tests appareils réels, pilote, publication Google Play

---

## Dépendances et règles de livraison

1. EPIC 00 (faisabilité) doit être validé avant d'engager les mécanismes de blocage.
2. EPIC 01 (socle technique) constitue le socle.
3. EPIC 02 et EPIC 03 forment le premier launcher utilisable.
4. EPIC 04, EPIC 05 et EPIC 06 permettent d'appliquer les règles par enfant.
5. EPIC 07 et EPIC 08 permettent la gestion locale et distante.
6. Les EPIC 09, 10 et 11 complètent les fonctionnalités MVP.
7. EPIC 12 valide la qualité avant le pilote.

**Règles de développement :**
- Une fonctionnalité doit être testable avant de passer à la suivante.
- Le moteur de règles reste indépendant de Flutter.
- Les règles doivent fonctionner lorsque Flutter n'est pas ouvert.
- Room est écrit exclusivement par Kotlin.
- Les restrictions ne doivent jamais bloquer les appels d'urgence.
- Une panne réseau ne doit pas supprimer les dernières règles valides.
- Aucune fonction de surveillance cachée ne doit être ajoutée.
- Chaque tâche doit avoir des critères d'acceptation et des tests.
- Toute modification passe par une branche de travail et une Pull Request.
