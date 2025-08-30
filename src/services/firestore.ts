
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const USER_ID = 'admin_user'; // Using a fixed user ID for this singleton admin dashboard

export interface TrainingData {
  phrases: {
    [key: string]: string[];
  };
  recordings: Recordings;
}

export interface Recordings {
  [key: string]: boolean;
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
    return docSnap.data() as TrainingData;
  } else {
    // Document doesn't exist, so create it with initial data
    const newDocData: TrainingData = {
      ...initialTrainingData,
      recordings: {},
    };
    await setDoc(docRef, newDocData);
    return newDocData;
  }
}

export async function saveRecording(identifier: string): Promise<void> {
  const docRef = doc(db, 'users', USER_ID);
  await updateDoc(docRef, {
    [`recordings.${identifier}`]: true,
  });
}


export async function saveFreeRecording(): Promise<void> {
  // In a real app, this would save the audio file URL to a list of free recordings
  console.log('Free recording "saved" to Firestore.');
}
