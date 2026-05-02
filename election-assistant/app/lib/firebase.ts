import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const firebaseConfig = {
    apiKey: "AIzaSyCgVtQnE133h3iEU4f26EYhi7I1uJh7qaI",
    authDomain: "election-assistant-74eeb.firebaseapp.com",
    projectId: "election-assistant-74eeb",
};

import { getMessaging, Messaging } from "firebase/messaging";

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize App Check — only when env key is present
if (typeof window !== "undefined") {
  if (process.env.NODE_ENV === 'development') {
    // Enable debug token for local development only
    (window as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }

  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY;

  if (!recaptchaKey) {
    // In production, missing key is a critical misconfiguration
    if (process.env.NODE_ENV === 'production') {
      console.error(
        '[Firebase App Check] NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY is not set. '
        + 'App Check will NOT be initialized. Set this env var before deploying.'
      );
    } else {
      console.warn('[Firebase App Check] reCAPTCHA key missing — App Check skipped in dev mode.');
    }
  } else {
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaKey),
        isTokenAutoRefreshEnabled: true
      });
    } catch (e) {
      console.warn("App Check initialization failed", e);
    }
  }
}

export const auth = getAuth(app);
export const db = getFirestore(app);

let messaging: Messaging | undefined;
if (typeof window !== "undefined") {
  try {
    messaging = getMessaging(app);
  } catch (e) {
    console.warn("FCM not supported in this browser");
  }
}
export { messaging };