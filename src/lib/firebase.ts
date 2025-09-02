// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// IMPORTANT: Replace this with your own Firebase project configuration!
// To get this, go to the Firebase Console, create a project, add a web app,
// and you will be provided with this configuration object.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY", // <--- REPLACE
  authDomain: "YOUR_AUTH_DOMAIN", // <--- REPLACE
  projectId: "YOUR_PROJECT_ID", // <--- REPLACE
  storageBucket: "YOUR_STORAGE_BUCKET", // <--- REPLACE
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID", // <--- REPLACE
  appId: "YOUR_APP_ID" // <--- REPLACE
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);

// Enable offline persistence
try {
    enableIndexedDbPersistence(db);
} catch (err: any) {
    if (err.code === 'failed-precondition') {
        console.warn('Firestore persistence failed: Multiple tabs open');
    } else if (err.code === 'unimplemented') {
        console.warn('Firestore persistence failed: Browser does not support it');
    }
}


export { db, storage };
