/**
 * Middleware global d'authentification pour le dashboard admin.
 * Seuls les utilisateurs avec un rôle administrateur peuvent accéder aux routes /dashbord.
 * Les parents sont redirigés vers l'application parent (parents.tiloo.app).
 */
import { getMfaProof } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return;

  const authStore = useAuthStore();

  // Routes publiques
  const authPublicRoutes = ['/connexion', '/acces-refuse'];
  const mfaRoute = '/mfa-verification';

  if (!authStore.isAuthenticated) {
    try {
      await authStore.restore();
    } catch (error) {
      authStore.error = error instanceof Error ? error.message : 'Échec de la restauration de session.';
    }
  }

  // Si l'utilisateur est authentifié et essaie d'accéder à la connexion,
  // le rediriger vers le tableau de bord décision.
  if (authStore.isAuthenticated && to.path === '/connexion') {
    return navigateTo('/dashbord/decision');
  }

  // Si l'utilisateur n'est pas authentifié, rediriger vers la connexion.
  if (!authStore.isAuthenticated && !authPublicRoutes.includes(to.path)) {
    return navigateTo('/connexion');
  }

  // NOUVEAU : seuls les staff (rôle admin) accèdent au dashboard
  if (authStore.isAuthenticated && to.path.startsWith('/dashbord')) {
    const staffRoles = [
      'super_administrator',
      'editeur',
      'validateur',
      'support',
      'responsable_donnees',
      'exploitation',
    ];
    if (!authStore.guardianRoles.some((role) => staffRoles.includes(role))) {
      return navigateTo('/acces-refuse');
    }
    if (authStore.guardian?.mfaEnabled && !getMfaProof()) {
      return navigateTo({
        path: mfaRoute,
        query: { redirect: to.fullPath },
      });
    }
  }

  if (authStore.isAuthenticated && to.path === mfaRoute) {
    const staffRoles = [
      'super_administrator',
      'editeur',
      'validateur',
      'support',
      'responsable_donnees',
      'exploitation',
    ];
    if (!authStore.guardianRoles.some((role) => staffRoles.includes(role))) {
      return navigateTo('/acces-refuse');
    }
    if (!authStore.guardian?.mfaEnabled) {
      return navigateTo('/dashbord/decision');
    }
    if (getMfaProof()) {
      return navigateTo('/dashbord/decision');
    }
  }
});
