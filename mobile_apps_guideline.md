# TILOO — Lignes directrices du launcher Android

**Document de référence fonctionnel et technique**  
**Version : 1.0**  
**Date : 31 décembre 2026**  
**Projet : TILOO — Environnement Android sécurisé pour enfants**

---

# 1. Vision et orientation du produit

## 1.1. Vision générale

TILOO est une application Android conçue avant tout comme un **launcher destiné aux enfants**, intégrant un système de contrôle parental et un environnement numérique sécurisé, éducatif et adapté à leur âge.

Un launcher est l'application qui constitue l'écran d'accueil principal d'un appareil Android. Il permet notamment d'afficher les applications, d'organiser leur accès et de naviguer dans l'environnement du téléphone ou de la tablette.

TILOO doit remplacer l'expérience habituelle de l'écran d'accueil Android par un environnement spécialement conçu pour les enfants de 3 à 13 ans.

L'enfant ne doit donc pas simplement ouvrir TILOO comme une application parmi d'autres. Lorsqu'il utilise son profil enfant, TILOO doit constituer son principal environnement d'utilisation de l'appareil.

## 1.2. Principe fondamental

**TILOO est l'environnement Android de l'enfant. Le contrôle parental est le mécanisme qui permet aux parents de configurer, sécuriser et superviser cet environnement.**

Cette distinction doit guider toutes les décisions de conception et de développement.

Le launcher est le cœur de l'application. Les fonctionnalités de gestion des applications, de temps d'écran, de navigation sécurisée, d'éducation et de supervision doivent s'intégrer naturellement à cet environnement.

## 1.3. Objectifs principaux

TILOO doit permettre de :

- Remplacer l'écran d'accueil Android habituel.
- Présenter une interface adaptée à l'âge de l'enfant.
- Afficher uniquement les applications autorisées pour son profil.
- Permettre le lancement des applications autorisées.
- Limiter les possibilités d'accès aux espaces système non autorisés, dans les limites techniques d'Android.
- Afficher le temps d'utilisation restant.
- Appliquer les règles parentales.
- Proposer un espace éducatif et ludique.
- Donner accès à un navigateur sécurisé intégré.
- Permettre à l'enfant de formuler des demandes à ses parents.
- Continuer à appliquer les dernières règles valides sans connexion Internet.
- Permettre à plusieurs enfants d'utiliser un même appareil avec des profils distincts.

---

# 2. Périmètre fonctionnel

## 2.1. Les composants de TILOO

TILOO est constitué de plusieurs composants fonctionnels complémentaires.

| Composant | Responsabilité |
|---|---|
| Launcher Android | Remplacement de l'écran d'accueil et navigation principale |
| Gestion des profils | Sélection et gestion du profil enfant actif |
| Gestion des applications | Affichage et lancement des applications autorisées |
| Moteur de règles | Application des restrictions parentales |
| Gestion du temps | Calcul et affichage du temps d'utilisation |
| Mode parent local | Administration de proximité protégée par PIN |
| Navigateur sécurisé | Navigation Web encadrée |
| Espace éducatif | Activités, jeux, contenus et ressources adaptés à l'âge |
| Demandes de l'enfant | Communication des demandes d'autorisation |
| Synchronisation | Échange des règles et événements avec le serveur |
| Notifications | Information du parent et de l'enfant |

## 2.2. Périmètre de l'application Android

L'application Android doit être unique et intégrer :

- L'environnement enfant.
- Le launcher.
- Le mode parent local.
- Les services nécessaires au fonctionnement du contrôle parental.
- Le stockage local.
- La synchronisation avec le serveur.

Il n'est pas prévu de développer une application Android distincte pour les parents dans le périmètre actuel.

Le parent dispose également d'un portail Web sous forme de PWA responsive.

## 2.3. Éléments exclus

TILOO ne doit pas devenir un outil de surveillance intrusive.

Sont exclus :

- La lecture des SMS.
- La lecture des conversations privées.
- L'accès au contenu des messageries.
- La collecte des mots de passe saisis.
- L'enregistrement des frappes clavier.
- L'écoute du microphone.
- L'activation cachée de la caméra.
- La capture d'écran à l'insu de l'utilisateur.
- La reconnaissance faciale.
- L'analyse comportementale intrusive.
- Le filtrage de l'ensemble du trafic Internet de l'appareil.
- La publicité et la revente de données.

---

# 3. Utilisateurs et profils enfants

## 3.1. Utilisateurs

Le système distingue quatre rôles :

| Rôle | Responsabilité |
|---|---|
| Parent titulaire | Gestion de la famille, des enfants, des appareils et des règles |
| Second responsable | Gestion partagée, prévue en V1.5 |
| Enfant | Utilisation de l'environnement TILOO |
| Administrateur | Gestion des contenus, catégories et opérations de support |

## 3.2. Gestion de plusieurs enfants

Un même appareil peut accueillir plusieurs profils enfants.

Règles :

