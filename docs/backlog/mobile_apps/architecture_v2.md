TILOO — Feuille de route complète de développement
État du projet au 31 décembre 2026

Cette feuille de route reprend le cahier des charges TILOO V2.0, l'architecture que nous avons décidée, les développements déjà réalisés et tout le travail restant pour aboutir à une application fonctionnelle, testée et publiable.

Je distingue trois états :
- [x] Réalisé et vérifié.
- [ ] À réaliser.
- [~] Partiellement réalisé ou à compléter.
Attention : avoir une interface visible ne signifie pas que la fonctionnalité métier est terminée. Par exemple, le sélecteur de profils fonctionne visuellement, mais les profils ne sont pas encore récupérés depuis une base de données.
1. État actuel du projet
1.1. Environnement et socle technique
- [x] Installation et configuration de Flutter.
- [x] Installation et configuration d'Android Studio.
- [x] Configuration du SDK Android.
- [x] Configuration du NDK Android.
- [x] Configuration de Gradle.
- [x] Configuration du plugin Kotlin.
- [x] Déclaration et application du plugin KSP.
- [x] Compilation Android réussie avec flutter build apk --debug.
- [x] Installation et premiers essais sur BlueStacks.
- [x] Vérification de la reconnaissance de TILOO comme activité Android HOME.
- [x] Dépendances Flutter principales installées : Riverpod, GoRouter et Material UI.
- [x] Première configuration de l'architecture Flutter/Kotlin.
1.2. Launcher Android
- [x] Déclaration de l'activité principale Flutter.
- [x] Déclaration des catégories Android HOME, MAIN, LAUNCHER et DEFAULT.
- [x] Mise en place du MethodChannel pour communiquer avec Android.
- [x] Détection des applications lançables via PackageManager.
- [x] Récupération des noms et icônes des applications.
- [x] Lancement d'une application depuis TILOO.
- [x] Création de l'interface d'accueil enfant.
- [x] Création de la grille des applications détectées.
- [x] Création des emplacements pour l'éducatif, le navigateur et les demandes.
1.3. Profils enfants
- [x] Création du modèle Dart ChildProfile.
- [x] Définition des trois tranches d'âge.
- [x] Définition des propriétés du profil : identifiant, pseudonyme, avatar, langue et statut.
- [x] Création du sélecteur de profils.
- [x] Création de profils fictifs pour les premiers tests.
- [x] Navigation vers l'accueil avec le profil sélectionné.
- [x] Vérification de l'analyse Flutter sans erreur.
1.4. Ce qui n'est pas encore fonctionnel
- [ ] Persistance des profils avec Room.
- [ ] Synchronisation des profils depuis le portail parent.
- [ ] Gestion réelle des autorisations par profil.
- [ ] Moteur de contrôle parental natif.
- [ ] Calcul réel du temps d'écran.
- [ ] Blocage effectif des applications.
- [ ] Mode parent protégé par PIN.
- [ ] Association avec le compte familial.
- [ ] Synchronisation avec le backend.
- [ ] Navigateur sécurisé.
- [ ] Activités éducatives.
- [ ] Demandes de l'enfant.
- [ ] Notifications.
- [ ] Statistiques.
- [ ] Administration.
- [ ] Tests sur appareils physiques et publication.
2. EPIC 00 — Faisabilité technique et conformité Android
Objectif : démontrer que TILOO peut réellement remplir son rôle de launcher et de contrôle parental sur Android.
- [x] TIL-001 — Analyser l'environnement technique Flutter et Android.
- [ ] TIL-002 — Étudier les restrictions Android applicables aux launchers.
- [ ] TIL-003 — Étudier les possibilités et limites de UsageStatsManager.
- [ ] TIL-004 — Étudier les possibilités de blocage avec les superpositions Android.
- [ ] TIL-005 — Étudier les limites des services d'accessibilité et les règles Google Play.
- [ ] TIL-006 — Étudier les restrictions des services de premier plan et des optimisations batterie.
- [ ] TIL-007 — Réaliser un prototype de blocage d'applications sur appareils physiques.
- [ ] TIL-008 — Tester les restrictions sur différentes versions Android.
- [ ] TIL-009 — Tester les comportements propres aux constructeurs.
- [ ] TIL-010 — Déterminer les autorisations nécessaires et leurs parcours d'acceptation.
- [ ] TIL-011 — Documenter les limites du mode standard et les contournements possibles.
- [ ] TIL-012 — Produire le rapport de faisabilité et la liste des appareils compatibles.
Tests matériels à prévoir :
- Samsung.
- Tecno.
- Infinix.
- Xiaomi.
Le mode renforcé avec Device Owner et Lock Task Mode reste conditionnel et hors MVP. Il ne doit pas être présenté comme une fonctionnalité acquise.
3. EPIC 01 — Socle technique Flutter et Kotlin
Objectif : construire une architecture propre, maintenable et évolutive.
- [x] TIL-015 — Initialiser le projet Flutter et son module Android.
- [ ] TIL-013 — Définir l'architecture globale des modules.
- [ ] TIL-014 — Définir les contrats de communication entre Flutter et Kotlin.
- [ ] TIL-016 — Mettre en place Pigeon pour les communications typées.
- [ ] TIL-017 — Organiser les services, repositories et modèles Flutter.
- [ ] TIL-018 — Organiser les packages et modules Kotlin.
- [ ] TIL-019 — Mettre en place la gestion centralisée des erreurs.
- [ ] TIL-020 — Mettre en place les journaux techniques sans données sensibles.
- [ ] TIL-021 — Configurer les tests unitaires et d'intégration du socle.
Architecture cible :
- Flutter/Dart : interfaces et navigation.
- Kotlin : launcher, moteur de règles, temps d'écran, blocage et synchronisation.
- Room : base SQLite locale.
- Pigeon : communication typée.
- WorkManager : tâches de synchronisation différées.
4. EPIC 02 — Launcher Android
Objectif : transformer le prototype actuel en véritable écran d'accueil Android pour enfant.
- [x] TIL-022 — Déclarer TILOO comme activité HOME.
- [x] TIL-023 — Détecter les applications lançables.
- [x] TIL-024 — Récupérer les noms et icônes des applications.
- [x] TIL-025 — Lancer les applications depuis TILOO.
- [ ] TIL-026 — Gérer le retour d'une application vers TILOO.
- [ ] TIL-027 — Gérer la reprise du launcher après veille.
- [ ] TIL-028 — Afficher le sélecteur de profils au démarrage.
- [ ] TIL-029 — Afficher l'accueil correspondant au profil actif.
- [ ] TIL-030 — Afficher uniquement les applications autorisées.
- [ ] TIL-031 — Afficher les restrictions avec des messages adaptés à l'enfant.
- [ ] TIL-032 — Gérer le redémarrage de l'appareil et la reprise du launcher.
Points importants :
- Adapter l'affichage aux trois tranches d'âge.
- Prévoir les grandes tuiles et les consignes audio pour les 3–5 ans.
- Prévoir une interface plus sobre et une recherche pour les 10–13 ans.
- Afficher en permanence le temps restant.
- Ne pas confondre l'affichage des applications installées avec leur autorisation.
5. EPIC 03 — Gestion des applications
Objectif : permettre au parent de définir les applications utilisables par chaque enfant.
- [x] TIL-033 — Détecter les applications installées et lançables.
- [ ] TIL-034 — Enregistrer les applications détectées dans le système de données.
- [ ] TIL-035 — Associer les applications aux appareils.
- [ ] TIL-036 — Gérer les trois états d'autorisation par profil.
- [ ] TIL-037 — Bloquer par défaut toute nouvelle application détectée.
- [ ] TIL-038 — Identifier et préserver les applications essentielles.
- [ ] TIL-039 — Bloquer les paramètres système et les boutiques lorsque techniquement possible.
- [ ] TIL-040 — Transmettre la liste des applications au backend.
- [ ] TIL-041 — Afficher et gérer les autorisations depuis le portail parent.
Les trois états sont :
1. Toujours autorisée.
2. Autorisée avec limite de temps.
3. Bloquée.
Évolutions V1.5 :
- Limites quotidiennes par application.
- Catégories d'applications.
6. EPIC 04 — Profils enfants et Room
Objectif : supprimer les profils fictifs et disposer de véritables profils persistés localement.
6.1. Base Room
- [ ] Vérifier l'intégration des dépendances Room et KSP.
- [ ] Créer l'entité ChildProfileEntity.
- [ ] Définir les champs de l'entité conformément au modèle fonctionnel.
- [ ] Créer le DAO des profils.
- [ ] Créer la classe TilooDatabase.
- [ ] Définir la version initiale de la base.
- [ ] Définir les stratégies de migration.
- [ ] Créer le repository Kotlin des profils.
- [ ] Tester les opérations CRUD.
- [ ] Vérifier la conservation des données après redémarrage.
6.2. Communication avec Flutter
- [ ] Exposer les opérations de lecture des profils à Flutter.
- [ ] Exposer les changements de profil actif.
- [ ] Exposer les états des profils.
- [ ] Connecter le repository Kotlin au MethodChannel, puis au contrat Pigeon.
- [ ] Adapter le modèle Dart aux données natives.
- [ ] Remplacer les profils fictifs par les profils de Room.
- [ ] Gérer le cas où aucun profil n'est associé à l'appareil.
- [ ] Gérer les profils désactivés et supprimés.
- [ ] Tester plusieurs profils sur un même appareil.
6.3. Fonctionnalités des profils
- [ ] Créer, modifier, désactiver et supprimer un profil depuis le portail parent.
- [ ] Gérer pseudonyme, avatar, tranche d'âge et langue.
- [ ] Appliquer des paramètres par défaut selon l'âge.
- [ ] Mettre en place le code de profil facultatif.
- [ ] Prendre en charge les codes numériques ou visuels.
- [ ] Associer plusieurs profils à un appareil.
- [ ] Permettre à un enfant d'utiliser plusieurs appareils.
Règle : l'appareil reçoit les profils créés côté parent. Il ne devient pas un outil autonome de création de profils enfants.
7. EPIC 05 — Moteur de règles parentales
Objectif : disposer d'un moteur natif qui décide si une application ou une action est autorisée à un instant donné.
- [ ] TIL-050 — Concevoir le moteur de règles Kotlin indépendant de l'interface.
- [ ] TIL-051 — Définir le modèle des politiques parentales.
- [ ] TIL-052 — Gérer les versions des politiques.
- [ ] TIL-053 — Évaluer les applications autorisées ou bloquées.
- [ ] TIL-054 — Gérer les plages horaires.
- [ ] TIL-055 — Gérer les heures de coucher.
- [ ] TIL-056 — Gérer les quotas de temps.
- [ ] TIL-057 — Gérer les applications essentielles et les urgences.
- [ ] TIL-058 — Gérer les commandes de verrouillage et de réactivation.
- [ ] TIL-059 — Gérer les règles hors ligne.
- [ ] TIL-060 — Tester les priorités et conflits de règles.
Ordre de priorité du moteur :
1. Urgences et applications essentielles.
2. Mode parent actif.
3. Verrouillage demandé par le parent.
4. Application bloquée.
5. Heure du coucher ou période interdite.
6. Quota épuisé.
7. Application autorisée dans les autres cas.
8. EPIC 06 — Temps d'écran
Objectif : mesurer et contrôler réellement le temps d'utilisation de chaque enfant.
- [ ] TIL-061 — Mettre en place la mesure native du temps.
- [ ] TIL-062 — Identifier le profil actif et l'application au premier plan.
- [ ] TIL-063 — Compter uniquement le temps lorsque l'écran est allumé et déverrouillé.
- [ ] TIL-064 — Exclure le mode parent du temps enfant.
- [ ] TIL-065 — Gérer les quotas quotidiens selon les jours de la semaine.
- [ ] TIL-066 — Gérer les plages horaires autorisées.
- [ ] TIL-067 — Gérer les heures de coucher.
- [ ] TIL-068 — Gérer le temps supplémentaire accordé par le parent.
- [ ] TIL-069 — Afficher les alertes avant expiration.
- [ ] TIL-070 — Déclencher le blocage lorsque le quota est épuisé.
- [ ] TIL-071 — Restaurer les compteurs après redémarrage.
- [ ] TIL-072 — Gérer les changements d'heure et les incohérences de l'horloge.
Règles supplémentaires :
- La journée est déterminée par le fuseau horaire de la famille.
- Le quota appartient à l'enfant, pas à l'appareil.
- Les consommations de plusieurs appareils sont rapprochées à la synchronisation.
- Le fonctionnement hors ligne conserve la dernière politique valide.
Évolutions V1.5 :
- Pause obligatoire après utilisation continue.
- Décompte séparé du temps éducatif.
9. EPIC 07 — Mode parent local et PIN
Objectif : permettre au parent d'intervenir directement sur l'appareil sans devoir passer par Internet.
- [ ] TIL-073 — Créer l'accès au mode parent.
- [ ] TIL-074 — Créer l'écran de saisie du PIN.
- [ ] TIL-075 — Définir et sécuriser le PIN parent.
- [ ] TIL-076 — Stocker uniquement une empreinte salée du PIN.
- [ ] TIL-077 — Mettre en place les délais progressifs après erreurs.
- [ ] TIL-078 — Conserver les délais de sécurité après redémarrage.
- [ ] TIL-079 — Fermer automatiquement le mode parent après inactivité.
- [ ] TIL-080 — Permettre le changement de profil.
- [ ] TIL-081 — Permettre l'ajout de temps et l'autorisation d'applications.
- [ ] TIL-082 — Permettre le traitement des demandes et la pause de TILOO.
- [ ] TIL-083 — Gérer la récupération du PIN et le code de secours.
10. EPIC 08 — Association des appareils et synchronisation
Objectif : relier l'application Android à la famille du parent et synchroniser les règles.
- [ ] TIL-084 — Générer un code d'association à usage unique.
- [ ] TIL-085 — Générer et afficher un QR code d'association.
- [ ] TIL-086 — Gérer l'expiration du code.
- [ ] TIL-087 — Valider l'association côté backend.
- [ ] TIL-088 — Émettre un jeton propre à chaque appareil.
- [ ] TIL-089 — Stocker les clés et jetons dans Android Keystore.
- [ ] TIL-090 — Associer plusieurs profils à un appareil.
- [ ] TIL-091 — Mettre en place la synchronisation initiale.
- [ ] TIL-092 — Mettre en place l'envoi des événements locaux.
- [ ] TIL-093 — Mettre en place la récupération des nouvelles politiques.
- [ ] TIL-094 — Mettre en place la réception et l'application des commandes.
- [ ] TIL-095 — Gérer les accusés de réception et l'idempotence.
- [ ] TIL-096 — Mettre en place les tâches WorkManager.
- [ ] TIL-097 — Gérer la révocation d'un appareil et la suppression des données familiales.
Informations à afficher côté parent :
- Nom de l'appareil.
- Dernière synchronisation.
- Version de TILOO.
- État des autorisations.
- État de l'association.
11. EPIC 09 — Navigateur sécurisé
Objectif : intégrer un navigateur enfant avec contrôle des sites autorisés.
- [ ] TIL-098 — Créer le navigateur intégré basé sur Android WebView.
- [ ] TIL-099 — Créer la navigation et les contrôles de base.
- [ ] TIL-100 — Mettre en place une liste blanche de sites.
- [ ] TIL-101 — Appliquer les listes selon les tranches d'âge.
- [ ] TIL-102 — Permettre au parent d'ajouter ou retirer des sites.
- [ ] TIL-103 — Contrôler les navigations et redirections.
- [ ] TIL-104 — Bloquer les protocoles externes et liens vers d'autres applications.
- [ ] TIL-105 — Désactiver les téléchargements et fenêtres surgissantes.
- [ ] TIL-106 — Créer la page de blocage et le mécanisme de demande.
- [ ] TIL-107 — Enregistrer l'historique et les événements de blocage.
- [ ] TIL-108 — Bloquer les autres navigateurs via le moteur de règles, dans les limites Android.
Évolutions V1.5 :
- Liste noire.
- Filtrage par catégorie pour les 10–13 ans.
Le filtrage concerne uniquement le navigateur TILOO. Il ne constitue pas un filtrage général de tout Internet sur l'appareil.
12. EPIC 10 — Espace éducatif et ludique
Objectif : proposer un environnement éducatif adapté à chaque âge, avec des activités utilisables hors ligne.
- [ ] TIL-109 — Concevoir l'architecture de l'espace éducatif.
- [ ] TIL-110 — Créer le catalogue de contenus.
- [ ] TIL-111 — Gérer les tranches d'âge et catégories.
- [ ] TIL-112 — Créer les activités de lettres et de langage.
- [ ] TIL-113 — Créer les activités de chiffres et de calcul.
- [ ] TIL-114 — Créer les jeux de logique.
- [ ] TIL-115 — Intégrer les vidéos éducatives autorisées.
- [ ] TIL-116 — Mettre en place le stockage local des activités.
- [ ] TIL-117 — Mettre en place la mise à jour du catalogue depuis le serveur.
- [ ] TIL-118 — Tester l'espace éducatif hors ligne.
Contenu minimal proposé dans le cahier des charges :
Catégorie	3–5 ans	6–9 ans	10–13 ans
Lettres et langage	5 activités	5 activités	5 activités
Chiffres et calcul	5 activités	5 activités	5 activités
Logique et jeux	5 activités	5 activités	5 activités
Vidéos éducatives	5 vidéos	5 vidéos	5 vidéos
Il faudra également :
- [ ] Obtenir les droits nécessaires pour chaque contenu.
- [ ] Enregistrer les preuves de licence ou de propriété.
- [ ] Éliminer toute publicité et suggestion externe.
- [ ] Prévoir les téléchargements en Wi-Fi par défaut.
Évolutions V1.5 : suivi de progression.

