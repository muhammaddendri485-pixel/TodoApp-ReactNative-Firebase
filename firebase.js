import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "./firebaseConfig";

const isConfigured =
  firebaseConfig.apiKey !== "ISI_API_KEY" &&
  firebaseConfig.projectId !== "ISI_PROJECT_ID" &&
  firebaseConfig.appId !== "ISI_APP_ID";

let db = null;
if (isConfigured) {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export { db, isConfigured };