- Une famille peut posséder plusieurs enfants.
- Une famille peut posseder plusieurs appareils.
- Un appareil est rattaché à une seule famille.
- Un appareil peut accueillir jusqu'à cinq profils enfants, valeur proposée à confirmer.
- Un enfant peut utiliser plusieurs appareils.
- Un seul profil enfant est actif à un instant donné sur un appareil.
- Chaque profil dispose de ses propres règles et de son propre temps d'utilisation.

## 3.3. Tranches d'âge

L'interface doit être adaptée aux capacités de compréhension et d'autonomie de l'enfant.

| Tranche | Principes d'interface |
|---|---|
| 3 à 5 ans | Grandes icônes, images, consignes audio, très peu de texte |
| 6 à 9 ans | Libellés courts, catégories simples, progression visible |
| 10 à 13 ans | Interface plus sobre, recherche, explications des règles |

Les tranches d'âge servent à proposer des réglages par défaut. Le parent conserve la possibilité de les modifier.

---

# 4. Architecture générale du launcher

## 4.1. Le launcher comme point d'entrée principal

Le launcher TILOO doit être déclaré comme application d'accueil Android.

L'objectif est que l'utilisateur puisse définir TILOO comme launcher par défaut.

Une fois cette configuration effectuée, l'appui sur le bouton d'accueil Android doit conduire à l'environnement TILOO lorsque celui-ci est le launcher sélectionné.

Le launcher doit gérer :

- Le démarrage de l'environnement enfant.
- La sélection du profil.
- L'affichage de l'accueil.
- L'organisation des applications.
- Le lancement des applications.
- Le retour à l'environnement TILOO lorsque cela est techniquement possible.
- Le retour à l'accueil après fermeture d'une application.
- La restauration de l'environnement après redémarrage.

## 4.2. Structure fonctionnelle de l'accueil

L'écran d'accueil doit comporter les zones suivantes :

### A. En-tête

Informations possibles :

- Avatar de l'enfant.
- Prénom ou pseudonyme.
- Date et heure.
- Indication de connexion si utile.
- Accès protégé au mode parent.

### B. Temps restant

Le temps restant doit être clairement visible sur l'écran d'accueil.

Il doit être présenté sous une forme compréhensible pour l'enfant.

Exemples :

- « Il te reste 45 minutes. »
- « Encore 10 minutes de jeu ! »
- « Ton temps d'écran est terminé pour aujourd'hui. »

La présentation doit être adaptée à l'âge.

### C. Applications autorisées

Le launcher affiche les applications accessibles au profil actif.

Les applications doivent être présentées sous forme de grandes tuiles ou cartes :

- Icône de l'application.
- Nom de l'application.
- Éventuellement une catégorie.
- Indication du temps disponible lorsque cela est pertinent.

Les applications interdites ne doivent pas apparaître dans l'environnement enfant.

### D. Accès aux espaces TILOO

L'accueil doit permettre d'accéder aux espaces internes suivants :

- Espace éducatif.
- Navigateur sécurisé.
- Demandes adressées aux parents.

Ces accès doivent être intégrés au même univers graphique que le launcher.

### E. Navigation

La navigation doit rester simple, cohérente et adaptée à la tranche d'âge.

Éviter les menus complexes, les interactions ambiguës et les éléments trop petits.

## 4.3. Organisation des applications

Le launcher doit permettre de présenter les applications selon une organisation adaptée à l'enfant.

La présentation peut comprendre :

- Une grille d'applications.
- Des catégories.
- Des applications favorites ou mises en avant.
- Des sections spécifiques selon le profil.

Les catégories et l'organisation doivent respecter les règles parentales.

Les possibilités de personnalisation avancée sont à considérer comme une évolution, sauf décision contraire du cahier des charges.

## 4.4. Navigation entre les écrans

L'environnement doit prévoir des parcours simples :

1. Accueil.
2. Liste ou catégorie d'applications.
3. Application sélectionnée.
4. Retour à l'environnement TILOO.
5. Accès aux espaces éducatif et navigateur.
6. Accès aux demandes.

Le comportement du bouton Retour Android doit être étudié et contrôlé sans empêcher les fonctions essentielles du système.

---

# 5. Gestion des applications Android

## 5.1. Découverte des applications installées

TILOO doit être capable d'identifier les applications lançables installées sur l'appareil.

La découverte repose notamment sur les mécanismes Android appropriés, dont `PackageManager`.

Les informations nécessaires peuvent comprendre :

- Nom de l'application.
- Identifiant du package.
- Icône.
- Disponibilité d'une activité de lancement.
- État de disponibilité.

La découverte doit respecter les règles de visibilité des packages Android.

Il faut privilégier une déclaration ciblée des applications visibles plutôt que demander systématiquement `QUERY_ALL_PACKAGES`.

## 5.2. États des applications

Chaque application doit disposer d'un état par profil enfant.

Trois états sont prévus :

| État | Comportement |
|---|---|
| Toujours autorisée | L'application reste accessible selon les règles essentielles |
| Autorisée avec limite | L'application est accessible sous condition de temps |
| Bloquée | L'application n'est pas proposée à l'enfant |

Toute nouvelle application détectée doit être bloquée par défaut, jusqu'à décision du parent.

## 5.3. Gestion depuis le portail parent

