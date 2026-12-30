Tâche : T-014 Guardian ownership checks (familyId + firebaseUid)
État : statut passé à qa, code implémenté par fullstack-devops, revue tech-lead-po = GO SOUS CONDITIONS
Fichiers / zones concernés :
- api.tiloo.app/database/schema.prisma (Guardian.firebaseUid, Guardian.isActive)
- api.tiloo.app/prisma/migrations/add_firebaseuid_to_guardian/migration.sql
- api.tiloo.app/src/modules/identity/infrastructure/firebase-auth.guard.ts (lookup firebaseUid only, isActive check, attach familyId)
- api.tiloo.app/src/modules/identity/infrastructure/prisma-user.repository.ts (findByFirebaseUid, linkFirebaseUid, update status->isActive)
- api.tiloo.app/src/modules/administration/application/team.service.ts (deactivate/reactivate update Guardian.isActive)
- Tous les modules parent : children, devices, policies, commands, activities, notifications, audit, synchronization (controllers, services, repositories avec familyId)
Décisions déjà prises (ADR) : aucune ADR créée pour cette tâche
Pièges connus :
- `prisma generate` et `prisma migrate dev` non exécutés (permission utilisateur requise) — QA ne peut pas tester contre une vraie DB avant
- Aucun test unitaire pour FirebaseAuthGuard (composant de sécurité central)
- Casts `as any` sur objets where/data Prisma (dette temporaire)
Attendu en sortie :
- Vérifier que tous les critères d'acceptation du backlog sont satisfaits
- Tester l'IDOR : requête sur une ressource d'une autre famille doit retourner 403
- Tester qu'un guardian désactivé (isActive=false) ne peut pas s'authentifier
- Tester que FirebaseAuthGuard attache bien familyId à req.user
- Tester que la désactivation met à jour Guardian.isActive (pas seulement admin)
Permissions à demander à l'utilisateur : exécuter `prisma generate` et `prisma migrate dev` dans api.tiloo.app/