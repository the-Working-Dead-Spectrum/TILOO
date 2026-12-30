/**
 * Middleware global d'authentification pour l'application parent TILOO.
 *
 * Règles :
 * - Un parent non authentifié est redirigé vers la page de connexion (/).
 * - Un parent dont le compte n'est pas encore activé (status pending) est
 *   redirigé vers /verification-otp pour valider son adresse e-mail par OTP.
 * - Un parent ne doit jamais accéder aux routes d'administration (/dashbord/*).
 * - Les routes publiques (connexion, inscription, mot-de-passe-oublie,
 *   verification-otp) sont accessibles sans authentification.
 */

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();

  // Routes publiques accessibles sans authentification
  const authPublicRoutes = [
    '/connexion',
    '/inscription',
    '/mot-de-passe-oublie',
    '/verification-otp',
  ];

  // Restaurer la session Firebase si l'utilisateur n'est pas encore authentifié
  if (!authStore.isAuthenticated) {
    try {
      await authStore.restore();
    } catch {
      // Échec de la restauration : l'utilisateur reste non authentifié
    }
  }

  // RÈGLE 1 : Un parent ne doit jamais accéder au tableau de bord d'administration
  if (authStore.isAuthenticated && to.path.startsWith('/dashbord')) {
    return navigateTo('/');
  }

  // RÈGLE 2 : Un parent non activé (pending) doit être redirigé vers la vérification OTP
  if (
    authStore.isAuthenticated &&
    authStore.guardian &&
    !authStore.guardian.isActive &&
    to.path !== '/verification-otp'
  ) {
    return navigateTo('/verification-otp');
  }

  // Si authentifié et actif, rediriger depuis les routes publiques vers le tableau de bord
  if (
    authStore.isAuthenticated &&
    authStore.guardian?.isActive &&
    authPublicRoutes.includes(to.path)
  ) {
    return navigateTo('/tableau-de-bord');
  }

  // Si non authentifié, rediriger vers la connexion (sauf routes publiques)
  if (!authStore.isAuthenticated && to.path !== '/' && !authPublicRoutes.includes(to.path)) {
    return navigateTo('/');
  }
});
