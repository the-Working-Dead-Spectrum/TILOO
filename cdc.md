# 1. Objet du document

Le présent cahier des charges définit les besoins fonctionnels, les exigences techniques, les contraintes et les critères de recette de TILOO. Il remplace la version 1.0 après harmonisation avec l'étude produit et le système de design.

## 1.1. Évolutions par rapport à la version 1.0

| Sujet | Version 1.0 | Version 2.0 |
|---|---|---|
| Nom | Plateforme de contrôle parental | TILOO |
| Âges | 3 à 12 ans | 3 à 13 ans, en trois tranches |
| Appareils | Un seul profil actif, sans sélecteur | Appareil partagé, sélecteur de profils |
| Contrôle parent | Portail Web uniquement | Portail Web et mode parent local protégé par PIN |
| MVP | Navigateur et éducatif incertains | Navigateur, éducatif et demandes inclus |
| Mode renforcé | Prévu au MVP selon le prototype | Hors MVP, conditionné à une approbation de Google |
| Blocage en mode standard | Mécanisme non défini | Mécanisme défini et à valider en phase 0 |
| Création de compte | E-mail et/ou téléphone | E-mail, mot de passe ou connexion Google (Firebase Auth) au MVP |
| Portail Web | Nuxt 3 | PWA parent desktop first sous Nuxt 4 |

## 1.2. Conventions

Chaque exigence porte un identifiant (exemple : EF-TPS-01) et une priorité.

| Priorité | Signification |
|---|---|
| MVP | Indispensable à la première version testée avec des familles |
| V1.5 | Enrichissement après retour des premiers utilisateurs |
| V2 | Évolution ultérieure |
| Conditionnel | Réalisé seulement si une condition préalable est remplie |

Les valeurs chiffrées marquées d'un astérisque (*) sont des propositions, récapitulées au chapitre 17, à valider avant le développement.

# 2. Présentation du projet

## 2.1. Contexte

TILOO est une solution gratuite de contrôle parental et d'éveil éducatif destinée aux familles ayant des enfants de 3 à 13 ans sur smartphones et tablettes Android. Le lancement est envisagé en Côte d'Ivoire, avec une extension possible à d'autres pays.

## 2.2. Problématique

Les parents veulent encadrer le temps d'écran, choisir les applications et les sites accessibles, et proposer des contenus adaptés à l'âge, sans surveiller la vie privée de l'enfant. Les appareils sont souvent partagés, parfois modestes, et la connexion Internet n'est pas permanente.

## 2.3. Vision et différenciation

TILOO associe un écran d'accueil chaleureux, pensé pour l'enfant, à des règles parentales claires. La différence ne repose pas sur le blocage seul, déjà proposé gratuitement par des solutions établies, mais sur les éléments suivants :

- un espace enfant adapté à chaque tranche d'âge, avec une sélection éducative en français ;
- un temps restant toujours visible et compréhensible ;
- un fonctionnement fiable hors ligne ;
- le partage d'un même appareil entre plusieurs enfants ;
- une collecte de données réduite au strict nécessaire.

## 2.4. Positionnement concurrentiel

| Solution | Attentes couvertes | Espace laissé à TILOO |
|---|---|---|
| Google Family Link | Limites quotidiennes, approbation d'applications, verrouillage | Pas d'écran d'accueil éducatif dédié à l'enfant |
| Qustodio | Filtrage Web, blocage, plages d'arrêt | Orientation surveillance, sans univers ludique |
| Kids Place | Launcher enfant, profils, limites | Interface datée, sans parcours par âge |

Cette comparaison reprend l'étude produit et doit être réactualisée avant le lancement.

## 2.5. Indicateurs de réussite du pilote

| Indicateur | Objectif proposé* |
|---|---|
| Familles pilotes | 20 |
| Association d'un appareil réussie sans assistance | Au moins 80 % |
| Durée de la première configuration | 10 minutes au plus |
| Sessions sans plantage | Au moins 99 % |
| Règle de temps appliquée lors des tests | 100 % sur les appareils officiellement compatibles |
| Familles actives après 30 jours | Au moins 50 % |

# 3. Périmètre

## 3.1. Inclus

- Une application Android unique, avec l'espace enfant et le mode parent local.
- Un portail Web parent sous forme de PWA responsive, conçue en priorité pour mobile.
- Un serveur central, une API et une base de données.
- Un stockage local et un fonctionnement hors ligne.
- Un navigateur sécurisé intégré.
- Un espace éducatif et ludique.
- Interface d'administration.

## 3.2. Exclus

- Application iOS et application mobile parent distincte.
- Lecture des SMS, des messageries, des contacts ou du journal d'appels.
- Écoute du microphone, activation de la caméra à l'insu de l'utilisateur, capture d'écran.
- Enregistrement des frappes clavier et des mots de passe.
- Reconnaissance faciale et analyse comportementale par intelligence artificielle.
- Filtrage de tout le trafic Internet de l'appareil.
- Publicité, achats intégrés et revente de données.
- Toute fonction de surveillance cachée.

# 4. Utilisateurs, rôles et profils

## 4.1. Rôles

| Rôle | Accès | Droits principaux |
|---|---|---|
| Parent titulaire | Portail Web et mode parent local | Gère la famille, les enfants, les appareils, les règles et la suppression du compte |
| Second responsable (V1.5) | Portail Web et mode parent local | Gère les règles et les demandes, sans supprimer la famille |
| Enfant | Espace enfant | Utilise ce qui est autorisé et envoie des demandes |
| Administrateur | Interface d'administration | Gère les contenus, les catégories et le support |

## 4.2. Tranches d'âge

| Tranche | Capacités prises en compte | Adaptation de l'interface |
|---|---|---|
| 3 à 5 ans | Ne lit pas ou peu | Grandes tuiles, images, consignes audio, très peu de texte |
| 6 à 9 ans | Lecture en cours d'acquisition | Libellés courts, catégories simples, progression visible |
| 10 à 13 ans | Lecture autonome | Présentation plus sobre, recherche, explication des règles |

La tranche propose des réglages par défaut. Le parent reste libre de les modifier.

## 4.3. Cardinalités

