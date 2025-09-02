import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: 'bumblebee-t641f',
  appId: '1:642671282649:web:bec5b3a2b723e15cc571c8',
  storageBucket: 'bumblebee-t641f.firebasestorage.app',
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: 'bumblebee-t641f.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '642671282649',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, db, storage };