Le parent doit pouvoir :

- Consulter les applications détectées.
- Autoriser une application.
- Interdire une application.
- Définir des horaires d'autorisation.
- Définir des limites quotidiennes par application lorsque cette mesure est disponible.
- Gérer des règles différentes selon l'enfant ou l'appareil.

Les catégories d'applications sont prévues en V1.5.

## 5.4. Gestion côté enfant

L'enfant doit pouvoir :

- Voir les applications autorisées.
- Ouvrir une application autorisée.
- Comprendre pourquoi une application est bloquée.
- Envoyer une demande d'autorisation lorsque cette fonction est disponible.

## 5.5. Lancement et contrôle des applications

Lorsqu'une application est sélectionnée :

1. TILOO vérifie l'état de l'application.
2. Le moteur de règles vérifie les restrictions applicables.
3. Si l'application est autorisée, TILOO lance son activité Android.
4. Si elle est interdite, l'application affiche un message explicatif.
5. Si une limite de temps est applicable, le moteur vérifie le solde disponible.

Le launcher ne doit pas confondre l'absence d'une application dans son interface avec un blocage effectif du lancement dans Android.

Le blocage réel dépend des capacités du mode d'enrôlement et des autorisations disponibles.

## 5.6. Applications essentielles

Les fonctions essentielles de l'appareil ne doivent pas être bloquées par les règles ordinaires.

Les appels d'urgence doivent toujours rester possibles.

Le parent doit pouvoir définir des applications essentielles toujours autorisées, par exemple le téléphone ou l'horloge lorsque cela est pertinent.

---

# 6. Moteur de règles parentales

## 6.1. Rôle du moteur de règles

Le moteur de règles est le composant chargé de déterminer ce que l'enfant peut faire sur l'appareil.

Il doit être indépendant de l'interface graphique.

Il reçoit les politiques parentales et détermine les autorisations applicables au profil actif.

Il doit notamment prendre en compte :

- Le profil enfant actif.
- L'application concernée.
- Les horaires autorisés.
- Le temps restant.
- Les limites quotidiennes.
- Les règles de sécurité.
- Les exceptions accordées par le parent.
- L'état de synchronisation.

## 6.2. Priorités de sécurité

Les règles doivent toujours préserver :

1. Les appels d'urgence.
2. Les fonctions essentielles.
3. Les règles de sécurité applicables.
4. Les autorisations parentales.
5. Les limites ordinaires d'utilisation.

Les règles doivent être cohérentes, versionnées et enregistrées localement avant leur application.

## 6.3. Gestion des restrictions

Lorsqu'une restriction s'applique, l'enfant doit recevoir une explication adaptée à son âge.

Les messages doivent être positifs et compréhensibles.

Exemples :

- « Cette application n'est pas disponible pour le moment. »
- « Tu as terminé ton temps de jeu. »
- « Demande à tes parents s'ils peuvent t'autoriser à continuer. »

Pour les enfants de 3 à 5 ans, les messages importants doivent pouvoir être accompagnés d'une indication audio.

---

# 7. Gestion du temps d'écran

## 7.1. Fonctionnement

Le temps d'écran est géré par enfant.

Les règles sont configurables par le parent.

Le launcher doit afficher le temps restant de manière permanente sur l'accueil enfant.

## 7.2. Règles configurables

Le parent peut définir :

- Une limite quotidienne par jour de la semaine.
- Des plages horaires autorisées.
- Une heure de coucher.
- Du temps supplémentaire valable le jour même.

Les alertes avant la fin du temps sont prévues à 10 et 5 minutes, valeurs proposées à confirmer.

La limite quotidienne par application et les pauses obligatoires sont prévues en V1.5.

## 7.3. Règles de calcul

Le temps est compté lorsque :

- L'écran est allumé.
- L'appareil est déverrouillé.
- Un profil enfant est actif.

Le mode parent ne consomme pas le temps de l'enfant.

Le compteur doit :

- Être calculé localement.
- Éviter les doubles comptages.
- Être restauré après redémarrage.
- Utiliser une horloge monotone pour éviter les manipulations simples de l'heure.
- Respecter le fuseau horaire de la famille.
- Être partagé entre les appareils après synchronisation.

En cas de décalage horaire incohérent, le système signale le problème et applique la règle la plus restrictive jusqu'à confirmation.

En mode hors ligne, chaque appareil applique le dernier solde connu. Un dépassement peut donc survenir entre plusieurs appareils non synchronisés ; cette limite doit être expliquée au parent.

## 7.4. Fin du temps autorisé

À expiration du temps :

1. Le moteur de règles constate l'expiration.
2. Les restrictions prévues sont appliquées.
3. L'enfant reçoit un message explicatif.
4. Les applications essentielles restent accessibles.
5. L'enfant peut envoyer une demande au parent.

---

# 8. Mode parent local

## 8.1. Objectif

Le mode parent local permet au responsable d'intervenir directement sur l'appareil sans devoir passer systématiquement par le portail Web.

Il ne doit pas être confondu avec l'environnement enfant.

## 8.2. Protection

L'accès est protégé par un PIN parent de six chiffres, valeur proposée à confirmer.

