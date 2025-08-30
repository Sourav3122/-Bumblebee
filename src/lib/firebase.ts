// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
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

export { app, db, storage };
