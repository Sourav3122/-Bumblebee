// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence, Firestore } from 'firebase/firestore';
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "bumblebee-t641f",
  "appId": "1:642671282649:web:bec5b3a2b723e15cc571c8",
  "storageBucket": "bumblebee-t641f.appspot.com",
  "apiKey": "AIzaSyDnDHsfW_2-7tIDPnDMDjyfS1BKWBRocls",
  "authDomain": "bumblebee-t641f.firebaseapp.com",
  "messagingSenderId": "642671282649"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);

let persistenceEnabled = false;

export async function enablePersistence(db: Firestore): Promise<void> {
  if (persistenceEnabled) {
    return;
  }
  try {
    await enableIndexedDbPersistence(db);
    persistenceEnabled = true;
    console.log("Firestore persistence enabled.");
  } catch (err: any) {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence failed: Multiple tabs open. This is a normal behavior.');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore persistence failed: Browser does not support it.');
    } else {
        console.error("Firestore persistence error:", err);
    }
  }
}

export { db, storage };