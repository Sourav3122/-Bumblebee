
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, app } from '@/lib/firebase';

const USER_ID = 'admin_user'; // Using a fixed user ID for this singleton admin dashboard
const storage = getStorage(app);

export interface TrainingData {
  phrases: {
    [key: string]: string[];
  };
  recordings: {
    [key: string]: string; // Changed to store the URL of the recording
  }
}

const initialTrainingData: Omit<TrainingData, 'recordings'> = {
  phrases: {
    en: [
      'Check for fever and cough.',
      'Schedule a follow-up appointment.',
      'Take this medication twice a day.',
      'How are you feeling today?',
      'Show me the test results.',
      'We need to run some blood tests.',
      'Avoid strenuous activity for a week.',
      'Drink plenty of fluids and get rest.',
      'What are your current symptoms?',
      'This is a standard procedure.',
    ],
    hi: [
      'बुखार और खांसी की जाँच करें।',
      'एक फॉलो-अप अपॉइंटमेंट शेड्यूल करें।',
      'यह दवा दिन में दो बार लें।',
      'आज आप कैसा महसूस कर रहे हैं?',
      'मुझे टेस्ट के नतीजे दिखाओ।',
      'हमें कुछ ब्लड टेस्ट करवाने होंगे।',
      'एक हफ्ते तक ज़ोरदार गतिविधि से बचें।',
      'खूब सारे तरल पदार्थ पिएं और आराम करें।',
      'आपके वर्तमान लक्षण क्या हैं?',
      'यह एक मानक प्रक्रिया है।',
    ],
    es: [
      'Verificar si hay fiebre y tos.',
      'Programe una cita de seguimiento.',
      'Tome este medicamento dos veces al día.',
      '¿Cómo se siente hoy?',
      'Muéstreme los resultados de las pruebas.',
      'Necesitamos hacer algunos análisis de sangre.',
      'Evite la actividad extenuante durante una semana.',
      'Beba muchos líquidos y descanse.',
      '¿Cuáles son sus síntomas actuales?',
      'Este es un procedimiento estándar.',
    ],
    fr: [
      'Vérifiez la fièvre et la toux.',
      'Planifiez un rendez-vous de suivi.',
      'Prenez ce médicament deux fois par jour.',
      'Comment vous sentez-vous aujourd\'hui?',
      'Montrez-moi les résultats des tests.',
      'Nous devons faire des analyses de sang.',
      'Évitez les activités intenses pendant une semaine.',
      'Buvez beaucoup de liquides et reposez-vous.',
      'Quels sont vos symptômes actuels?',
      'Ceci est une procédure standard.',
    ],
    ht: [
      'Tcheke pou lafyèv ak tous.',
      'Pwograme yon randevou swivi.',
      'Pran medikaman sa a de fwa pa jou.',
      'Kòman ou santi ou jodi a?',
      'Montre m rezilta tès yo.',
      'Nou bezwen fè kèk tès san.',
      'Evite aktivite difisil pou yon semèn.',
      'Bwè anpil likid epi repoze w.',
      'Ki sentòm ou genyen kounye a?',
      'Sa a se yon pwosedi estanda.',
    ],
  },
};

export async function getTrainingData(): Promise<TrainingData | null> {
  const docRef = doc(db, 'users', USER_ID);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data() as Partial<TrainingData>;
    // Ensure both phrases and recordings are present, defaulting if necessary
    return {
      phrases: data.phrases || initialTrainingData.phrases,
      recordings: data.recordings || {}
    };
  } else {
    // Document doesn't exist, so create it with initial data and empty recordings
    const newDocData: TrainingData = {
      phrases: initialTrainingData.phrases,
      recordings: {},
    };
    await setDoc(docRef, newDocData);
    return newDocData;
  }
}

export async function saveRecording(identifier: string, audioBlob: Blob): Promise<string> {
  const storageRef = ref(storage, `recordings/${USER_ID}/${identifier}.webm`);
  await uploadBytes(storageRef, audioBlob);
  const downloadURL = await getDownloadURL(storageRef);
  
  const docRef = doc(db, 'users', USER_ID);
  // Use dot notation to update a specific field in the recordings map
  await updateDoc(docRef, {
    [`recordings.${identifier}`]: downloadURL,
  });
  return downloadURL;
}


export async function saveFreeRecording(audioBlob: Blob): Promise<void> {
  const timestamp = new Date().toISOString();
  const storageRef = ref(storage, `recordings/${USER_ID}/freeform/${timestamp}.webm`);
  await uploadBytes(storageRef, audioBlob);
  const downloadURL = await getDownloadURL(storageRef);
  
  // In a real app, this might save to a different collection or field
  console.log('Free recording saved:', downloadURL);
}
