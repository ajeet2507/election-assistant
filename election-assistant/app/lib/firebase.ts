import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCgVtQnE133h3iEU4f26EYhi7I1uJh7qaI",
    authDomain: "election-assistant-74eeb.firebaseapp.com",
    projectId: "election-assistant-74eeb",
};

import { getMessaging, Messaging } from "firebase/messaging";

const app = initializeApp(firebaseConfig);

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