Le PIN doit être différent du code de profil enfant.

Les règles de sécurité comprennent :

- Vérification hors ligne.
- Conservation d'une empreinte salée, jamais du PIN en clair.
- Délai croissant après plusieurs erreurs.
- Conservation du délai après redémarrage.
- Fermeture automatique après deux minutes d'inactivité, valeur proposée à confirmer.
- Fermeture lorsque l'écran s'éteint.

## 8.3. Actions autorisées

Le parent doit pouvoir :

- Changer de profil.
- Ajouter du temps.
- Autoriser une application.
- Traiter une demande.
- Mettre TILOO en pause.
- Accéder aux réglages parentaux.

Le PIN oublié peut être redéfini depuis le portail parent et appliqué lors de la synchronisation suivante.

Un code de secours à usage unique est prévu pour une récupération hors connexion.

## 8.4. Retour au launcher

Après fermeture du mode parent, l'application doit retourner à l'environnement enfant approprié, sans laisser l'enfant dans les écrans de configuration parentale.

---

# 9. Navigateur sécurisé intégré

## 9.1. Objectif

TILOO doit proposer un navigateur intégré à l'environnement enfant.

Il doit permettre une navigation encadrée sans donner un accès libre à Internet.

## 9.2. Technologie

Le navigateur repose sur Android WebView.

Il doit être intégré au launcher et respecter le profil enfant actif.

## 9.3. Fonctionnalités du MVP

- Barre d'adresse et de recherche.
- Navigation vers les sites autorisés.
- Favoris.
- Liste blanche active par défaut.
- Liste de sites adaptée à l'âge.
- Ajout de sites par le parent.
- Contrôle des redirections.
- Refus des protocoles externes et des liens vers d'autres applications.
- Aucun téléchargement.
- Aucune fenêtre surgissante.
- Gestion sécurisée des certificats.
- Page de blocage explicative.
- Demande d'autorisation au parent.
- Historique consultable par le parent, avec une conservation proposée de 30 jours.

Le blocage des autres navigateurs par le moteur de règles est prévu dans les limites du mode Android disponible.

## 9.4. Limites

Le filtrage concerne uniquement le navigateur intégré dans le périmètre initial.

Il ne constitue pas une garantie de filtrage de tout le trafic Internet de l'appareil.

Il ne faut jamais affaiblir les connexions HTTPS ou contourner les erreurs de certificat pour autoriser un site.

La liste noire et le filtrage par catégorie sont prévus en V1.5.

---

# 10. Espace éducatif et ludique

## 10.1. Objectif

L'espace éducatif doit faire partie intégrante de l'expérience TILOO.

Il doit offrir à l'enfant des activités et des contenus adaptés à son âge.

## 10.2. Catégories

Les contenus prévus comprennent :

- Lettres et langage.
- Chiffres et calcul.
- Langues.
- Logique et réflexion.
- Jeux éducatifs.
- Coloriages.
- Quiz.
- Vidéos éducatives.
- Ressources de lecture.

## 10.3. Fonctionnalités du MVP

- Catalogue par tranche d'âge.
- Classement par catégorie.
- Activités intégrées utilisables hors ligne.
- Vidéos hébergées ou sous licence.
- Absence de publicité.
- Absence de suggestions externes.
- Mise à jour du catalogue depuis le serveur.
- Téléchargement des mises à jour en Wi-Fi par défaut.

Chaque ressource publiée doit disposer d'une preuve de droits d'utilisation.

Le suivi détaillé de la progression est prévu en V1.5.

## 10.4. Quantité initiale de contenus

Le cahier des charges propose un minimum de cinq activités par catégorie et par tranche d'âge, ainsi que cinq vidéos éducatives par tranche.

Ces volumes sont des objectifs de travail à confirmer avant la production du catalogue.

---

# 11. Demandes de l'enfant

## 11.1. Objectif

L'enfant doit pouvoir demander une exception lorsqu'une restriction l'empêche d'effectuer une action.

## 11.2. Types de demandes

- Temps supplémentaire.
- Autorisation d'une application.
- Autorisation d'un site.
- Signalement d'une application nécessaire qui est bloquée.

## 11.3. Parcours

1. L'enfant sélectionne le type de demande.
2. Il confirme sa demande.
3. TILOO la transmet au serveur lorsqu'une connexion est disponible.
4. Le parent reçoit une notification ou retrouve la demande sur le portail.
5. Le parent accepte ou refuse.
6. L'appareil reçoit la décision lors de la prochaine communication possible.
7. Le launcher actualise les autorisations.

Les demandes doivent rester simples et ne pas obliger l'enfant à communiquer des informations personnelles inutiles.

---

# 12. Architecture technique

## 12.1. Principe général

TILOO repose sur une architecture hybride :

- Flutter pour l'interface et l'expérience utilisateur.
- Kotlin pour les fonctions nécessitant une intégration directe avec Android.
- Un backend central pour les règles, les comptes et les synchronisations.
- Une base locale pour assurer le fonctionnement hors ligne.

Flutter et Kotlin doivent communiquer par une interface native clairement définie, par exemple les Platform Channels.