Évolutions V2 : parcours éducatifs et bibliothèque enrichie.
13. EPIC 11 — Demandes et notifications
Objectif : permettre à l'enfant de demander une autorisation et au parent de répondre.
Demandes
- [ ] TIL-119 — Créer l'interface des demandes enfant.
- [ ] TIL-120 — Permettre de demander du temps supplémentaire.
- [ ] TIL-121 — Permettre de demander une application.
- [ ] TIL-122 — Permettre de demander l'accès à un site.
- [ ] TIL-123 — Gérer les réponses depuis le PIN parent.
- [ ] TIL-124 — Gérer les réponses depuis le portail parent.
- [ ] TIL-125 — Gérer les états et expirations des demandes.
Notifications
- [ ] TIL-126 — Intégrer Firebase Cloud Messaging.
- [ ] TIL-127 — Gérer les notifications destinées au parent et à l'enfant.
Les états des demandes seront :
- En attente.
- Acceptée.
- Refusée.
- Expirée.
Il faudra aussi respecter :
- Une limite de demandes en attente par profil.
- Une conservation hors ligne.
- Une expiration des demandes de temps à minuit.
- Une réponse qui ne sera jamais annoncée comme appliquée sans confirmation réelle.
14. EPIC 12 — Statistiques, administration, tests et publication
Objectif : disposer d'un produit exploitable, mesurable, sécurisé et publiable.
14.1. Statistiques
- [ ] TIL-128 — Enregistrer les sessions d'utilisation.
- [ ] TIL-129 — Calculer le temps total par enfant.
- [ ] TIL-130 — Calculer le temps par application.
- [ ] TIL-131 — Afficher les statistiques quotidiennes et sur sept jours.
- [ ] TIL-132 — Signaler les périodes où les données sont incomplètes.
14.2. Administration
- [ ] Créer l'interface d'administration.
- [ ] Mettre en place l'authentification à deux facteurs obligatoire.
- [ ] Gérer les contenus éducatifs.
- [ ] Gérer les listes de sites proposés.
- [ ] Gérer les catégories de contenus.
- [ ] Gérer le support avec accès limité aux métadonnées.
- [ ] Journaliser toutes les opérations administratives.
14.3. Tests et qualité
- [ ] Tester le moteur de règles.
- [ ] Tester les calculs de temps.
- [ ] Tester les migrations Room.
- [ ] Tester les communications Flutter/Kotlin.
- [ ] Tester la synchronisation.
- [ ] Tester les conflits de synchronisation.
- [ ] Tester le fonctionnement hors ligne.
- [ ] Tester les redémarrages.
- [ ] Tester les changements d'heure.
- [ ] Tester les restrictions et les contournements.
- [ ] Tester les appels d'urgence.
- [ ] Tester les appareils physiques de différentes marques.
- [ ] Vérifier les performances et la consommation batterie.
14.4. Publication
- [ ] Préparer la signature de production.
- [ ] Préparer les variantes de build.
- [ ] Configurer l'intégration continue.
- [ ] Préparer les captures d'écran et les ressources Google Play.
- [ ] Préparer la fiche de présentation.
- [ ] Préparer les déclarations de permissions.
- [ ] Préparer les informations relatives à la confidentialité.
- [ ] Vérifier les exigences Google Play Familles.
- [ ] Réaliser le pilote auprès de familles.
- [ ] Corriger les problèmes issus du pilote.
- [ ] Publier TILOO sur Google Play.
15. Développement du portail parent — Nuxt 4
Le portail parent est une composante majeure du produit. Il doit permettre de configurer la famille et de piloter les appareils.
15.1. Socle du portail
- [ ] Initialiser le projet Nuxt 4.
- [ ] Configurer Vue 3 et TypeScript.
- [ ] Mettre en place le système de design Loutri.
- [ ] Intégrer les polices Nunito, Commissioner et Source Code Pro.
- [ ] Construire les composants réutilisables.
- [ ] Mettre en place les thèmes clair et sombre.
- [ ] Mettre en place le responsive desktop, tablette et mobile.
- [ ] Configurer la PWA et son fonctionnement hors ligne minimal.
15.2. Authentification parentale
- [ ] Créer l'inscription e-mail et mot de passe.
- [ ] Vérifier les adresses e-mail.
- [ ] Créer la connexion.
- [ ] Intégrer Google Sign-In avec Firebase Authentication.
- [ ] Vérifier les jetons Firebase dans NestJS.
- [ ] Gérer les sessions et leur révocation.
- [ ] Gérer les réinitialisations de mot de passe.
- [ ] Gérer la suppression du compte.
- [ ] Protéger les pages parentales.
15.3. Gestion de la famille et des enfants
- [ ] Créer le tableau de bord familial.
- [ ] Créer et modifier les profils enfants.
- [ ] Désactiver et supprimer les profils.
- [ ] Gérer les avatars et tranches d'âge.
- [ ] Configurer les réglages par défaut.
- [ ] Gérer les codes de profils.
15.4. Gestion des appareils
- [ ] Créer les écrans d'association QR.
- [ ] Afficher les appareils associés.
- [ ] Afficher leurs informations et états.
- [ ] Affecter les profils aux appareils.
- [ ] Dissocier un appareil.
- [ ] Afficher les problèmes de synchronisation.
- [ ] Proposer la désinstallation guidée et la restauration du launcher habituel.
15.5. Gestion des règles
- [ ] Créer la fiche enfant.
- [ ] Créer l'onglet Temps.
- [ ] Créer l'onglet Applications.
- [ ] Créer l'onglet Sites.
- [ ] Créer l'onglet Rapports.
- [ ] Créer l'onglet Profil.
- [ ] Gérer les quotas hebdomadaires.
- [ ] Gérer les plages horaires.
- [ ] Gérer les heures de coucher.
- [ ] Accorder du temps supplémentaire.
- [ ] Gérer les autorisations d'applications.
- [ ] Gérer les listes de sites.
15.6. Demandes et commandes
- [ ] Afficher les demandes.
- [ ] Accepter et refuser les demandes.
- [ ] Verrouiller et réactiver un appareil.
- [ ] Envoyer des commandes de modification.
- [ ] Afficher leur statut réel.
- [ ] Mettre en place les notifications et WebSocket.
- [ ] Prévoir le polling HTTP en cas d'indisponibilité WebSocket.
15.7. Rapports et administration
- [ ] Créer les rapports de temps.
- [ ] Afficher les temps par application.
- [ ] Signaler les données incomplètes.
- [ ] Créer le tableau de bord d'administration.
- [ ] Gérer les contenus éducatifs.
- [ ] Gérer les listes de sites.
- [ ] Gérer les foyers et le support.
- [ ] Créer le journal d'audit.
16. Backend NestJS, PostgreSQL et Prisma
Le backend existe déjà dans le périmètre du projet : il doit être audité et complété en fonction des besoins de TILOO, et non reconstruit inutilement.
16.1. Audit initial
- [ ] Examiner le dépôt tiloo-api.
- [ ] Vérifier les modules déjà implémentés.
- [ ] Comparer les fonctionnalités existantes au cahier des charges V2.0.
- [ ] Identifier les endpoints manquants.
- [ ] Identifier les modèles de données manquants.
- [ ] Identifier les problèmes de sécurité.
- [ ] Produire un tableau des écarts.
16.2. Authentification
- [ ] Vérifier l'inscription parentale.
- [ ] Vérifier le hachage Argon2id.
- [ ] Mettre en place la vérification d'adresse e-mail.
- [ ] Mettre en place le renouvellement des jetons.
- [ ] Gérer les sessions.
- [ ] Gérer les tentatives de connexion.
- [ ] Mettre en place Firebase Authentication pour Google uniquement.
- [ ] Gérer le rattachement d'un compte Google à un compte e-mail existant.
- [ ] Mettre en place la réinitialisation des mots de passe.
16.3. Modèle de données
- [ ] Vérifier Family.
- [ ] Vérifier Guardian.
- [ ] Vérifier Child.
- [ ] Vérifier Device.
- [ ] Vérifier DeviceProfile.
- [ ] Vérifier Policy.
- [ ] Vérifier AppRule.
- [ ] Vérifier InstalledApp.
- [ ] Vérifier UsageSession.
- [ ] Vérifier TimeGrant.
- [ ] Vérifier ChildRequest.
- [ ] Vérifier Command.
- [ ] Vérifier SiteRule.
- [ ] Vérifier Content.
- [ ] Vérifier AuditLog.
- [ ] Ajouter les modèles ou relations manquants.
- [ ] Créer les migrations Prisma.
- [ ] Tester les contraintes d'intégrité.
16.4. API REST
- [ ] Compléter les endpoints d'authentification.
- [ ] Compléter les endpoints de gestion familiale.
- [ ] Compléter les endpoints de profils.
- [ ] Compléter les endpoints d'appareils.
- [ ] Compléter les endpoints d'association.
- [ ] Compléter les endpoints de politiques.
- [ ] Compléter les endpoints d'applications.
- [ ] Compléter les endpoints de temps.
- [ ] Compléter les endpoints de demandes.
- [ ] Compléter les endpoints de commandes.
- [ ] Compléter les endpoints de contenus.
- [ ] Compléter les endpoints de notifications.
- [ ] Compléter les endpoints de synchronisation.
- [ ] Compléter les endpoints d'administration.
- [ ] Documenter l'API avec OpenAPI 3.1.
- [ ] Standardiser les erreurs avec RFC 9457.
- [ ] Mettre en place les tests d'intégration.
16.5. Synchronisation
- [ ] Gérer l'authentification des appareils.
- [ ] Gérer les événements d'utilisation.
- [ ] Gérer les curseurs de synchronisation.
- [ ] Gérer les versions de politiques.
- [ ] Gérer les commandes idempotentes.
- [ ] Gérer les accusés de réception.
- [ ] Gérer les conflits.
- [ ] Gérer la révocation des appareils.
17. Sécurité, confidentialité et conformité
Cette partie concerne toutes les composantes de TILOO.
- [ ] Protéger les communications par HTTPS/TLS.
- [ ] Protéger les jetons d'appareils avec Android Keystore.
- [ ] Protéger les données locales sensibles.
- [ ] Chiffrer les données sensibles au repos.
- [ ] Chiffrer les sauvegardes.
- [ ] Mettre en place la limitation de débit des API.
- [ ] Vérifier systématiquement l'appartenance à la famille.
- [ ] Mettre en place les contrôles de rôles et permissions.
- [ ] Sécuriser le PIN parent.
- [ ] Sécuriser les codes de secours.
- [ ] Mettre en place la journalisation des opérations sensibles.
- [ ] Vérifier les risques de contournement Android.
- [ ] Réaliser une revue OWASP MASVS pour Android.
- [ ] Réaliser une revue OWASP ASVS pour le backend et le portail.
- [ ] Vérifier la conformité aux règles Google Play Familles.
- [ ] Vérifier les déclarations de surveillance et de permissions Android.
- [ ] Établir la politique de confidentialité.
- [ ] Établir les conditions d'utilisation.
- [ ] Déterminer le pays d'hébergement.
- [ ] Faire examiner les transferts de données et services tiers.
- [ ] Identifier le responsable du traitement.
- [ ] Préparer les démarches ARTCI.
- [ ] Faire valider le consentement et le traitement des données des mineurs.
- [ ] Mettre en œuvre les procédures de suppression des données.
Exclusions permanentes : pas de lecture des SMS, messageries, contacts ou appels, pas de caméra ou microphone activés à l'insu de l'utilisateur, pas de capture d'écran cachée, pas de keylogging, pas de surveillance dissimulée.
18. Infrastructure et exploitation
- [ ] Définir les environnements Développement, Test, Staging et Production.
- [ ] Définir l'hébergement du backend.
- [ ] Définir l'hébergement PostgreSQL.
- [ ] Configurer le stockage compatible S3.
- [ ] Configurer l'envoi des e-mails.
- [ ] Configurer Firebase Cloud Messaging.
- [ ] Configurer les secrets et variables d'environnement.
- [ ] Configurer les sauvegardes chiffrées.
- [ ] Tester les restaurations.
- [ ] Mettre en place la supervision.
- [ ] Mettre en place la gestion des erreurs.
- [ ] Mettre en place les alertes de disponibilité.
- [ ] Définir les procédures de maintenance.
- [ ] Définir les politiques de conservation des données.
- [ ] Définir les procédures de mise à jour des applications.
19. Identité visuelle et expérience utilisateur Loutri
- [ ] Formaliser le système de design Loutri.
- [ ] Définir les composants enfant.
- [ ] Définir les composants parent.
- [ ] Intégrer la mascotte loutre.
- [ ] Intégrer les illustrations adaptées aux âges.
- [ ] Intégrer les polices Nunito, Commissioner et Source Code Pro.
- [ ] Définir les thèmes clair et sombre.
- [ ] Vérifier les contrastes WCAG AA.
- [ ] Vérifier les zones tactiles de 48 dp minimum.
- [ ] Prévoir les messages audio pour les 3–5 ans.
- [ ] Prévoir les états vides, chargements et erreurs.
- [ ] Prévoir les écrans de restriction.
- [ ] Prévoir les écrans hors ligne.
- [ ] Prévoir les parcours d'autorisation Android.
- [ ] Documenter les composants et leurs usages.
20. Tests, pilote et recette finale
Avant toute publication, il faudra valider l'ensemble des scénarios du cahier des charges.
- [ ] Tester qu'une famille ne peut pas accéder aux données d'une autre.
- [ ] Tester les codes d'association expirés ou déjà utilisés.
- [ ] Tester l'expiration du quota.
- [ ] Tester le redémarrage après épuisement du quota.
- [ ] Tester le fonctionnement sans Internet.
- [ ] Tester les modifications manuelles de date et heure.
- [ ] Tester le changement de profil.
- [ ] Tester les erreurs de PIN.
- [ ] Tester l'ajout de temps hors ligne.
- [ ] Tester les redirections vers les sites interdits.
- [ ] Tester les commandes reçues plusieurs fois.
- [ ] Tester les appels d'urgence.
- [ ] Tester le retrait d'autorisations Android.
- [ ] Tester le blocage des nouvelles applications.
- [ ] Tester la révocation d'un appareil.
- [ ] Tester les pages parentales sans authentification.
- [ ] Tester la connexion Google.
- [ ] Tester la PWA sur téléphone, tablette et ordinateur.
- [ ] Tester les trois tranches d'âge.
- [ ] Tester les appareils de différentes marques.
- [ ] Tester les performances.
- [ ] Tester la consommation de batterie.
- [ ] Tester les interruptions réseau.
- [ ] Tester les mises à jour de l'application.
Pilote familial
- [ ] Sélectionner les familles pilotes.
- [ ] Préparer les appareils de test.
- [ ] Préparer les guides d'installation.
- [ ] Mesurer la réussite de l'association.
- [ ] Mesurer le temps de configuration.
- [ ] Mesurer les sessions sans plantage.
- [ ] Vérifier l'application des règles.
- [ ] Mesurer la satisfaction et les retours des parents.
- [ ] Corriger les anomalies.
- [ ] Valider la décision de publication.
Les objectifs proposés par le cahier des charges sont notamment 20 familles pilotes, 80 % d'associations sans assistance, 99 % de sessions sans plantage et 100 % d'application des règles sur les appareils officiellement compatibles.
21. Documentation et livrables
- [ ] Cahier des charges V2.0 finalisé et versionné.
- [ ] Rapport de faisabilité Android.
- [ ] Liste des appareils compatibles.
- [ ] Architecture logicielle documentée.
- [ ] Diagrammes de données.
- [ ] Documentation Room.
- [ ] Documentation des contrats Pigeon.
- [ ] Documentation OpenAPI.
- [ ] Documentation des migrations de base.
- [ ] Documentation de synchronisation.
- [ ] Documentation de déploiement.
- [ ] Procédures de sauvegarde et restauration.
- [ ] Guide d'installation parent.
- [ ] Guide d'utilisation enfant.
- [ ] Guide d'administration.
- [ ] Politique de confidentialité.
- [ ] Conditions d'utilisation.
- [ ] Dossier de conformité ARTCI.
- [ ] Dossier Google Play.
- [ ] Rapport de tests.
- [ ] Rapport du pilote.
22. Évolutions après le MVP
Ces fonctionnalités sont prévues dans le cahier des charges, mais ne doivent pas retarder la première version.
V1.5
- [ ] Invitation d'un second responsable.
- [ ] Limite quotidienne par application.
- [ ] Catégories d'applications.
- [ ] Pause obligatoire après une durée d'utilisation continue.
- [ ] Décompte séparé du temps éducatif.
- [ ] Liste noire et filtrage par catégorie dans le navigateur.
- [ ] Suivi de progression éducative.
- [ ] Vue mensuelle des statistiques.
- [ ] Comparaisons statistiques.
- [ ] Notifications Web.
- [ ] Géolocalisation facultative, après validation juridique et conformité Google Play.
V2
- [ ] Parcours éducatifs enrichis.
- [ ] Bibliothèque éducative enrichie.
- [ ] Améliorations produit issues des retours des familles.
- [ ] Éventuelles extensions fonctionnelles après étude et validation.
Fonctionnalités conditionnelles
- [ ] Inscription par numéro de téléphone après validation juridique.
- [ ] Mode renforcé Device Owner, uniquement si la faisabilité et l'approbation nécessaires sont obtenues.
23. Ordre global de réalisation
Voici l'ordre que je recommande pour éviter de construire des écrans dépendant de fonctionnalités qui n'existent pas encore.
1. Socle Android et Room
   
   Finaliser la base locale, les entités, DAO, repositories et migrations.
