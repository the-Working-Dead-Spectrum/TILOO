/**
 * Middleware global d'authentification pour le dashboard admin.
 * Seuls les utilisateurs avec un rôle administrateur peuvent accéder aux routes /dashbord.
 * Les parents sont redirigés vers l'application parent (parents.tiloo.app).
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();

  // Routes publiques
  const authPublicRoutes = ['/connexion', '/acces-refuse'];

  // Si l'utilisateur est authentifié et essaie d'accéder à la connexion,
  // le rediriger vers le tableau de bord décision.
  if (authStore.isAuthenticated && authPublicRoutes.includes(to.path)) {
    return navigateTo('/dashbord/decision');
  }

  // Si l'utilisateur n'est pas authentifié, rediriger vers la connexion.
  if (!authStore.isAuthenticated && !authPublicRoutes.includes(to.path)) {
    return navigateTo('/connexion');
  }

  // NOUVEAU : seuls les staff (rôle admin) accèdent au dashboard
  if (authStore.isAuthenticated && to.path.startsWith('/dashbord')) {
    const role = authStore.guardianRole;
    const staffRoles = [
      'super_administrator',
      'editeur',
      'validateur',
      'support',
      'responsable_donnees',
      'exploitation',
    ];
    if (!role || !staffRoles.includes(role)) {
      return navigateTo('/acces-refuse');
    }
  }
});