## 12.2. Répartition Flutter / Kotlin

### Flutter / Dart

Flutter gère :

- Les écrans du launcher.
- L'interface enfant.
- Les animations.
- La navigation interne.
- Les tuiles d'applications.
- Les écrans de profils.
- L'affichage du temps restant.
- Le mode parent local.
- Le navigateur intégré et ses interfaces.
- L'espace éducatif.
- Les messages de restriction.
- Les demandes de l'enfant.

### Kotlin

Kotlin gère les fonctions Android natives :

- Déclaration et intégration du launcher Android.
- Découverte des applications lançables.
- Récupération des icônes et informations nécessaires.
- Lancement des applications.
- Intégration aux mécanismes Android de retour et d'accueil.
- Gestion des autorisations système.
- Mesure des statistiques d'utilisation accessibles.
- Services Android nécessaires au moteur de règles.
- Gestion des notifications.
- Gestion du cycle de vie et du redémarrage.
- Intégrations Device Owner et Lock Task Mode si une future version les autorise.

## 12.3. Technologies complémentaires

| Composant | Technologie |
|---|---|
| Application enfant | Flutter / Dart |
| Intégration Android | Kotlin |
| Base locale | SQLite / Room |
| Synchronisation différée | WorkManager |
| Notifications push | Firebase Cloud Messaging |
| Portail parent | Nuxt 4 / Vue 3 / TypeScript |
| Backend | NestJS / TypeScript |
| API | REST HTTPS |
| Base centrale | PostgreSQL |
| ORM | Prisma |
| Authentification Google | Firebase Authentication |
| Stockage de fichiers | Stockage compatible S3 si nécessaire |

Le backend sera organisé comme un monolithe modulaire au démarrage, plutôt que comme une architecture complexe de microservices.

## 12.4. Modules Android à isoler

Le code Android natif doit être organisé en responsabilités distinctes :

- `launcher`: intégration à l'écran d'accueil Android.
- `applications`: découverte et lancement des applications.
- `policy`: moteur de règles et autorisations.
- `usage`: mesure du temps et des usages accessibles.
- `device`: informations et état de l'appareil.
- `parent`: fonctions de sécurité parentale.
- `notifications`: notifications système.
- `background`: services et tâches nécessaires.
- `sync`: communication et synchronisation.

Ces noms sont indicatifs. L'organisation définitive devra respecter l'architecture du projet.

---

# 13. Contraintes Android et niveaux de protection

Cette partie est particulièrement importante : TILOO ne doit pas promettre une capacité de verrouillage que le système Android ne permet pas réellement.

## 13.1. Mode standard — MVP

Le mode standard est le mode de fonctionnement retenu pour la première version.

TILOO est installé normalement et défini comme launcher par défaut.

Le contrôle repose sur plusieurs mécanismes complémentaires.

| Mécanisme | Rôle |
|---|---|
| Rôle HOME | Faire de TILOO l'écran d'accueil |
| UsageStatsManager | Mesurer certains usages et identifier l'application au premier plan |
| Superposition d'écran | Présenter un écran de restriction lorsque cela est autorisé |
| Service de premier plan | Maintenir certains mécanismes actifs |
| Service d'accessibilité | Éventuellement détecter certaines ouvertures si les autres mécanismes sont insuffisants |

### Limites

- L'enfant peut potentiellement changer de launcher si les paramètres restent accessibles.
- Une application déjà ouverte ne sera pas automatiquement bloquée par le simple fait de ne pas l'afficher dans le launcher.
- Les autorisations spéciales doivent être accordées.
- Les comportements peuvent varier selon la version Android et le constructeur.
- Le mode sans échec, la désinstallation, le retrait d'autorisation ou la réinitialisation peuvent permettre un contournement.

Le service d'accessibilité ne doit être retenu que si les autres mécanismes sont insuffisants. TILOO ne doit pas se présenter comme un outil d'accessibilité.

Les autorisations doivent être expliquées clairement au parent. Les retraits d'autorisations doivent être détectés lorsque cela est possible et signalés.

## 13.2. Mode renforcé — Hors MVP

Le mode renforcé repose sur le statut Android `Device Owner`.

Il peut permettre d'utiliser `Lock Task Mode`, qui correspond au mode kiosque Android.

Ce mode offre des possibilités de restriction plus importantes.

Cependant :

- Il exige généralement un appareil réinitialisé pour l'enrôlement.
- Son activation dépend des procédures autorisées par Android.
- Les procédures DPC et QR code sont soumises aux conditions d'Android Enterprise et de Google.
- Une application familiale ne peut pas supposer qu'elle sera approuvée.
- L'utilisation d'ADB est réservée aux tests techniques.

**Décision de référence : le mode renforcé est exclu du MVP.**

Une étude de faisabilité doit être menée en parallèle. Son intégration nécessitera une décision formelle et un avenant au cahier des charges.

Aucune communication commerciale ne doit promettre cette protection avant validation.

## 13.3. Sécurité et fonctions essentielles

Quel que soit le mode utilisé :

