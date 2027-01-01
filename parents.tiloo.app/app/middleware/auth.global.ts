const PUBLIC_ROUTES = ['/', '/connexion', '/login', '/inscription', '/mot-de-passe-oublie', '/verification-email'];

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();
  await authStore.restore();

  if (!authStore.isAuthenticated) {
    return PUBLIC_ROUTES.includes(to.path) ? undefined : navigateTo('/');
  }
  if (authStore.isPending) {
    return to.path === '/verification-email' ? undefined : navigateTo('/verification-email');
  }
  // Administration routes do not exist for parents.
  if (to.path.startsWith('/dashbord') || (authStore.isActive && PUBLIC_ROUTES.includes(to.path))) {
    return navigateTo('/tableau-de-bord');
  }
});
