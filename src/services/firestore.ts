import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";

export type Recordings = Record<string, Record<string, boolean | string>>;

const RECORDINGS_COLLECTION = "recordings";
const USER_ID = "admin_user"; // For simplicity, using a single user ID

export async function getRecordings(): Promise<Recordings> {
  const docRef = doc(db, RECORDINGS_COLLECTION, USER_ID);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data() as Recordings;
  } else {
    // No recordings found, return empty object
    return {};
  }
}

export async function saveRecording(
  language: string,
  phrase: string,
  audioUrl: string
): Promise<void> {
  const docRef = doc(db, RECORDINGS_COLLECTION, USER_ID);
  // Using set with merge to update or create the document
  await setDoc(
    docRef,
    {
      [language]: {
        // In a real app, you would save the URL from Firebase Storage
        [phrase]: audioUrl,
      },
    },
    { merge: true }
  );
}

export async function saveFreeRecording(
  language: string,
  recordingId: string,
  audioUrl: string
): Promise<void> {
    const docRef = doc(db, RECORDINGS_COLLECTION, USER_ID);
    const phrase = `free_recording_${recordingId}`;
    await setDoc(docRef, {
        [language]: {
            [phrase]: audioUrl,
        }
    }, { merge: true });
}