- Les appels d'urgence doivent rester possibles.
- Les fonctions essentielles ne doivent pas être bloquées par les restrictions ordinaires.
- Les autorisations doivent être transparentes.
- L'application doit être identifiable.
- Aucune surveillance cachée ne doit être mise en œuvre.

---

# 14. Fonctionnement hors ligne et synchronisation

## 14.1. Principe

TILOO doit continuer à fonctionner sans connexion Internet.

La perte de connexion ne doit pas effacer les règles parentales déjà validées.

## 14.2. Données conservées localement

Selon les besoins :

- Identifiant de l'appareil.
- Identifiant du profil enfant.
- Dernière politique parentale validée.
- Applications autorisées et interdites.
- Horaires et limites.
- Compteurs d'utilisation nécessaires.
- Commandes en attente.
- Événements à transmettre.
- État de synchronisation.

Les données sensibles doivent être protégées.

## 14.3. Processus de synchronisation

Lorsqu'une connexion est disponible :

1. L'appareil signale son état.
2. Il transmet les événements locaux en attente.
3. Il récupère les nouvelles règles.
4. Il récupère les commandes encore valables.
5. Il applique les modifications.
6. Il confirme les actions réalisées.
7. Il actualise la date de dernière synchronisation.

## 14.4. Règles de cohérence

- Chaque politique possède une version.
- Chaque commande possède un identifiant unique.
- Une commande ne doit pas produire deux fois le même effet.
- Une commande expirée ne doit pas être exécutée.
- Une politique ancienne ne doit pas remplacer une politique plus récente.
- Les événements locaux doivent être conservés jusqu'à confirmation de réception.
- Une commande n'est considérée comme appliquée qu'après confirmation de l'appareil.

Le serveur reste la source de vérité des politiques parentales validées. Hors ligne, l'appareil applique la dernière version valide enregistrée localement.

---

# 15. Sécurité et confidentialité

## 15.1. Protection des données

TILOO doit appliquer le principe de minimisation des données.

Seules les informations nécessaires au fonctionnement du contrôle parental doivent être collectées.

Aucune donnée privée provenant du contenu des applications tierces ne doit être collectée.

## 15.2. Protection locale

- Stockage sécurisé des informations sensibles.
- Protection des clés et identifiants d'appareil.
- Empreinte salée du PIN parent.
- Validation des politiques avant application.
- Vérification de l'origine des commandes.
- Révocation des clés lorsqu'un appareil est retiré.

## 15.3. Protection des communications

Les échanges avec le serveur doivent utiliser HTTPS.

Le backend doit vérifier les droits de chaque requête et isoler les données des familles.

Une famille ne doit jamais pouvoir accéder aux données d'une autre famille.

## 15.4. Notifications et transparence

L'application doit rester identifiable.

Les notifications nécessaires au fonctionnement des services Android doivent être visibles.

TILOO ne doit pas fonctionner comme un logiciel espion.

## 15.5. Règles Google Play

Avant la publication et à chaque évolution importante, vérifier :

- Les règles Google Play Families.
- Les déclarations relatives aux applications de surveillance.
- Les permissions sensibles.
- La visibilité des applications installées.
- Les conditions d'utilisation des services en arrière-plan.
- Les règles de collecte et de conservation des données.

La localisation est exclue du MVP.

---

# 16. Géolocalisation

La géolocalisation est une fonctionnalité facultative prévue dans une évolution ultérieure.

Principes :

- Désactivée par défaut.
- Activation explicite par le parent.
- Autorisations Android nécessaires.
- Date et heure de la dernière position connue.
- Possibilité de désactivation.
- Conservation limitée.

Le portail ne doit jamais présenter une ancienne position comme une position actuelle.

Cette fonctionnalité est exclue du MVP.

---

# 17. Design et expérience utilisateur

## 17.1. Identité de TILOO

L'identité de TILOO doit évoquer :

- La douceur.
- La sécurité.
- La curiosité.
- L'intelligence.
- La découverte.
- L'apprentissage.
- La confiance.

La mascotte de référence est une loutre.

Elle doit participer à l'identité visuelle du produit sans surcharger l'interface.

## 17.2. Principes ergonomiques

L'interface doit être :

- Claire.
- Accessible.
- Colorée sans surcharge.
- Cohérente.
- Responsive.
- Adaptée aux petites mains.
- Compréhensible sans connaissances techniques.

Les boutons doivent être suffisamment grands.

Les icônes doivent être accompagnées de libellés.

Les textes doivent être courts.

Les messages doivent être compréhensibles selon l'âge.

## 17.3. Cohérence visuelle

Tous les écrans doivent appartenir au même univers graphique.

Le launcher, les écrans éducatifs, le navigateur et le mode parent doivent partager :

- Une identité visuelle commune.
- Des composants cohérents.
- Une navigation prévisible.
- Des règles de mise en page homogènes.

Le mode parent peut présenter une interface plus fonctionnelle et moins ludique, tout en conservant l'identité TILOO.

---

# 18. Architecture du projet Flutter

L'application doit être organisée selon une architecture Feature-First, avec une séparation entre présentation, logique métier et accès aux données.

Structure indicative :

