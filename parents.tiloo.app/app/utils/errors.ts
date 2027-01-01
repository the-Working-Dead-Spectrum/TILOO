const FIREBASE_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
  'auth/user-not-found': 'E-mail ou mot de passe incorrect.',
  'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
  'auth/invalid-email': 'Adresse e-mail invalide.',
  'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse. Connectez-vous.',
  'auth/weak-password': 'Mot de passe trop faible.',
  'auth/too-many-requests': 'Trop de tentatives. Patientez quelques minutes puis réessayez.',
  'auth/network-request-failed': 'Problème de réseau. Vérifiez votre connexion.',
  'auth/popup-closed-by-user': 'La fenêtre Google a été fermée avant la fin.',
  'auth/popup-blocked': 'Votre navigateur a bloqué la fenêtre Google.',
  'auth/user-disabled': 'Ce compte a été désactivé.',
};

export function errorMessage(err: unknown, fallback = 'Une erreur est survenue.'): string {
  const code = (err as { code?: string } | null)?.code;
  if (code?.startsWith('auth/')) return FIREBASE_MESSAGES[code] ?? fallback;
  return err instanceof Error && err.message ? err.message : fallback;
}
