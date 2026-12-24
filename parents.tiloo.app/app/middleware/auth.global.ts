/**
 * Middleware global d'authentification
 * Redirige les utilisateurs non authentifiés vers la page de connexion (racine /)
 * sauf pour les routes publiques (inscription, mot-de-passe-oublie)
 */

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();

  // Routes qui n'exigent pas d'authentification (hors racine /)
  const authPublicRoutes = [
    '/connexion',
    '/inscription',
    '/mot-de-passe-oublie',
  ];

  // Si l'utilisateur est authentifié et essaie d'accéder à une page publique
  // (connexion, inscription, mot-de-passe-oublie), le rediriger vers le tableau de bord.
  // Sur '/', on laisse afficher la connexion même si authentifié (c'est la page de connexion).
  if (authStore.isAuthenticated && authPublicRoutes.includes(to.path)) {
    return navigateTo('/tableau-de-bord');
  }

  // Si l'utilisateur n'est pas authentifié, rediriger vers la page de connexion (/).
  // Sauf si l'utilisateur est déjà sur une page d'authentification publique.
  if (!authStore.isAuthenticated && to.path !== '/' && !authPublicRoutes.includes(to.path)) {
    return navigateTo('/');
  }
});