```text
lib/
├── main.dart
├── app/
│   ├── app.dart
│   ├── router/
│   └── theme/
│
├── core/
│   ├── config/
│   ├── constants/
│   ├── errors/
│   ├── network/
│   ├── storage/
│   └── utils/
│
├── features/
│   ├── launcher/
│   │   ├── data/
│   │   ├── domain/
│   │   └── presentation/
│   │
│   ├── child_profiles/
│   ├── applications/
│   ├── parental_control/
│   ├── screen_time/
│   ├── parent_mode/
│   ├── safe_browser/
│   ├── educational/
│   ├── requests/
│   ├── notifications/
│   └── synchronization/
│
├── shared/
│   └── widgets/
│
└── platform/
    └── android/
```

Le répertoire `android/` du projet reste responsable de l'intégration native Kotlin.

Les modules doivent être développés progressivement. Il ne faut pas créer de nombreux fichiers vides sans besoin fonctionnel.

## 18.1. Gestion des dépendances

Les dépendances doivent être ajoutées uniquement lorsqu'elles répondent à un besoin identifié.

Les choix doivent privilégier :

- La stabilité.
- La compatibilité Android.
- La maintenance.
- La sécurité.
- La simplicité.
- La séparation des responsabilités.

L'architecture doit respecter les principes SOLID, KISS et une gestion cohérente des transactions et données.

---

# 19. Découpage du développement

Le développement ne doit pas commencer par l'accumulation d'écrans graphiques.

Il doit d'abord valider les capacités réelles du launcher Android.

## Phase 0 — Validation technique obligatoire

Cette phase est prioritaire.

### Travaux

1. Créer le socle Flutter.
2. Ajouter le module Kotlin.
3. Déclarer TILOO comme activité d'accueil Android.
4. Vérifier que TILOO peut être sélectionné comme launcher par défaut.
5. Récupérer les applications lançables.
6. Afficher les applications dans une interface Flutter.
7. Lancer une application depuis TILOO.
8. Vérifier le comportement du bouton Accueil.
9. Vérifier le retour vers TILOO après fermeture d'une application lorsque Android le permet.
10. Tester le comportement après redémarrage.
11. Étudier les autorisations nécessaires.
12. Tester les mécanismes de mesure d'utilisation.
13. Évaluer les mécanismes de restriction du mode standard.
14. Tester sur au moins un appareil Android physique.
15. Identifier les versions Android et appareils compatibles.

### Critère de sortie

Le launcher doit être fonctionnel sur un appareil physique :

- TILOO est sélectionnable comme écran d'accueil.
- Les applications lançables sont détectées.
- Les applications peuvent être affichées.
- Une application peut être lancée depuis TILOO.
- Le retour à l'environnement TILOO est démontré dans les conditions où Android le permet.

Les limites techniques doivent être documentées avant de commencer les fonctions de verrouillage.

## Phase 1 — Socle du launcher

### Objectifs

- Écran d'accueil enfant.
- Affichage des applications.
- Lancement des applications.
- Sélecteur de profils.
- Identité visuelle TILOO.
- Navigation interne.
- Restauration après redémarrage.

### Critère de validation

L'enfant peut utiliser TILOO comme environnement d'accueil et ouvrir les applications disponibles.

## Phase 2 — Contrôle parental local

### Objectifs

- Mode parent protégé par PIN.
- Gestion du profil actif.
- Moteur de règles.
- Gestion des applications autorisées.
- Gestion des applications bloquées.
- Messages de restriction.
- Gestion du temps d'écran.
- Protection des applications essentielles.

### Critère de validation

Les règles locales sont appliquées conformément aux capacités réelles du mode Android standard.

## Phase 3 — Backend et portail parent

### Objectifs

- Authentification parentale.
- Création de la famille.
- Gestion des profils enfants.
- Association des appareils.
- Gestion des applications autorisées.
- Configuration des horaires.
- Configuration des limites de temps.
- Envoi des politiques.
- Consultation des états des appareils.
- Statistiques essentielles.

### Critère de validation

Le parent peut administrer les règles depuis le portail et les transmettre à l'appareil.

## Phase 4 — Synchronisation et fonctionnement hors ligne

### Objectifs

- Stockage local.
- Versionnement des politiques.
- Synchronisation différée.
- Gestion des commandes.
- Gestion des erreurs.
- Confirmation d'application.
- Reprise après reconnexion.

### Critère de validation

L'appareil continue à appliquer ses dernières règles valides sans connexion Internet.

## Phase 5 — Fonctions complémentaires du MVP

### Objectifs

- Navigateur sécurisé.
- Espace éducatif.
- Demandes de l'enfant.
- Notifications.
- Historique et statistiques essentiels.

Ces modules doivent être intégrés au launcher, et non développés comme des applications indépendantes sans cohérence d'expérience.

## Phase 6 — V1.5

- Second responsable.
- Limites quotidiennes par application.
- Catégories d'applications.
- Pauses obligatoires.
- Temps éducatif décompté séparément.
- Liste noire et filtrage Web par catégorie.
- Statistiques détaillées.
- Géolocalisation facultative.
- Catalogue éducatif enrichi.
- Téléchargement de contenus pour usage hors ligne.

