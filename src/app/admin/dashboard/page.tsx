
'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, BookUser, CheckCircle, Languages, LoaderCircle, Mic, Square } from 'lucide-react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { db, storage } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

type Language = 'English' | 'Hindi' | 'Spanish' | 'French' | 'Haitian Creole';

const trainingData: Record<Language, string[]> = {
  English: [
    'Hello, how are you?',
    'I need help with my medication.',
    'What are the symptoms of the flu?',
    'I have a sharp pain in my chest.',
    'What are the side effects of this medicine?',
    'I feel dizzy and lightheaded.',
    'My child has a high fever.',
    'Can you schedule an appointment for me?',
    'What should I do for a burn?',
    'I think I sprained my ankle.',
    'How do I check my blood pressure?',
    'What are the signs of a stroke?',
    'I have a persistent cough.',
    'I am having an allergic reaction.',
    'Where is the nearest pharmacy?',
    'What is the dosage for this tablet?',
    'I feel nauseous and have a stomach ache.',
    'My vision is blurry.',
    'I need a refill for my prescription.',
    'What are the visiting hours?',
    'How do I take this medication?',
    'Can I eat before the blood test?',
    'Is this treatment covered by insurance?',
    'I am feeling better today.',
    'What time is my appointment?',
    'I have a headache.',
    'My back hurts.',
    'I need to see a doctor.',
    'I am experiencing shortness of breath.',
    'My throat is sore.',
    'I have a rash on my arm.',
    'What are the emergency room procedures?',
    'Can you explain this medical bill to me?',
    'I am allergic to penicillin.',
    'How often should I take this pill?',
    'Do I need to fast for this procedure?',
    'What does this diagnosis mean?',
    'Can you recommend a specialist?'
  ],
  Spanish: [
    'Hola, ¿cómo estás?',
    'Necesito ayuda con mi medicación.',
    '¿Cuáles son los síntomas de la gripe?',
    'Tengo un dolor agudo en el pecho.',
    '¿Cuáles son los efectos secundarios de este medicamento?',
    'Me siento mareado y aturdido.',
    'Mi hijo tiene fiebre alta.',
    '¿Puede programarme una cita?',
    '¿Qué debo hacer para una quemadura?',
    'Creo que me torcí el tobillo.',
    '¿Cómo me mido la presión arterial?',
    '¿Cuáles son las señales de un derrame cerebral?',
    'Tengo una tos persistente.',
    'Estoy teniendo una reacción alérgica.',
    '¿Dónde está la farmacia más cercana?',
    '¿Cuál es la dosis para esta tableta?',
    'Siento náuseas y tengo dolor de estómago.',
    'Mi visión es borrosa.',
    'Necesito una recarga para mi receta.',
    '¿Cuáles son las horas de visita?',
    '¿Cómo tomo este medicamento?',
    '¿Puedo comer antes del análisis de sangre?',
    '¿Este tratamiento está cubierto por el seguro?',
    'Me siento mejor hoy.',
    '¿A qué hora es mi cita?',
    'Tengo dolor de cabeza.',
    'Me duele la espalda.',
    'Necesito ver a un médico.',
    'Estoy experimentando falta de aliento.',
    'Me duele la garganta.',
    'Tengo una erupción en el brazo.',
    '¿Cuáles son los procedimientos de la sala de emergencias?',
    '¿Puede explicarme esta factura médica?',
    'Soy alérgico a la penicilina.',
    '¿Con qué frecuencia debo tomar esta pastilla?',
    '¿Necesito ayunar para este procedimiento?',
    '¿Qué significa este diagnóstico?',
    '¿Puede recomendarme un especialista?'
  ],
  Hindi: [
    'नमस्ते, आप कैसे हैं?',
    'मुझे अपनी दवा के लिए मदद चाहिए।',
    'फ्लू के लक्षण क्या हैं?',
    'मेरे सीने में तेज दर्द है।',
    'इस दवा के दुष्प्रभाव क्या हैं?',
    'मुझे चक्कर और हल्कापन महसूस हो रहा है।',
    'मेरे बच्चे को तेज बुखार है।',
    'क्या आप मेरे लिए अपॉइंटमेंट शेड्यूल कर सकते हैं?',
    'जलने पर मुझे क्या करना चाहिए?',
    'मुझे लगता है कि मेरी टखने में मोच आ गई है।',
    'मैं अपना रक्तचाप कैसे जांचूं?',
    'स्ट्रोक के लक्षण क्या हैं?',
    'मुझे लगातार खांसी हो रही है।',
    'मुझे एलर्जी की प्रतिक्रिया हो रही है।',
    'सबसे नजदीकी फार्मेसी कहाँ है?',
    'इस टैबलेट की खुराक क्या है?',
    'मुझे मतली आ रही है और पेट में दर्द है।',
    'मेरी दृष्टि धुंधली है।',
    'मुझे अपनी प्रिस्क्रिप्शन के लिए रिफिल चाहिए।',
    'मिलने का समय क्या है?',
    'मैं यह दवा कैसे खाऊं?',
    'क्या मैं खून की जांच से पहले खा सकता हूँ?',
    'क्या यह उपचार बीमा द्वारा कवर किया गया है?',
    'मैं आज बेहतर महसूस कर रहा हूँ।',
    'मेरी नियुक्ति किस समय है?',
    'मेरे सिर में दर्द है।',
    'मेरी पीठ में दर्द है।',
    'मुझे डॉक्टर को दिखाना है।',
    'मुझे सांस लेने में तकलीफ हो रही है।',
    'मेरे गले में खराश है।',
    'मेरी बांह पर एक दाने है।',
    'आपातकालीन कक्ष की प्रक्रियाएं क्या हैं?',
    'क्या आप मुझे यह मेडिकल बिल समझा सकते हैं?',
    'मुझे पेनिसिलिन से एलर्जी है।',
    'मुझे यह गोली कितनी बार लेनी चाहिए?',
    'क्या मुझे इस प्रक्रिया के लिए उपवास करने की आवश्यकता है?',
    'इस निदान का क्या मतलब है?',
    'क्या आप किसी विशेषज्ञ की सिफारिश कर सकते हैं?'
  ],
  French: [
    'Bonjour, comment ça va?',
    "J'ai besoin d'aide avec mes médicaments.",
    'Quels sont les symptômes de la grippe?',
    "J'ai une douleur vive dans la poitrine.",
    'Quels sont les effets secondaires de ce médicament?',
    'Je me sens étourdi et j’ai la tête qui tourne.',
    'Mon enfant a une forte fièvre.',
    'Pouvez-vous me fixer un rendez-vous?',
    'Que dois-je faire pour une brûlure?',
    "Je pense que je me suis foulé la cheville.",
    'Comment puis-je vérifier ma tension artérielle?',
    "Quels sont les signes d'un AVC?",
    "J'ai une toux persistante.",
    'Je fais une réaction allergique.',
    'Où se trouve la pharmacie la plus proche?',
    'Quelle est la posologie pour ce comprimé?',
    'Je me sens nauséeux et j’ai mal au ventre.',
    'Ma vision est floue.',
    "J'ai besoin d'une recharge pour mon ordonnance.",
    "Quelles sont les heures de visite?",
    'Comment dois-je prendre ce médicament?',
    "Puis-je manger avant le test sanguin?",
    'Ce traitement est-il couvert par l’assurance?',
    'Je me sens mieux aujourd\'hui.',
    'À quelle heure est mon rendez-vous?',
    'J\'ai mal à la tête.',
    'J\'ai mal au dos.',
    'Je dois voir un médecin.',
    'Je ressens un essoufflement.',
    'J\'ai mal à la gorge.',
    'J\'ai une éruption cutanée sur le bras.',
    'Quelles sont les procédures des urgences?',
    'Pouvez-vous m\'expliquer cette facture médicale?',
    'Je suis allergique à la pénicilline.',
    'À quelle fréquence dois-je prendre ce comprimé?',
    'Dois-je jeûner pour cette procédure?',
    'Que signifie ce diagnostic?',
    'Pouvez-vous me recommander un spécialiste?'
  ],
  'Haitian Creole': [
    'Bonjou, koman ou ye?',
    'Mwen bezwen èd ak medikaman mwen.',
    'Ki sentòm grip la?',
    'Mwen gen yon gwo doulè nan pwatrin mwen.',
    'Ki efè segondè medikaman sa a genyen?',
    'Mwen santi tèt mwen ap vire.',
    'Pitit mwen an gen yon gwo lafyèv.',
    'Èske ou ka pran yon randevou pou mwen?',
    'Kisa mwen ta dwe fè pou yon boule?',
    'Mwen panse mwen te foule cheviy mwen.',
    'Kouman pou mwen tcheke tansyon mwen?',
    'Ki siy yon konjesyon serebral?',
    'Mwen gen yon tous ki pèsistan.',
    'Mwen fè yon reyaksyon alèjik.',
    'Kote famasi ki pi pre a?',
    'Ki dòz pou grenn sa a?',
    'Mwen santi kè m anvi vomi e mwen gen yon doulè nan vant.',
    'Vizyon mwen an twoub.',
    'Mwen bezwen yon renouvèlman pou preskripsyon mwen an.',
    'Ki lè vizit yo ye?',
    'Kouman pou mwen pran medikaman sa a?',
    'Èske mwen ka manje anvan tès san an?',
    'Èske tretman sa a kouvri pa asirans?',
    'Mwen santi mwen pi byen jodi a.',
    'A ki lè randevou mwen an ye?',
    'Mwen gen yon tèt fè mal.',
    'Do m fè m mal.',
    'Mwen bezwen wè yon doktè.',
    'Mwen santi souf mwen kout.',
    'Gòj mwen fè m mal.',
    'Mwen gen yon gratèl sou bra m.',
    'Ki pwosedi sal ijans yo ye?',
    'Èske ou ka eksplike m fakti medikal sa a?',
    'Mwen fè alèji ak penisilin.',
    'Konbyen fwa mwen ta dwe pran grenn sa a?',
    'Èske mwen bezwen fè jèn pou pwosedi sa a?',
    'Kisa dyagnostik sa a vle di?',
    'Èske ou ka rekòmande yon espesyalis?'
  ],
};