2. Profils enfants réels
   
   Connecter Flutter à Room et remplacer les données fictives.
3. Launcher complet
   
   Gérer le démarrage, la veille, le retour d'application et les profils.
4. Applications et moteur de règles
   
   Mettre en place les autorisations réelles et le blocage natif.
5. Temps d'écran
   
   Mesurer, calculer, afficher et appliquer les quotas.
6. Mode parent
   
   Sécuriser l'accès et permettre les interventions locales.
7. Backend et association
   
   Connecter l'appareil à la famille et synchroniser profils et politiques.
8. Portail parent
   
   Construire les écrans de configuration, gestion et supervision.
9. Demandes et notifications
   
   Gérer les échanges entre enfant et parent.
10. Navigateur sécurisé
    
    Intégrer WebView, listes blanches et contrôle de navigation.
11. Espace éducatif
    
    Intégrer les activités, vidéos et contenus hors ligne.
12. Statistiques et administration
    
    Finaliser les rapports, l'administration et le support.
13. Sécurité, recette et publication
    
    Tester sur appareils réels, faire le pilote et publier.
24. Les décisions techniques à conserver
Pour éviter les incohérences pendant le développement :
Élément	Décision
Application enfant	Flutter + Kotlin
Launcher	Véritable activité HOME Android
Base locale	Room / SQLite
Écriture en base locale	Kotlin uniquement
Communication Flutter/Kotlin	Pigeon sur Platform Channels
Tâches différées	WorkManager
Backend	NestJS existant
ORM	Prisma
Base centrale	PostgreSQL
Portail parent	Nuxt 4 / Vue 3
Authentification Google	Firebase Authentication uniquement pour Google
E-mail/mot de passe	Gestion par NestJS avec Argon2id
Notifications push	Firebase Cloud Messaging
Fichiers éducatifs	Stockage compatible S3
Mode Android MVP	Mode standard
Mode renforcé	Conditionnel, hors MVP
Fonctionnement hors ligne	Dernière politique valide et file d'événements locaux
25. Critère de fin du projet MVP
TILOO ne sera pas considéré comme terminé simplement parce que l'APK compile ou que l'écran d'accueil s'affiche.

Le MVP sera terminé lorsque les conditions suivantes seront réunies :
- [ ] Un parent peut créer son compte et se connecter.
- [ ] Un parent peut créer plusieurs profils enfants.
- [ ] Un parent peut associer un appareil Android.
- [ ] Les profils sont récupérés et stockés dans Room.
- [ ] L'enfant peut sélectionner son profil.
- [ ] TILOO fonctionne comme véritable launcher.
- [ ] Seules les applications autorisées sont accessibles dans les limites techniquement validées.
- [ ] Les règles de temps sont réellement mesurées et appliquées.
- [ ] Le parent peut intervenir localement avec son PIN.
- [ ] Les règles fonctionnent sans Internet avec les limites documentées.
- [ ] Les demandes de l'enfant fonctionnent.
- [ ] Le navigateur sécurisé fonctionne.
- [ ] L'espace éducatif fonctionne hors ligne.
- [ ] Le portail parent permet de gérer la famille et les appareils.
- [ ] Les statistiques sont disponibles.
- [ ] Les notifications sont opérationnelles.
- [ ] La sécurité et la conformité sont validées.
- [ ] Les tests de recette sont réussis.
- [ ] Le pilote familial est concluant.
- [ ] La publication Google Play est préparée et approuvée.