## Phase 7 — V2

- Parcours éducatifs avancés.
- Jeux et quiz évolués.
- Progression détaillée.
- Bibliothèque multimédia enrichie.
- Personnalisation avancée de l'expérience enfant.
- Nouveaux outils de gestion familiale.

---

# 20. Tests et critères de qualité

Chaque fonctionnalité doit être accompagnée de tests.

## 20.1. Tests du launcher

- TILOO est proposé comme launcher.
- TILOO peut être sélectionné comme launcher par défaut.
- L'accueil s'affiche correctement.
- Les applications lançables sont correctement détectées.
- Les applications autorisées sont affichées.
- Les applications interdites sont masquées.
- Le lancement d'une application autorisée fonctionne.
- Le retour à TILOO fonctionne dans les conditions prévues.
- Le comportement après redémarrage est correct.

## 20.2. Tests des profils

- Plusieurs profils peuvent être créés.
- Le sélecteur de profils fonctionne.
- Un seul profil est actif à la fois.
- Les règles du profil sélectionné sont appliquées.
- Le temps d'un enfant n'est pas attribué à un autre.

## 20.3. Tests des restrictions

- Une application bloquée n'est pas proposée.
- Une restriction temporelle est correctement calculée.
- Une application essentielle reste accessible.
- Une autorisation parentale met à jour l'environnement.
- Les limites du mode standard sont identifiées et documentées.

## 20.4. Tests hors ligne

- L'accueil fonctionne sans Internet.
- Les applications autorisées restent accessibles.
- Les règles locales restent actives.
- Le temps est correctement calculé.
- Les événements sont conservés.
- La synchronisation reprend après reconnexion.

## 20.5. Tests de sécurité

- Un enfant ne peut pas accéder au mode parent sans PIN.
- Les tentatives erronées sont limitées.
- Les données familiales sont isolées.
- Les commandes invalides sont rejetées.
- Les commandes expirées ne sont pas appliquées.
- Les autorisations retirées sont signalées lorsque cela est possible.
- Les fonctions d'urgence restent accessibles.

---

# 21. Règles de développement non négociables

Les règles suivantes doivent être respectées durant toute la réalisation de TILOO.

1. Le launcher constitue le cœur de l'application.
2. Aucune fonctionnalité ne doit être développée sans correspondance avec le cahier des charges ou une évolution formellement validée.
3. Les capacités Android doivent être vérifiées avant d'être promises.
4. Flutter doit gérer l'interface et Kotlin les fonctions natives nécessaires.
5. Le moteur de règles doit être séparé de l'interface graphique.
6. Les politiques parentales doivent être versionnées.
7. Les dernières règles valides doivent rester applicables hors ligne.
8. Une commande distante n'est pas considérée comme exécutée sans confirmation de l'appareil.
9. Les applications essentielles et les appels d'urgence doivent rester accessibles.
10. Les données privées de l'enfant doivent être minimisées.
11. Les permissions doivent être justifiées et expliquées.
12. Les écrans doivent être adaptés aux trois tranches d'âge.
13. Les fonctionnalités doivent être testées sur de vrais appareils Android.
14. Les erreurs et les problèmes de synchronisation doivent être visibles et récupérables.
15. Les opérations sensibles doivent être traçables.
16. Toute modification importante du périmètre doit être documentée.
17. Le mode renforcé ne doit pas être présenté comme une capacité acquise du MVP.

---

# 22. Livrables attendus

Le développement doit produire progressivement :

- Une application Android Flutter/Kotlin.
- Un launcher Android fonctionnel.
- Un moteur de règles parental.
- Un système de gestion des profils.
- Un système de gestion des applications.
- Un système de gestion du temps.
- Un mode parent local.
- Un navigateur sécurisé.
- Un espace éducatif.
- Un mécanisme de demandes enfant-parent.
- Un système de synchronisation.
- Une API NestJS.
- Une base PostgreSQL.
- Un portail parent Nuxt.
- Une interface d'administration.
- Une documentation technique.
- Une documentation d'installation et d'enrôlement.
- Des tests unitaires et d'intégration.
- Une matrice de compatibilité Android.

---

# 23. Décision directrice finale

TILOO ne doit pas être conçu comme une application de contrôle parental à laquelle on ajoute un écran d'accueil.

Il doit être conçu comme un **launcher Android pour enfants, autour duquel s'organise tout l'environnement sécurisé TILOO**.

L'enfant doit pouvoir utiliser son appareil dans un environnement cohérent, simple, rassurant et adapté à son âge.

Le parent doit pouvoir définir les règles qui gouvernent cet environnement, localement ou à distance.

Le système doit rester transparent, fiable et utilisable hors ligne, tout en respectant les limites techniques et réglementaires d'Android.

**Priorité absolue du développement : réussir le launcher Android, son intégration native, la découverte et le lancement des applications, puis construire progressivement les mécanismes de contrôle parental autour de ce socle.**

Aucune interface, aucun module secondaire et aucune fonctionnalité avancée ne doit détourner le projet de cette priorité.