- Une famille possède un à plusieurs enfants.
- Un appareil est rattaché à une seule famille.
- Un appareil peut accueillir plusieurs profils enfants (jusqu'à 5*).
- Un enfant peut utiliser plusieurs appareils.
- Un seul profil est actif sur un appareil à un instant donné.

# 5. Contraintes Android et modes de fonctionnement

Ce chapitre fixe ce que le produit peut réellement promettre. Il s'impose à toutes les exigences suivantes.

## 5.1. Mode standard (mode du MVP)

L'application est installée depuis Google Play et définie comme écran d'accueil. Le launcher seul ne suffit pas à bloquer une application déjà ouverte. Le blocage repose sur une combinaison à valider en phase 0.

| Mécanisme | Usage prévu | Contrainte |
|---|---|---|
| Rôle d'écran d'accueil | Présenter uniquement les applications autorisées | L'utilisateur peut changer de launcher si les réglages restent accessibles |
| UsageStatsManager | Mesurer le temps et identifier l'application au premier plan | Autorisation spéciale accordée dans les réglages |
| Superposition d'écran | Afficher l'écran de blocage par-dessus une application | Autorisation spéciale ; comportement variable selon les versions |
| Service d'accessibilité | Détecter immédiatement l'ouverture d'une application ou des réglages | Déclaration Google Play, information visible et consentement |
| Service de premier plan | Maintenir le moteur de règles actif | Notification permanente ; gestion de batterie des constructeurs |

Le service d'accessibilité n'est retenu que si les autres mécanismes se révèlent insuffisants. TILOO n'est pas un outil d'accessibilité et ne doit pas se déclarer comme tel.

Le mode standard **ne garantit pas** qu'un enfant ne puisse jamais contourner l'application, par exemple par le mode sans échec, la désinstallation, le retrait d'une autorisation ou la réinitialisation de l'appareil. L'application détecte, quand c'est possible, le retrait d'une autorisation et en informe le parent.

## 5.2. Mode renforcé (conditionnel)

Le mode renforcé repose sur le statut Device Owner, qui permet le mode kiosque (Lock Task Mode). Il exige en général un appareil réinitialisé.

Contrainte majeure : Google Play Protect bloque désormais l'enrôlement par QR code d'un gestionnaire d'appareil (DPC) qui ne figure pas sur la liste approuvée par Android Enterprise. Cette procédure vise les usages d'entreprise. Rien ne garantit qu'une application familiale puisse être approuvée.

En conséquence :

- le mode renforcé est exclu du MVP ;
- aucune communication commerciale ne le promet ;
- une étude de faisabilité est menée en parallèle (approbation DPC, ou Android Management API sous réserve de sa politique d'usage) ;
- l'activation par la commande adb est réservée aux tests et n'est pas un parcours destiné aux familles ;
- la décision de l'intégrer fait l'objet d'un avenant.

## 5.3. Exigences liées à Google Play

| Exigence | Traduction dans TILOO |
|---|---|
| Déclaration d'application de surveillance | Métadonnée isMonitoringTool avec la valeur child_monitoring |
| Transparence | Notification permanente et icône clairement identifiable ; aucune surveillance cachée |
| Règles « Familles » | Aucun identifiant publicitaire, numéro de téléphone ou SDK non autorisé pour les enfants |
| Localisation | Restreinte pour les applications destinées uniquement aux enfants ; exclue du MVP |
| Liste des applications installées | Déclaration ciblée des applications lançables ; éviter la permission QUERY_ALL_PACKAGES |
| Permissions sensibles | Déclaration justifiée, écran d'explication avant chaque demande |

Ces règles évoluent. Elles sont revérifiées au début de la phase 0 et avant chaque publication. Le compte développeur et la vérification d'identité de l'éditeur sont préparés dès la phase 0.

## 5.4. Sécurité de l'enfant

Les appels d'urgence restent toujours possibles. Aucune règle, panne ou expiration ne doit les empêcher. Le parent peut définir des applications toujours autorisées (téléphone, horloge, par exemple).

# 6. Parcours principaux

## 6.1. Première mise en route

1. Le parent crée son compte sur la PWA (adresse e-mail et mot de passe vérifiés, ou connexion Google via Firebase Auth) et se connecte ; aucune donnée familiale n'est accessible sans authentification.
2. Il accepte les conditions et la politique de confidentialité.
3. Il crée un ou plusieurs profils enfants.
4. Il installe TILOO sur l'appareil et scanne le QR code temporaire.
5. Il choisit les profils disponibles sur cet appareil.
6. Il définit le PIN parent.
7. Il accorde les autorisations, chacune précédée d'une explication.
8. Il choisit les applications autorisées et les limites, à partir de réglages proposés selon l'âge.
9. Un test guidé vérifie que le blocage fonctionne.

## 6.2. Utilisation quotidienne par l'enfant

1. L'enfant choisit son avatar.
2. Il saisit son code de profil, s'il est activé.
3. Il voit son accueil, ses applications et son temps restant.
4. Il est averti avant la fin du temps.
5. À la fin, un écran explique la situation et propose d'envoyer une demande.

## 6.3. Intervention sur place par le parent

1. Le parent ouvre le mode parent et saisit son PIN.
2. Il accorde du temps, autorise une application, change de profil ou accède aux réglages.
3. Le changement s'applique immédiatement, même hors ligne, puis se synchronise.

# 7. Exigences fonctionnelles

## 7.1. Compte et authentification

L'authentification du parent est obligatoire : aucune donnée familiale (profils, appareils, règles, statistiques, demandes) n'est accessible sans une session parentale authentifiée, dans la PWA comme depuis le mode parent local.

| ID | Exigence | Priorité |
|---|---|---|
| EF-AUT-01 | Inscription par adresse e-mail et mot de passe, avec vérification de l'adresse | MVP |
| EF-AUT-02 | Mot de passe d'au moins 10* caractères, haché avec Argon2id | MVP |
| EF-AUT-03 | Blocage temporaire progressif après 5* échecs | MVP |
| EF-AUT-04 | Réinitialisation par lien à usage unique valable 30* minutes | MVP |
| EF-AUT-05 | Messages d'erreur ne révélant pas l'existence d'un compte | MVP |
| EF-AUT-06 | Liste des sessions ouvertes et fermeture à distance | MVP |
| EF-AUT-07 | Nouvelle authentification pour les opérations sensibles | MVP |
| EF-AUT-08 | Suppression du compte et des données depuis le portail | MVP |
| EF-AUT-09 | Connexion via Google limitée à Firebase Authentication (Google Sign-In) ; aucun autre fournisseur externe ni service Firebase d'identité | MVP |
| EF-AUT-10 | Vérification du jeton Firebase côté backend NestJS ; un compte Google déjà lié à un e-mail existant est rattaché à ce compte plutôt que dupliqué | MVP |
| EF-AUT-11 | Invitation d'un second responsable | V1.5 |
| EF-AUT-12 | Inscription par numéro de téléphone, après validation juridique | Conditionnel |

## 7.2. Famille et profils enfants

| ID | Exigence | Priorité |
|---|---|---|
| EF-PRO-01 | Créer, modifier, désactiver et supprimer un profil | MVP |
| EF-PRO-02 | Profil composé d'un pseudonyme, d'un avatar, d'une tranche d'âge et d'une langue ; pas de date de naissance | MVP |
| EF-PRO-03 | Réglages par défaut proposés selon la tranche d'âge | MVP |
| EF-PRO-04 | Code de profil facultatif (chiffres ou images) pour empêcher l'usage du temps d'un frère ou d'une sœur | MVP |

## 7.3. Appareils et association

| ID | Exigence | Priorité |
|---|---|---|
| EF-APP-01 | Code ou QR code d'association à usage unique, valable 10* minutes | MVP |
| EF-APP-02 | Confirmation de l'association par le serveur et clé propre à chaque appareil | MVP |
| EF-APP-03 | Affectation de plusieurs profils à un appareil | MVP |
| EF-APP-04 | Affichage du nom, de la dernière synchronisation, de la version et de l'état des autorisations | MVP |
| EF-APP-05 | Retrait d'un appareil avec révocation de sa clé ; l'appareil efface les données familiales dès qu'il en est informé | MVP |
| EF-APP-06 | Désinstallation guidée depuis le mode parent, avec restauration du launcher habituel | MVP |

## 7.4. Mode parent local

| ID | Exigence | Priorité |
|---|---|---|
| EF-PIN-01 | Accès protégé par un PIN de 6* chiffres, différent du code des enfants | MVP |
| EF-PIN-02 | PIN vérifiable hors ligne ; seule une empreinte salée est conservée sur l'appareil | MVP |
| EF-PIN-03 | Délai croissant après 5* erreurs, conservé après redémarrage | MVP |
| EF-PIN-04 | Fermeture automatique après 2* minutes d'inactivité ou à l'extinction de l'écran | MVP |
| EF-PIN-05 | Actions locales : changer de profil, ajouter du temps, autoriser une application, traiter une demande, mettre TILOO en pause | MVP |
| EF-PIN-06 | PIN oublié : redéfinition depuis le portail, appliquée à la synchronisation suivante | MVP |
| EF-PIN-07 | Code de secours à usage unique pour un PIN oublié sans connexion | MVP |

## 7.5. Écran d'accueil enfant (launcher)

| ID | Exigence | Priorité |
|---|---|---|
| EF-ACC-01 | Sélecteur de profils à l'ouverture et après une veille prolongée | MVP |
| EF-ACC-02 | Affichage des seules applications autorisées pour le profil actif | MVP |
| EF-ACC-03 | Pastille de temps restant toujours visible | MVP |
| EF-ACC-04 | Accès à l'espace éducatif, au navigateur et aux demandes | MVP |
| EF-ACC-05 | Présentation adaptée à la tranche d'âge | MVP |
| EF-ACC-06 | Messages de restriction positifs et compréhensibles, avec audio pour les 3 à 5 ans | MVP |
| EF-ACC-07 | Retour au sélecteur ou à l'accueil après redémarrage | MVP |

## 7.6. Gestion des applications

| ID | Exigence | Priorité |
|---|---|---|
| EF-APL-01 | Détection des applications lançables et envoi de la liste au portail | MVP |
| EF-APL-02 | Trois états par application et par profil : toujours autorisée, autorisée avec limite de temps, bloquée | MVP |
| EF-APL-03 | Toute nouvelle application est bloquée par défaut | MVP |
| EF-APL-04 | Blocage des réglages système et de la boutique d'applications pour les profils enfants, sous réserve de la phase 0 | MVP |
| EF-APL-05 | Limite quotidienne par application | V1.5 |
| EF-APL-06 | Catégories d'applications | V1.5 |

## 7.7. Temps d'écran

| ID | Exigence | Priorité |
|---|---|---|
| EF-TPS-01 | Limite quotidienne par enfant, différente selon le jour de la semaine | MVP |
| EF-TPS-02 | Plages horaires autorisées et heure du coucher | MVP |
| EF-TPS-03 | Temps supplémentaire accordé par le parent, valable le jour même | MVP |
| EF-TPS-04 | Alertes à 10* et 5* minutes de la fin | MVP |
| EF-TPS-05 | Blocage à l'expiration, hors applications essentielles | MVP |
| EF-TPS-06 | Pause obligatoire après une durée d'utilisation continue | V1.5 |
| EF-TPS-07 | Temps éducatif décompté séparément, au choix du parent | V1.5 |

Règles de calcul :

- le temps est compté lorsque l'écran est allumé, déverrouillé et qu'un profil enfant est actif ;
- le mode parent ne consomme pas le temps de l'enfant ;
- la journée change à minuit dans le fuseau de la famille ;
- la mesure s'appuie sur une horloge monotone, insensible au changement manuel de l'heure ;
- après un redémarrage, le compteur est restauré ; une heure incohérente est signalée et la règle la plus restrictive s'applique jusqu'à confirmation ;
- le quota est rattaché à l'enfant et partagé entre ses appareils après synchronisation ;
- hors ligne, chaque appareil applique le dernier solde connu : un dépassement est possible et doit être expliqué au parent.

## 7.8. Navigateur sécurisé

| ID | Exigence | Priorité |
|---|---|---|
| EF-NAV-01 | Navigateur intégré fondé sur Android WebView | MVP |
| EF-NAV-02 | Mode liste blanche, actif par défaut : seuls les sites approuvés sont accessibles | MVP |
| EF-NAV-03 | Liste de sites adaptée à chaque tranche d'âge, complétée par le parent | MVP |
| EF-NAV-04 | Contrôle de chaque navigation et redirection ; refus des protocoles externes et des liens vers d'autres applications | MVP |
| EF-NAV-05 | Aucun téléchargement, aucune fenêtre surgissante ; erreurs de certificat non contournables | MVP |
| EF-NAV-06 | Page de blocage avec demande d'autorisation | MVP |
| EF-NAV-07 | Historique des sites consultable par le parent, conservé 30* jours | MVP |
| EF-NAV-08 | Blocage des autres navigateurs par le moteur de règles | MVP |
| EF-NAV-09 | Liste noire et filtrage par catégorie pour les 10 à 13 ans | V1.5 |

Le filtrage ne concerne que ce navigateur. Il n'est jamais présenté comme une garantie absolue.

## 7.9. Espace éducatif et ludique

Contenu minimal du MVP, proposé* :

| Catégorie | 3 à 5 ans | 6 à 9 ans | 10 à 13 ans |
|---|---|---|---|
| Lettres et langage | 5 activités | 5 activités | 5 activités |
| Chiffres et calcul | 5 activités | 5 activités | 5 activités |
| Logique et jeux | 5 activités | 5 activités | 5 activités |
| Vidéos éducatives | 5 vidéos | 5 vidéos | 5 vidéos |

| ID | Exigence | Priorité |
|---|---|---|
| EF-EDU-01 | Catalogue filtré par tranche d'âge et catégorie | MVP |
| EF-EDU-02 | Activités intégrées utilisables hors ligne | MVP |
| EF-EDU-03 | Vidéos hébergées ou sous licence, sans publicité ni suggestion externe | MVP |
| EF-EDU-04 | Preuve des droits d'utilisation enregistrée pour chaque contenu avant publication | MVP |
| EF-EDU-05 | Mise à jour du catalogue depuis le serveur, en Wi-Fi par défaut | MVP |
| EF-EDU-06 | Suivi de la progression | V1.5 |
| EF-EDU-07 | Parcours éducatifs et bibliothèque enrichie | V2 |

## 7.10. Demandes de l'enfant

| ID | Exigence | Priorité |
|---|---|---|
| EF-DEM-01 | Demander du temps, une application ou un site, en choisissant des options sans saisie libre | MVP |
| EF-DEM-02 | Réponse immédiate possible sur place avec le PIN parent | MVP |
| EF-DEM-03 | Réponse à distance depuis le portail | MVP |
| EF-DEM-04 | États : en attente, acceptée, refusée, expirée ; expiration à minuit pour une demande de temps | MVP |
| EF-DEM-05 | Limite de 3* demandes en attente par profil | MVP |
| EF-DEM-06 | Hors ligne, la demande est conservée et son état affiché à l'enfant | MVP |

## 7.11. Commandes à distance

| ID | Exigence | Priorité |
|---|---|---|
| EF-CMD-01 | Verrouiller l'espace enfant, réactiver, ajouter du temps, modifier les règles | MVP |
| EF-CMD-02 | États : PENDING, DELIVERED, APPLIED, FAILED, EXPIRED, CANCELLED | MVP |
| EF-CMD-03 | Expiration par défaut après 24* heures | MVP |
| EF-CMD-04 | Aucune action annoncée comme réalisée sans confirmation de l'appareil | MVP |

## 7.12. Statistiques et notifications

| ID | Exigence | Priorité |
|---|---|---|
| EF-STA-01 | Temps total et temps par application, par jour et sur 7 jours, pour chaque enfant | MVP |
| EF-STA-02 | Signalement des périodes aux données incomplètes | MVP |
| EF-STA-03 | Vue mensuelle et comparaisons | V1.5 |
| EF-NOT-01 | Au parent : demande, autorisation retirée, appareil non synchronisé depuis 48* heures | MVP |
| EF-NOT-02 | Canaux : liste dans le portail et e-mail ; notifications Web ensuite | MVP |
| EF-NOT-03 | À l'enfant : fin de temps proche, réponse à une demande, restriction | MVP |

## 7.13. Administration

| ID | Exigence | Priorité |
|---|---|---|
| EF-ADM-01 | Authentification à deux facteurs obligatoire | MVP |
| EF-ADM-02 | Publication et retrait des contenus et des listes de sites | MVP |
| EF-ADM-03 | Support limité aux métadonnées du compte et des appareils ; aucun accès libre à l'historique d'un enfant | MVP |
| EF-ADM-04 | Journalisation de tout accès et de toute modification | MVP |

## 7.14. Géolocalisation

La géolocalisation est exclue du MVP. Son ajout en V1.5 est conditionné à une validation juridique et à la conformité aux règles Google Play. Elle serait désactivée par défaut, visible par l'enfant et conservée pour une durée limitée.

# 8. Fonctionnement hors ligne et synchronisation

## 8.1. Principes

- L'appareil applique la dernière politique valide, sans limite de durée hors ligne.
- Les règles, profils, compteurs, demandes et événements sont conservés localement.
- La synchronisation a lieu à l'ouverture, à la réception d'un signal et périodiquement avec WorkManager.
- Android ne garantit pas une heure d'exécution précise : aucune règle ne dépend d'une synchronisation ponctuelle.

## 8.2. Séquence

1. Authentification de l'appareil.
2. Envoi des événements en attente.
3. Réception de la politique la plus récente et des commandes valides.
4. Enregistrement local, puis application.
5. Accusé de réception.
6. Mise à jour de la date de synchronisation.

## 8.3. Résolution des conflits

| Situation | Règle |
|---|---|
| Deux politiques différentes | La version la plus élevée attribuée par le serveur l'emporte |
| Modification locale et modification distante | Le serveur ordonne les changements par élément ; la dernière action enregistrée est affichée avec son auteur |
| Commande reçue deux fois | Ignorée la seconde fois grâce à son identifiant unique |
| Événement déjà reçu | Acquitté sans être compté à nouveau |
| Commande expirée | Non exécutée et signalée |
| Temps utilisé sur deux appareils hors ligne | Consommations additionnées à la synchronisation |

# 9. Architecture technique

## 9.1. Composants

| Composant | Technologie | Rôle |
|---|---|---|
| Interface Android | Flutter / Dart | Écrans enfant, mode parent, activités éducatives |
| Cœur Android | Kotlin | Launcher, moteur de règles, mesure, blocage, synchronisation |
| Base locale | Room (SQLite) | Source unique des données sur l'appareil |
| Navigateur | WebView pilotée en Kotlin | Filtrage des sites |
| Portail Parent et administration | Nuxt 4 / Vue 3 | PWA parent responsive en priorité mobile et interface d'administration Web |
| Backend | NestJS / TypeScript | API REST, règles métier, droits |
| ORM | Prisma | Accès aux données, migrations versionnées, implémentation des repositories |
| Base centrale | PostgreSQL | Données de référence |
| Fichiers | Stockage compatible S3 | Contenus éducatifs |
| Authentification Google | Firebase Authentication | Connexion via Google uniquement ; e-mail/mot de passe gérés par le backend |
| Signaux | Firebase Cloud Messaging | Réveil de l'appareil, sans donnée sensible |

## 9.2. Répartition entre Flutter et Kotlin

Principe directeur : les règles s'appliquent même lorsque l'interface Flutter n'est pas ouverte.

- Kotlin est le seul à écrire dans la base locale.
- Le moteur de règles, la mesure du temps, le blocage et la synchronisation sont entièrement natifs.
- Flutter affiche l'état et transmet les intentions de l'utilisateur.
- La communication passe par des interfaces typées (Pigeon) sur les Platform Channels.
- L'écran de blocage est natif, pour s'afficher rapidement sur un appareil modeste.

## 9.3. Moteur de règles

Le moteur répond à la question : « cette application est-elle utilisable par ce profil maintenant ? ». Il évalue dans cet ordre :

1. urgence et applications essentielles : autorisées ;
2. mode parent actif : autorisé ;
3. verrouillage demandé par le parent : bloqué ;
4. application bloquée pour le profil : bloquée ;
5. heure du coucher ou hors plage autorisée : bloquée ;
6. quota épuisé et application soumise au quota : bloquée ;
7. dans les autres cas : autorisée.

Le moteur est une bibliothèque Kotlin indépendante de l'interface, couverte par des tests unitaires.

## 9.4. Backend

Le backend est un monolithe modulaire : authentification, familles, profils, appareils, politiques, temps d'écran, demandes, commandes, synchronisation, contenus, notifications, rapports, audit et administration. L'API est versionnée et documentée avec OpenAPI. Les anciennes versions de l'application restent acceptées pendant une période de transition annoncée.

## 9.5. Environnements et exploitation

- Quatre environnements : Développement, Test, Staging, Production.
- Intégration continue avec tests automatiques sur chaque modification.
- Sauvegarde quotidienne chiffrée et test de restauration trimestriel*.
- Supervision des erreurs sans donnée personnelle dans les journaux.

## 9.6. Modèle de données

| Entité | Rôle principal |
|---|---|
| Family | Foyer et fuseau horaire |
| Guardian | Compte d'un responsable |
| Child | Profil enfant |
| Device | Appareil associé et état |
| DeviceProfile | Lien entre un appareil et un enfant |
| Policy | Règles versionnées d'un enfant |
| AppRule | État d'une application pour un enfant |
| InstalledApp | Application détectée sur un appareil |
| UsageSession | Durée d'utilisation |
| TimeGrant | Temps supplémentaire accordé |
| ChildRequest | Demande et décision |
| Command | Commande à distance |
| SiteRule | Site autorisé ou bloqué |
| Content | Ressource éducative et ses droits |
| AuditLog | Opérations sensibles |

## 9.7. Conception de l'API

### 9.7.1. Principes généraux

| Règle | Décision |
|---|---|
| Style | API REST JSON, ressource au pluriel, verbe HTTP sémantique |
| Versionnage | Préfixe d'URL `/api/v1` ; une version majeure à la fois ; période de transition annoncée pour les anciennes applications (cf. § 9.4) |
| Format | `application/json; charset=utf-8`, dates ISO 8601 en UTC, durées en secondes, identifiants UUID v4 |
| Pagination | Pagination par curseur privilégiée pour les historiques volumineux et les flux d'événements ; paramètres `page` et `limit` (défaut 20*, maximum 100*) pour les listes simples, réponse enveloppée avec `total` |
| Tri et filtres | Paramètres `sort` (champ, préfixe `-` pour ordre descendant) et filtres documentés par ressource |
| Idempotence | En-tête `Idempotency-Key` obligatoire pour toute commande à distance et tout envoi d'événements (double envoi ignoré, cf. § 8.3) |
| Concurrence | Verrou optimiste sur les politiques : champ `version` ; mise à jour obsolète rejetée en `409 Conflict` |
| Erreurs | Format RFC 9457 – Problem Details for HTTP APIs (cf. 9.7.5) |
| Documentation | Spécification OpenAPI 3.1 générée depuis le code NestJS (`@nestjs/swagger`), servie sur `/docs` (accès restreint) |
| Sécurité | HTTPS obligatoire, HSTS, limitation du débit (cf. § 11.1), CORS restreint à l'origine de la PWA |

### 9.7.2. Authentification des appels

| Client | Mécanisme | Détails |
|---|---|---|
| Application Android (enfant) | Jeton d'appareil | Émis lors de l'association (§ 9.7.4), stocké dans Keystore, renouvelable, révocable par le parent ; portées limitées aux endpoints `/sync/*` |
| PWA parent et mode local protégé par PIN | JWT Bearer (access + refresh) | Access 15 min**, refresh 30 jours avec rotation, transmis en en-tête Authorization ; e-mail/mot de passe vérifiés par NestJS (Argon2id) ; connexion Google validée via Firebase Auth côté backend (EF-AUT-10) |
| Administration | JWT + MFA | Rôle `admin` requis ; toutes les actions passent en journal d'audit |

En-tête : `Authorization: Bearer <token>`. Un jeton expiré ou révoqué renvoie `401` ; un rôle insuffisant renvoie `403`.

### 9.7.3. Tableau des endpoints (MVP)

| Groupe | Méthode | Endpoint | Description | Client |
|---|---|---|---|---|
| Santé | GET | `/api/v1/health` | État du service (sonde de déploiement, public) | — |
| Auth | POST | `/api/v1/auth/register` | Création du compte parent (e-mail, mot de passe) | PWA |
| Auth | POST | `/api/v1/auth/login` | Connexion e-mail/mot de passe, retourne le pair JWT | PWA |
| Auth | POST | `/api/v1/auth/google` | Vérifie le jeton Firebase (connexion Google uniquement) et connecte ou rattache au compte existant (EF-AUT-10) | PWA |
| Auth | POST | `/api/v1/auth/refresh` | Renouvellement par refresh token (rotation) | PWA |
| Auth | POST | `/api/v1/auth/logout` | Révocation du refresh token courant | PWA |
| Auth | POST | `/api/v1/auth/password/forgot` | Envoi d'un lien de réinitialisation (jeton à usage unique) | PWA |
| Auth | POST | `/api/v1/auth/password/reset` | Réinitialisation avec le jeton reçu | PWA |
| Auth | PATCH | `/api/v1/auth/password` | Changement de mot de passe authentifié | PWA |
| Famille | GET | `/api/v1/family` | Foyer courant (fuseau horaire, paramètres) | PWA |
| Famille | PATCH | `/api/v1/family` | Modification du foyer | PWA |
| Profils | GET | `/api/v1/children` | Liste des enfants | PWA |
| Profils | POST | `/api/v1/children` | Création d'un profil enfant | PWA |
| Profils | GET | `/api/v1/children/{childId}` | Détail d'un profil | PWA |
| Profils | PATCH | `/api/v1/children/{childId}` | Modification (prénom, tranche d'âge, avatar) | PWA |
| Profils | DELETE | `/api/v1/children/{childId}` | Suppression avec purge conforme (cf. § 11) | PWA |
| Appareils | GET | `/api/v1/devices` | Liste des appareils de la famille et état de synchronisation | PWA |
| Appareils | GET | `/api/v1/devices/{deviceId}` | Détail d'un appareil | PWA |
| Appareils | DELETE | `/api/v1/devices/{deviceId}` | Dissociation d'un appareil (EF-APP-06 si désinstallation guidée) | PWA |
| Association | POST | `/api/v1/pairings` | Le parent crée une association (code ou QR) | PWA |
| Association | GET | `/api/v1/pairings/{pairingId}` | Statut de l'association | PWA |
| Association | DELETE | `/api/v1/pairings/{pairingId}` | Annulation de l'association | PWA |
| Association | POST | `/api/v1/pairings/{code}/claim` | L'appareil consomme le code et reçoit son jeton d'appareil | Android |
| Politiques | GET | `/api/v1/children/{childId}/policy` | Politique courante (applications, temps, sites, heures) | PWA |
| Politiques | PUT | `/api/v1/children/{childId}/policy` | Remplacement complet versionné (verrou optimiste) | PWA |
| Applications | GET | `/api/v1/devices/{deviceId}/apps` | Applications installées détectées | PWA |
| Temps | GET | `/api/v1/children/{childId}/usage` | Agrégats de temps d'écran (filtres : période, appareil) | PWA |
| Temps | POST | `/api/v1/children/{childId}/grants` | Temps supplémentaire accordé (avec expiration) | PWA |
| Demandes | GET | `/api/v1/children/{childId}/requests` | Demandes de l'enfant (filtre statut) | PWA |
| Demandes | PATCH | `/api/v1/requests/{requestId}` | Décision du parent : `{"decision":"accept"|"refuse"}` | PWA |
| Commandes | POST | `/api/v1/commands` | Créer une commande (`lock`, `unlock`, `grant_time`, `policy_update`) ; idempotent | PWA |
| Commandes | GET | `/api/v1/commands?status=pending` | Suivi des états (EF-CMD-02) | PWA |
| Contenus | GET | `/api/v1/contents?ageBand=&lang=fr` | Catalogue éducatif (métadonnées + URL signée S3) | Android |
| Contenus | GET | `/api/v1/contents/{contentId}` | Détail d'une ressource | Android |
| Notifications | GET | `/api/v1/notifications` | Notifications in-app de la PWA | PWA |
| Notifications | POST | `/api/v1/devices/push-tokens` | Enregistrer un jeton FCM (sans donnée sensible) | Android |
| Synchronisation | POST | `/api/v1/sync/events` | Push des événements d'usage hors ligne (batch, idempotent) | Android |
| Synchronisation | GET | `/api/v1/sync/changes?since={cursor}` | Pull : politique, commandes valides, contenus modifiés, curseur de reprise | Android |
| Synchronisation | POST | `/api/v1/sync/ack` | Accusé de réception des commandes appliquées (états EF-CMD-02) | Android |
| Admin | GET | `/api/v1/admin/families` | Recherche de foyers | Admin |
| Admin | POST | `/api/v1/admin/families/{familyId}/suspend` | Suspension d'un foyer | Admin |
| Admin | GET | `/api/v1/admin/audit` | Journal d'audit filtrable | Admin |

### 9.7.4. Contrat de synchronisation

La séquence du § 8.2 se traduit par trois appels, dans cet ordre :

1. `POST /sync/events` : l'appareil envoie ses événements en attente par lots (identifiant d'événement + horodatage local + signature de lot) ; le serveur répond par les identifiants acquittés (un doublon est acquitté sans être recompté).
2. `GET /sync/changes?since=<curseur>` : le serveur renvoie `{ policyVersion, policies[], commands[], contents[], cursor }` ; seules les données modifiées depuis le curseur sont transmises.
3. `POST /sync/ack` : l'appareil confirme les commandes reçues et appliquées ; sans accusé, la commande reste `pending` jusqu'à expiration (EF-CMD-03/04).

Aucune règle locale ne dépend du succès de ces appels : en cas d'échec, l'appareil réessaie plus tard (WorkManager) et conserve la dernière politique valide.

### 9.7.5. Format d'erreur commun

Les erreurs HTTP suivent le format RFC 9457 – Problem Details for HTTP APIs.

Exemple :

```json
{
  "type": "https://api.tiloo.app/errors/policy-version-conflict",
  "title": "Conflit de version",
  "status": 409,
  "detail": "La politique a été modifiée entre-temps.",
  "code": "POLICY_VERSION_CONFLICT"
}
```

Les erreurs ne doivent jamais exposer :

- Les traces d'exécution.
- Les requêtes SQL.
- Les secrets.
- Les tokens.
- Les informations internes de l'infrastructure.

| Code HTTP | Cas | Exemples de `code` |
|---|---|---|
| 400 | Requête invalide | `VALIDATION_FAILED` |
| 401 | Non authentifié ou jeton expiré/révoqué | `TOKEN_EXPIRED`, `DEVICE_REVOKED` |
| 403 | Droits insuffisants (hors périmètre familial) | `FORBIDDEN` |
| 404 | Ressource inexistante ou hors de la famille appelante | `NOT_FOUND` |
| 409 | Conflit (version obsolète, doublon) | `POLICY_VERSION_CONFLICT`, `ALREADY_EXISTS` |
| 410 | Association expirée | `PAIRING_EXPIRED` |
| 422 | Sémantiquement invalide (enfant hors tranche d'âge) | `AGE_BAND_MISMATCH` |
| 429 | Limite de débit atteinte (avec `Retry-After`) | `RATE_LIMITED` |
| 500 | Erreur interne (message générique) | `INTERNAL` |

Les réponses `404` sont utilisées plutôt que `403` lorsqu'une ressource appartient à une autre famille, afin de ne pas révéler son existence.

### 9.7.6. Livrables de conception API

- Spécification OpenAPI 3.1 (`openapi.yaml`) versionnée dans le dépôt, source de vérité pour la PWA, Flutter et Kotlin (génération de clients typés).
- Collection de tests d'intégration couvrant l'authentification, la synchronisation et les conflits (cf. chapitre 14 : « Tests d'intégration de l'API et de la synchronisation »).
- Jeu de données de recette (famille fictive, deux appareils, politique type).

### 9.7.7. Temps réel (WebSocket)

Le portail parent consomme une connexion WebSocket pour recevoir en temps réel :

- Les nouvelles demandes de l'enfant.
- Les changements de statut des commandes à distance (en attente, reçue, appliquée, échouée, expirée).
- Les alertes d'appareil (non synchronisé depuis 48 heures).
- Les notifications générales.

Le portail se reconnecte automatiquement après une coupure et bascule sur un polling HTTP périodique si le WebSocket est indisponible.

# 10. Identité visuelle et expérience utilisateur

TILOO utilise le système de design nommé Loutri dans les documents de conception : une mascotte loutre, un univers lagon doux et une approche Material 3 adaptée aux familles.

| Élément | Choix |
|---|---|
| Couleur principale | Bleu lagon profond #00515C |
| Couleur secondaire | Caramel #8C4E2E |
| Couleur tertiaire | Corail #85291D |
| Titres et repères enfants | Police Nunito |
| Réglages et textes parents | Police Commissioner |
| Codes et compteurs | Police Source Code Pro |
| Zones tactiles | 48 dp au minimum |
| Thèmes | Clair et sombre |

Règles d'expérience :

- ton encourageant pour l'enfant, factuel et rassurant pour le parent ;
- casse de phrase et verbes d'action précis ;
- formats homogènes : « 1 h 30 », « 45 min », « 19 h 30 » ;
- contraste conforme au niveau AA des WCAG ;
- information jamais transmise par la seule couleur ;
- animations brèves, sans boucle inutile.

Les polices et les illustrations sont intégrées à l'application pour fonctionner hors ligne. Les fiches de composants citées par le système de design doivent être jointes au dépôt avant le développement des interfaces.

# 11. Sécurité, confidentialité et cadre juridique

## 11.1. Sécurité

- Échanges chiffrés par HTTPS (TLS 1.2 au minimum).
- Jetons courts et révocables ; clés d'appareil protégées par Android Keystore.
- Contrôle côté serveur de l'appartenance à la famille pour chaque requête.
- Seule la connexion via Google s'appuie sur Firebase Authentication ; les identifiants e-mail et mot de passe restent gérés par le backend (Argon2id). Les données transmises à Google sont limitées au strict nécessaire et sont examinées dans le dossier ARTCI.
- Chiffrement au repos des données sensibles et des sauvegardes.
- Limitation du débit des API.
- Revue de sécurité fondée sur OWASP MASVS et ASVS avant le pilote.

## 11.2. Données collectées

| Donnée | Finalité | Conservation proposée* |
|---|---|---|
| E-mail du parent | Compte et sécurité | Durée du compte |
| Identifiant Google (si connexion via Google) | Authentification | Durée du compte |
| Pseudonyme, avatar, tranche d'âge | Personnalisation | Durée du profil |
| Liste des applications | Règles | Mise à jour continue |
| Durées d'utilisation détaillées | Statistiques | 90 jours |
| Sites consultés dans le navigateur | Information du parent | 30 jours |
| Demandes et commandes | Suivi | 90 jours |
| Journaux de sécurité | Protection du service | 12 mois |

Après suppression d'un compte, les données actives sont effacées sous 30* jours et disparaissent des sauvegardes à l'expiration de celles-ci.

## 11.3. Obligations en Côte d'Ivoire

La loi n° 2013-450 du 19 juin 2013 s'applique, sous le contrôle de l'ARTCI.

- Le traitement fait l'objet d'une déclaration préalable (article 5).
- Certains traitements exigent une autorisation préalable (article 7), notamment les transferts vers un pays tiers, c'est-à-dire hors CEDEAO, et certains identifiants.
- Un transfert hors CEDEAO suppose un niveau de protection équivalent ou supérieur et une autorisation (article 26).
- Les personnes disposent de droits d'information, d'accès, d'opposition, de rectification et d'effacement.

Conséquences pour le projet :

- choisir le pays d'hébergement avant la mise en production et, s'il est hors CEDEAO, demander l'autorisation ;
- examiner de la même manière les services tiers tels que Firebase et l'envoi d'e-mails ;
- ne pas collecter le numéro de téléphone au MVP ;
- désigner un responsable du traitement identifié ;
- faire valider le dossier par un juriste, y compris le consentement concernant les mineurs.

Ce chapitre ne constitue pas un avis juridique. Les délais de l'ARTCI doivent être intégrés au calendrier.

# 12. Exigences non fonctionnelles

| ID | Exigence | Cible proposée* |
|---|---|---|
| ENF-01 | Version minimale d'Android | Android 10, à confirmer en phase 0 |
| ENF-02 | Appareil de référence | 3 Go de mémoire vive |
| ENF-03 | Démarrage à froid de l'accueil | 3 secondes au plus |
| ENF-04 | Délai d'affichage du blocage | 2 secondes au plus |
| ENF-05 | Consommation de batterie attribuée à TILOO | 5 % par jour au plus |
| ENF-06 | Données mensuelles hors téléchargements éducatifs | 20 Mo au plus |
| ENF-07 | Taille de l'application hors contenus | 80 Mo au plus |
| ENF-08 | Temps de réponse de l'API (95e centile) | 800 ms au plus |
| ENF-09 | Disponibilité mensuelle du service | 99 % |
| ENF-10 | Langue | Français au MVP ; architecture prête pour d'autres langues |
| ENF-11 | PWA parent responsive | Desktop first : interface conçue et testée d'abord pour les écrans d'ordinateur (1024 dp), puis adaptée tablette et téléphone (360 dp) |
| ENF-12 | Installabilité de la PWA | Manifeste, HTTPS et mode hors ligne minimal (dernières données consultées) ; installation possible sur l'écran d'accueil du parent |
| ENF-12b | API backend NestJS | Déjà conçue et implémentée (dépôt `tiloo-api`), à consommer par le portail parent, Flutter et Kotlin |
| ENF-13 | Authentification obligatoire | Toute page parentale non authentifiée redirige vers la connexion ; session expirée après inactivité prolongée |

Une panne du serveur ne doit jamais lever les restrictions ni bloquer les urgences.

## 12.4. Dépôt Git et intégration continue

### 12.4.1. Dépôts attendus

| Dépôt | Contenu |
|---|---|
| `tiloo-docs` | Cahier des charges, maquettes, décisions (ce document) |
| `tiloo-api` | Backend NestJS, migrations PostgreSQL, OpenAPI |
| `tiloo-parent-pwa` | PWA parent Nuxt 4 (desktop first) |
| `tiloo-android` | Application enfant Kotlin (launcher, blocage, synchronisation) |

### 12.4.2. Conventions de branches

- Branche protégée : `main` (toujours déployable) ; aucune poussée directe, passage obligatoire par Pull Request.
- Branches de travail : `feature/<sujet>` (ex. `feature/auth-parent`), `fix/<sujet>`, `chore/<sujet>`.
- Une Pull Request = une fonctionnalité ou une correction ; revue obligatoire par au moins un pair ; vérifications CI au vert avant fusion.
- Fusion en squash pour garder un historique linéaire ; la branche est supprimée après fusion.

### 12.4.3. Commits

Format conventionnel : `<type>(<portée>): <description>` — types : `feat`, `fix`, `docs`, `refactor`, `test`, `chore`. Description en français, impératif, 72 caractères au plus.

### 12.4.4. Pipeline d'intégration continue (CI) minimal

| Étape | Outil | Déclencheur |
|---|---|---|
| Lint et formatage | ESLint / ktlint | À chaque commit de la PR |
| Tests unitaires avec couverture | Jest (API, PWA) / JUnit (Android) | À chaque commit de la PR |
| Tests d'intégration API | Conteneurs PostgreSQL de test | À chaque commit de la PR |
| Vérification OpenAPI | `openapi-typescript` / diff du schéma | À chaque PR touchant l'API |
| Build | Vite/Nuxt, Gradle, Docker | À chaque PR et sur `main` |
| Déploiement préproduction | Environnement isolé | Après fusion sur `main` |

Les identifiants (base de données, clés Firebase, jetons) sont injectés via secrets du fournisseur CI ; aucun secret n'est commité. Les modifications du cahier des charges suivent le même circuit : branche dédiée, Pull Request, relecture.

# 13. Organisation et phases

## 13.1. Phasage

| Phase | Contenu | Critère de sortie |
|---|---|---|
| 0. Faisabilité technique | Prototype du launcher et du blocage sur appareils réels ; vérification des règles Google Play | Blocage démontré sur au moins 3 marques, dont Tecno et Infinix |
| 1. Conception | Maquettes, modèle de données, API, dossier juridique | Maquettes et architecture validées |
| 2. Socle | Comptes, association, profils, synchronisation | Une règle du portail s'applique sur l'appareil |
| 3. MVP | Temps, applications, PIN, navigateur, éducatif, demandes | Recette du chapitre 14 réussie |
| 4. Pilote | Test fermé avec des familles | Indicateurs du chapitre 2 évalués |
| 5. Publication | Mise en ligne Google Play et exploitation | Déclarations approuvées |

## 13.2. Ordre de réalisation du MVP

Le MVP est large. Pour limiter le risque, les lots sont livrés dans cet ordre : temps et applications, puis mode parent et profils partagés, puis demandes, puis navigateur, enfin contenus éducatifs. Chaque lot est testable séparément.

## 13.3. Ressources à préciser

L'équipe, le calendrier et le budget ne sont pas encore définis. Ils sont chiffrés à la fin de la phase 0. La gratuité impose d'identifier le financement de l'hébergement, des contenus sous licence, des appareils de test et du support.

# 14. Recette et validation

## 14.1. Critères d'acceptation

| ID | Scénario | Résultat attendu |
|---|---|---|
| R-01 | Un parent tente de lire les données d'une autre famille | Accès refusé par le serveur |
| R-02 | Utiliser un code d'association expiré ou déjà utilisé | Refus |
| R-03 | Le quota se termine pendant l'usage d'une application | Blocage dans le délai ENF-04 |
| R-04 | Redémarrer l'appareil après épuisement du quota | Le blocage persiste |
| R-05 | Couper Internet puis utiliser l'appareil | Les règles restent appliquées |
| R-06 | Modifier manuellement la date | Aucun temps gagné ; anomalie signalée |
| R-07 | Changer de profil sur un appareil partagé | Applications et temps propres au profil |
| R-08 | Saisir 5 PIN erronés puis redémarrer | Le délai d'attente est conservé |
| R-09 | Accorder 15 min avec le PIN, hors ligne | Effet immédiat, synchronisé ensuite |
| R-10 | Suivre une redirection vers un site non approuvé | Page de blocage |
| R-11 | Recevoir deux fois la même commande | Un seul effet |
| R-12 | Passer un appel d'urgence quota épuisé | Appel possible |
| R-13 | Retirer une autorisation indispensable | Le parent est averti à la synchronisation |
| R-14 | Installer une nouvelle application | Bloquée par défaut |
| R-15 | Retirer un appareil depuis le portail | Accès révoqué et données effacées à la réception |
| R-16 | Ouvrir une page parentale sans être connecté | Redirection vers la connexion, aucune donnée affichée |
| R-17 | Se connecter via Google (Firebase Auth) avec un compte existant | Session ouverte, aucun doublon de compte |
| R-18 | Utiliser la PWA sur téléphone 360 dp puis sur tablette et ordinateur | Interface adaptée à chaque écran, zones tactiles conservées |

## 14.2. Plan de tests

- Tests unitaires du moteur de règles et du calcul du temps.
- Tests d'intégration de l'API et de la synchronisation.
- Tests sur appareils réels : Tecno, Infinix, Samsung et Xiaomi, sur plusieurs versions d'Android.
- Tests de redémarrage, batterie faible, économie d'énergie, réseau instable, changement d'heure et mise à jour.
- Tests de contournement réalisés volontairement.
- Tests d'usage avec des parents et, avec leur accord, des enfants de chaque tranche.

# 15. Livrables

1. Cahier des charges validé.
2. Rapport de faisabilité de la phase 0 et liste des appareils compatibles.
3. Maquettes des parcours enfant et parent.
4. Dossier d'architecture, modèle de données et documentation des API.
5. Code source de l'application, du portail et du backend.
6. Scripts de base de données et procédures de déploiement, sauvegarde et restauration.
7. Plan et rapport de tests.
8. Guides parent et enfant.
9. Politique de confidentialité, conditions d'utilisation et dossier ARTCI.
10. Dossier de publication Google Play.

# 16. Risques

| Risque | Gravité | Réponse |
|---|---|---|
| Blocage insuffisant en mode standard | Critique | Phase 0 obligatoire ; arrêt ou révision du produit en cas d'échec |
| Refus d'une déclaration Google Play | Critique | Transparence, usage minimal des permissions, dépôt anticipé sur une piste de test |
| Fermeture des services en arrière-plan par les constructeurs | Élevée | Service de premier plan, guidage des réglages, tests réels |
| Mode renforcé non approuvé | Élevée | Produit viable sans ce mode |
| Périmètre du MVP trop large | Élevée | Lots ordonnés et indépendants |
| Droits sur les contenus éducatifs | Élevée | Créations propres ou licences écrites |
| Délai des formalités ARTCI | Moyenne | Démarches dès la phase 1 |
| Coûts d'un service gratuit | Moyenne | Budget et plafonds de données avant le lancement |
| PIN découvert par l'enfant | Moyenne | Changement facile et journal des accès au mode parent |

# 17. Décisions à valider

## 17.1. Décisions acquises

- Nom : TILOO.
- Âges : 3 à 13 ans.
- Appareil partagé avec mode parent protégé par PIN.
- MVP incluant la sélection éducative, le navigateur sécurisé et les demandes de l'enfant.
- Produit gratuit, Android uniquement pour les appareils.
- Authentification obligatoire du parent sur la PWA ; connexion via Google assurée par Firebase Authentication, uniquement pour ce fournisseur.
- Version parent livrée sous forme de PWA responsive desktop first.

## 17.2. Propositions à confirmer

Toutes les valeurs marquées d'un astérisque sont des propositions de travail : sécurité des comptes et du PIN, durées de validité et de conservation, seuils d'alerte, performances, contenu éducatif minimal et objectifs du pilote.

## 17.3. Questions ouvertes

| Question | Échéance |
|---|---|
| Qui compose l'équipe et qui est responsable du traitement des données ? | Avant la phase 1 |
| Quel calendrier et quel budget ? | Fin de phase 0 |
| Où les données sont-elles hébergées ? | Phase 1 |
| Qui produit ou fournit les contenus éducatifs ? | Phase 1 |
| Le nom TILOO est-il disponible (marque, domaine, Google Play) ? | Avant la phase 1 |

# 18. Glossaire

| Terme | Explication |
|---|---|
| API | Interface d'échange entre logiciels |
| ARTCI | Autorité de régulation des télécommunications de Côte d'Ivoire, chargée de la protection des données |
| DPC | Application qui administre un appareil Android |
| Device Owner | Statut donnant des pouvoirs d'administration étendus sur un appareil |
| Launcher | Écran d'accueil Android |
| Lock Task Mode | Mode kiosque limitant l'appareil aux applications autorisées |
| MVP | Première version utilisable, limitée à l'essentiel |
| PWA | Application Web progressive, installable et adaptative, utilisée pour la version parent |
| PIN | Code numérique secret |
| Platform Channels | Communication entre Flutter et le code natif |
| Room | Bibliothèque Android pour la base locale SQLite |
| WebView | Composant qui affiche des pages Web dans une application |
| WorkManager | Outil Android de planification de tâches différées |
