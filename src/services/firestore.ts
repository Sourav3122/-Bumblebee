import { db, storage } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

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

async function uploadAudio(audioBlob: Blob, filePath: string): Promise<string> {
    const storageRef = ref(storage, filePath);
    const snapshot = await uploadBytes(storageRef, audioBlob);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
}

export async function saveRecording(
  language: string,
  phrase: string,
  audioBlob: Blob
): Promise<string> {
  const filePath = `recordings/${language}/${USER_ID}/${phrase.replace(/\s+/g, '_')}_${Date.now()}.webm`;
  const audioUrl = await uploadAudio(audioBlob, filePath);
  
  const docRef = doc(db, RECORDINGS_COLLECTION, USER_ID);
  // Using set with merge to update or create the document
  await setDoc(
    docRef,
    {
      [language]: {
        [phrase]: audioUrl,
      },
    },
    { merge: true }
  );
  return audioUrl;
}

export async function saveFreeRecording(
  language: string,
  audioBlob: Blob
): Promise<string> {
    const recordingId = `free_recording_${Date.now()}`;
    const filePath = `recordings/${language}/${USER_ID}/${recordingId}.webm`;
    const audioUrl = await uploadAudio(audioBlob, filePath);

    const docRef = doc(db, RECORDINGS_COLLECTION, USER_ID);
    await setDoc(docRef, {
        [language]: {
            [recordingId]: audioUrl,
        }
    }, { merge: true });
    return audioUrl;
}

    