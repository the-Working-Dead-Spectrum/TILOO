import { defineNuxtPlugin } from '#app';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import type { FirebaseApp } from 'firebase/app';
import { setTokenProvider } from '~/utils/api';

let firebaseAppInstance: FirebaseApp | null = null;
let firebaseAuthInstance: ReturnType<typeof getAuth> | null = null;

export const getFirebaseApp = (): FirebaseApp => {
  if (!firebaseAppInstance) {
    const config = {
      apiKey: useRuntimeConfig().public.firebaseApiKey,
      authDomain: useRuntimeConfig().public.firebaseAuthDomain,
      projectId: useRuntimeConfig().public.firebaseProjectId,
      storageBucket: useRuntimeConfig().public.firebaseStorageBucket,
      messagingSenderId: useRuntimeConfig().public.firebaseMessagingSenderId,
      appId: useRuntimeConfig().public.firebaseAppId,
    };
    if (getApps().length === 0) {
      firebaseAppInstance = initializeApp(config);
    } else {
      firebaseAppInstance = getApps()[0];
    }
    firebaseAuthInstance = getAuth(firebaseAppInstance);
  }
  return firebaseAppInstance;
};

export const getFirebaseAuth = () => {
  if (!firebaseAuthInstance) {
    getFirebaseApp();
  }
  return firebaseAuthInstance!;
};

export default defineNuxtPlugin(() => {
  getFirebaseApp();
  setTokenProvider(async () => getFirebaseAuth().currentUser?.getIdToken());
  return {
    provide: {
      firebaseApp: getFirebaseApp(),
      firebaseAuth: getFirebaseAuth(),
    },
  };
});
