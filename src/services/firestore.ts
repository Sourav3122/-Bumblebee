
'use server';

import { db, storage, enablePersistence } from '@/lib/firebase';
import { collection, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

export type Language = 'en' | 'hi' | 'es' | 'fr' | 'ht';

export interface Phrase {
  id: string;
  text: string;
  language: Language;
  recorded: boolean;
}

export interface TrainingData {
  phrases: Phrase[];
}

const defaultPhrases: Omit<Phrase, 'id' | 'recorded'>[] = [
  // English
  { text: "Hello, how are you?", language: "en" },
  { text: "I have a headache.", language: "en" },
  { text: "Where is the nearest hospital?", language: "en" },
  { text: "I need a doctor.", language: "en" },
  { text: "Thank you.", language: "en" },
  
  // Hindi
  { text: "नमस्ते, आप कैसे हैं?", language: "hi" },
  { text: "मेरे सिर में दर्द है।", language: "hi" },
  { text: "सबसे नज़दीकी अस्पताल कहाँ है?", language: "hi" },
  { text: "मुझे डॉक्टर की ज़रूरत है।", language: "hi" },
  { text: "धन्यवाद।", language: "hi" },
  
  // Spanish
  { text: "¿Hola, cómo estás?", language: "es" },
  { text: "Me duele la cabeza.", language: "es" },
  { text: "¿Dónde está el hospital más cercano?", language: "es" },
  { text: "Necesito un médico.", language: "es" },
  { text: "Gracias.", language: "es" },

  // French
  { text: "Bonjour, comment ça va?", language: "fr" },
  { text: "J'ai mal à la tête.", language: "fr" },
  { text: "Où se trouve l'hôpital le plus proche?", language: "fr" },
  { text: "J'ai besoin d'un médecin.", language: "fr" },
  { text: "Merci.", language: "fr" },

  // Haitian Creole
  { text: "Bonjou, kòman ou ye?", language: "ht" },
  { text: "Mwen gen yon tèt fè mal.", language: "ht" },
  { text: "Kote lopital ki pi pre a?", language: "ht" },
  { text: "Mwen bezwen yon doktè.", language: "ht" },
  { text: "Mèsi.", language: "ht" },
];

// This function will run on the server to get or initialize training data
export async function getTrainingData(): Promise<TrainingData> {
  await enablePersistence(db);
  const trainingDocRef = doc(db, 'training', 'phrases');
  const docSnap = await getDoc(trainingDocRef);

  if (docSnap.exists()) {
    return docSnap.data() as TrainingData;
  } else {
    // Document doesn't exist, so we initialize it
    console.log("Initializing training data in Firestore...");
    const initialPhrases: Phrase[] = defaultPhrases.map(p => ({
        ...p,
        id: `${p.language}-${uuidv4()}`, // Give each a unique ID
        recorded: false,
    }));
    
    const initialData: TrainingData = { phrases: initialPhrases };
    await setDoc(trainingDocRef, initialData);
    return initialData;
  }
}

export async function saveRecording(audioBlob: Blob, language: Language, phraseText: string, phraseId: string): Promise<void> {
    await enablePersistence(db);
    if (!audioBlob) {
      throw new Error("Audio blob is missing.");
    }
  
    const recordingId = uuidv4();
    const storageRef = ref(storage, `recordings/${language}/${recordingId}.webm`);
  
    // Upload the audio file
    const snapshot = await uploadBytes(storageRef, audioBlob);
    const downloadURL = await getDownloadURL(snapshot.ref);
  
    // Save metadata to Firestore
    const recordingDocRef = doc(db, 'recordings', recordingId);
    await setDoc(recordingDocRef, {
      id: recordingId,
      language,
      phraseText,
      phraseId,
      downloadURL,
      createdAt: new Date(),
    });
  
    // If it's a phrase from the list (not freeform), update its 'recorded' status
    if (phraseId !== 'free') {
      const trainingDocRef = doc(db, 'training', 'phrases');
      const docSnap = await getDoc(trainingDocRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as TrainingData;
        const updatedPhrases = data.phrases.map(p => 
          p.id === phraseId ? { ...p, recorded: true } : p
        );
        await setDoc(trainingDocRef, { phrases: updatedPhrases });
      }
    }
  }