type AnalyticsData = {
  name: Language;
  progress: number;
};

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');
  const [completedPhrases, setCompletedPhrases] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([]);


  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const fetchCompletedPhrases = useCallback(async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'voiceRecordings'));
      const phrases = querySnapshot.docs.map(doc => doc.data().phrase);
      setCompletedPhrases(phrases);
    } catch (error) {
      console.error('Error fetching completed phrases:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch training data.' });
    }
  }, [toast]);
  
  useEffect(() => {
    if (!loading && !user) {
      router.push('/admin');
    } else if (user) {
      fetchCompletedPhrases();
    }
  }, [user, loading, router, fetchCompletedPhrases]);

  useEffect(() => {
    const calculateAnalytics = () => {
      const data: AnalyticsData[] = Object.keys(trainingData).map(lang => {
        const language = lang as Language;
        const total = trainingData[language].length;
        if (total === 0) {
          return { name: language, progress: 0 };
        }
        const completed = trainingData[language].filter(phrase => completedPhrases.includes(phrase)).length;
        const progress = Math.round((completed / total) * 100);
        return { name: language, progress };
      });
      setAnalyticsData(data);
    };

    if (completedPhrases.length > 0 || Object.keys(trainingData).length > 0) {
      calculateAnalytics();
    }
  }, [completedPhrases]);

  const stopMediaStream = useCallback(() => {
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        setMediaStream(null);
    }
  }, [mediaStream]);

  const stopVAD = useCallback(() => {
    if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
    }
    if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
    }
    if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (analyserRef.current) {
        analyserRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(console.error);
        audioContextRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
    stopVAD();
    stopMediaStream();
  }, [stopVAD, stopMediaStream]);


  const startVAD = useCallback((stream: MediaStream) => {
    if (!stream || !stream.active) return;
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    audioContextRef.current = audioContext;

    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.8;
    analyserRef.current = analyser;

    const source = audioContext.createMediaStreamSource(stream);
    sourceRef.current = source;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const MIN_SILENCE_DURATION = 1500; // 1.5 seconds of silence
    const SPEAKING_THRESHOLD = 10; // Sensitivity to detect speech
    let silenceStartTime: number | null = null;
    let hasSpoken = false;

    const detect = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

        if (average > SPEAKING_THRESHOLD) {
            hasSpoken = true;
            silenceStartTime = null;
        } else {
            if(hasSpoken){
                if (silenceStartTime === null) {
                    silenceStartTime = Date.now();
                } else if (Date.now() - silenceStartTime > MIN_SILENCE_DURATION) {
                    stopRecording();
                    silenceStartTime = null; // Reset for next recording
                    hasSpoken = false;
                }
            }
        }
        animationFrameRef.current = requestAnimationFrame(detect);
    };
    detect();
  }, [stopRecording]);

  
  const startRecording = async (phrase: string) => {
    if (isRecording || isUploading) {
      toast({ title: 'Cannot start new recording', description: 'Please wait for the current action to complete.' });
      return;
    }
  
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMediaStream(stream);
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];
      setIsRecording(phrase);
  
      mediaRecorderRef.current.ondataavailable = (event) => {
        if(event.data.size > 0) {
            audioChunksRef.current.push(event.data);
        }
      };
  
      mediaRecorderRef.current.onstop = async () => {
        setIsUploading(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        try {
            if (audioBlob.size === 0) {
                toast({ variant: 'destructive', title: 'Empty Recording', description: 'No audio was detected.' });
                return;
            }
            await saveRecording(audioBlob, phrase, selectedLanguage);
        } catch (error) {
            console.error("Error during save process:", error);
            toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save the recording.' });
        } finally {
            stopMediaStream();
            setIsUploading(false);
            setIsRecording(null);
            stopVAD();
        }
      };
  
      mediaRecorderRef.current.start();
      startVAD(stream);

    } catch (error) {
      console.error('Error starting recording:', error);
      toast({ variant: 'destructive', title: 'Microphone Error', description: 'Could not access the microphone.' });
      setIsRecording(null);
    }
  };
  
  const saveRecording = async (audioBlob: Blob, phrase: string, language: Language) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not Authenticated', description: 'You must be logged in to save recordings.' });
      return;
    }

    try {
      const storagePath = `voice-recordings/${language}/${user.uid}-${Date.now()}.webm`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, audioBlob);
      
      await addDoc(collection(db, 'voiceRecordings'), {
        userId: user.uid,
        phrase,
        language,
        storagePath,
        createdAt: new Date(),
      });
      
      toast({ title: 'Recording Saved!', description: 'Your voice data has been successfully uploaded.' });
      await fetchCompletedPhrases();

    } catch (error) {
      console.error('Error saving recording:', error);
      toast({ variant: 'destructive', title: 'Upload Failed', description: 'There was an error saving your recording.' });
      throw error; // Re-throw to be caught in the onstop handler
    }
  };
  
  useEffect(() => {
    return () => {
        stopRecording();
    }
  }, [stopRecording]);


  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoaderCircle className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalPhrases = trainingData[selectedLanguage].length;
  const completedCount = trainingData[selectedLanguage].filter(p => completedPhrases.includes(p)).length;

  const allLanguagesPhrasesCount = Object.values(trainingData).reduce((acc, phrases) => acc + phrases.length, 0);
  const allLanguagesCompletedCount = completedPhrases.length;
  const overallProgress = allLanguagesPhrasesCount > 0 ? Math.round((allLanguagesCompletedCount / allLanguagesPhrasesCount) * 100) : 0;


  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="bg-background shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">Bumblebee Voice Training</h1>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <section id="stats">
          <h2 className="text-2xl font-semibold mb-4">Training Progress Stats</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Phrases</CardTitle>
                <BookUser className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{allLanguagesPhrasesCount}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{allLanguagesCompletedCount} / {allLanguagesPhrasesCount}</div>
                <Progress value={overallProgress} className="mt-2 h-2" />
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overallProgress}%</div>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Languages</CardTitle>
                <Languages className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Object.keys(trainingData).length}</div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="training" className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
             <Card>
                <CardHeader>
                  <CardTitle>Keyword Training</CardTitle>
                   <p className="text-sm text-muted-foreground pt-1">
                    Click the microphone to start recording. The recording will stop automatically when you finish speaking.
                   </p>
                  <div className="mt-4">
                    <Select value={selectedLanguage} onValueChange={(value: Language) => setSelectedLanguage(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a language" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(trainingData).map(lang => (
                          <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {trainingData[selectedLanguage].map((phrase) => (
                    <div key={phrase} className="flex items-center justify-between rounded-lg border p-3">
                      <p className="flex-1">{phrase}</p>
                      {completedPhrases.includes(phrase) ? (
                         <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Button
                          size="icon"
                          variant={isRecording === phrase ? 'destructive' : 'outline'}
                          onClick={() => (isRecording === phrase ? stopRecording() : startRecording(phrase))}
                          disabled={isUploading || (isRecording !== null && isRecording !== phrase)}
                        >
                           {isRecording === phrase ? <Square className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                        </Button>
                      )}
                    </div>
                  ))}
                   {isUploading && (
                    <div className="flex items-center text-sm text-muted-foreground pt-4">
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        <span>Saving...</span>
                    </div>
                   )}
                </CardContent>
             </Card>
          </div>
          <div className="space-y-8">
             <Card>
              <CardHeader>
                <CardTitle>Training Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">Progress by Language</p>
                <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={analyticsData}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                            <Bar dataKey="progress" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </RechartsBarChart>
                    </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
