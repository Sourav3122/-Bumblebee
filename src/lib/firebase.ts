// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "bumblebee-t641f",
  appId: "1:642671282649:web:bec5b3a2b723e15cc571c8",
  storageBucket: "bumblebee-t641f.firebasestorage.app",
  apiKey: "AIzaSyDnDHsfW_2-7tIDPnDMDjyfS1BKWBRocls",
  authDomain: "bumblebee-t641f.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "642671282649",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);

let persistenceEnabled = false;

export async function enableFirestorePersistence() {
  if (persistenceEnabled) return;
  try {
    await enableIndexedDbPersistence(db);
    persistenceEnabled = true;
  } catch (err: any) {
    if (err.code == "failed-precondition") {
      // Multiple tabs open, persistence can only be enabled
      // in one tab at a time.
      console.warn(
        "Firestore persistence failed: Multiple tabs open. This is expected."
      );
    } else if (err.code == "unimplemented") {
      // The current browser does not support all of the
      // features required to enable persistence
      console.warn(
        "Firestore persistence failed: Browser does not support persistence."
      );
    }
  }
}

export { app, db, storage };