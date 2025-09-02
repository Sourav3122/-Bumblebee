
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { BumblebeeLogo } from '@/components/icons';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { TooltipProvider } from '@/components/ui/tooltip';
import { BookText, CheckCircle2, Languages, Mic, Pause, Save, Play, Headphones, CircleCheck, LoaderCircle, Download } from 'lucide-react';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import { useSpeech } from '@/hooks/use-speech';

const trainingData = {
  en: [
    "Hello Bumblebee, how are you?",
    "What are the symptoms of the flu?",
    "I have a headache and a fever.",
    "Can you recommend a specialist?",
    "Where is the nearest hospital?",
    "What is the dosage for this medication?",
    "How can I book an appointment?",
    "My child has a rash on his arm.",
    "I'm feeling dizzy and nauseous.",
    "What should I do for a minor burn?"
  ],
  hi: [
    "नमस्ते बम्बलबी, आप कैसे हैं?",
    "फ्लू के लक्षण क्या हैं?",
    "मुझे सिरदर्द और बुखार है।",
    "क्या आप किसी विशेषज्ञ की सलाह दे सकते हैं?",
    "निकटतम अस्पताल कहाँ है?",
    "इस दवा की खुराक क्या है?",
    "मैं अपॉइंटमेंट कैसे बुक कर सकता हूं?",
    "मेरे बच्चे की बांह पर एक दाने है।",
    "मुझे चक्कर और मतली आ रही है।",
    "मामूली जलने पर मुझे क्या करना चाहिए?"
  ],
  es: [
    "Hola Bumblebee, ¿cómo estás?",
    "¿Cuáles son los síntomas de la gripe?",
    "Tengo dolor de cabeza y fiebre.",
    "¿Puedes recomendarme un especialista?",
    "¿Dónde está el hospital más cercano?",
    "¿Cuál es la dosis de este medicamento?",
    "¿Cómo puedo reservar una cita?",
    "Mi hijo tiene una erupción en el brazo.",
    "Me siento mareado y con náuseas.",
    "¿Qué debo hacer para una quemadura menor?"
  ],
  fr: [
    "Bonjour Bumblebee, comment allez-vous?",
    "Quels sont les symptômes de la grippe?",
    "J'ai mal à la tête et de la fièvre.",
    "Pouvez-vous me recommander un spécialiste?",
    "Où se trouve l'hôpital le plus proche?",
    "Quelle est la posologie de ce médicament?",
    "Comment puis-je prendre rendez-vous?",
    "Mon enfant a une éruption cutanée sur le bras.",
    "Je me sens étourdi et nauséeux.",
    "Que dois-je faire pour une brûlure mineure?"
  ],
  ht: [
    "Bonjou Bumblebee, koman ou ye?",
    "Ki sentòm grip la ye?",
    "Mwen gen yon tèt fè mal ak lafyèv.",
    "Èske ou ka rekòmande yon espesyalis?",
    "Kote lopital ki pi pre a?",
    "Ki dòz medikaman sa a?",
    "Kouman mwen ka pran yon randevou?",
    "Pitit mwen an gen yon gratèl sou bra li.",
    "Mwen santi m tèt vire ak anvi vomi.",
    "Kisa mwen ta dwe fè pou yon ti boule?"
  ]
};

const analyticsData = [
  { name: 'English', accuracy: 95 },
  { name: 'Hindi', accuracy: 88 },
  { name: 'Spanish', accuracy: 92 },
  { name: 'French', accuracy: 90 },
  { name: 'Haitian Creole', accuracy: 85 },
];

interface SavedRecording {
  id: string;
  phrase: string;
  language: string;
  audioUrl: string;
  phraseKey: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [isFreeRecording, setIsFreeRecording] = useState(false);
  const [freeRecordingTime, setFreeRecordingTime] = useState(0);
  const [savedRecordings, setSavedRecordings] = useState<SavedRecording[]>([]);
  const [activeLang, setActiveLang] = useState('en');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const freeRecordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();
  const { startListening, stopListening, finalTranscript, isSpeaking, resetTranscript } = useSpeech(activeLang);

  useEffect(() => {
    setIsMounted(true);
    const isAdmin = localStorage.getItem('isAdminAuthenticated');
    if (isAdmin !== 'true') {
      router.replace('/admin');
    } else {
      fetchRecordings();
    }
  }, [router]);
  
  useEffect(() => {
    // This effect handles auto-stopping the recording when the user stops speaking.
    if (isRecording && !isSpeaking && finalTranscript) {
       stopRecording();
       resetTranscript();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpeaking, finalTranscript, isRecording, resetTranscript]);


  const fetchRecordings = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "voiceRecordings"));
      const recordingsData = await Promise.all(
        querySnapshot.docs.map(async (doc) => {
          const data = doc.data();
          if (!data.storagePath) {
             console.warn(`Document ${doc.id} is missing storagePath.`);
             return null;
          }
          try {
            const audioUrl = await getDownloadURL(ref(storage, data.storagePath));
            return {
              id: doc.id,
              phrase: data.phrase,
              language: data.language,
              audioUrl,
              phraseKey: data.phraseKey,
            };
          } catch (urlError) {
             console.error(`Failed to get download URL for ${data.storagePath}`, urlError);
             return null;
          }
        })
      );
      
      setSavedRecordings(recordingsData.filter((rec): rec is SavedRecording => rec !== null));
    } catch (error) {
      console.error("Error fetching recordings:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not fetch saved recordings." });
    }
  };


  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    router.push('/admin');
  };

  const startRecording = async (phraseKey: string) => {
    if(isRecording) return; // Prevent multiple recordings at once

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const [lang, index] = phraseKey.split('-');
        const phrase = trainingData[lang as keyof typeof trainingData][parseInt(index, 10)];
        saveRecording(audioBlob, phrase, lang, phraseKey);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(phraseKey);
      startListening(); // Start speech recognition
    } catch (err) {
      console.error("Error starting recording:", err);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not start recording. Please check microphone permissions.' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      stopListening();
      setIsRecording(null);
    }
  };

  const startFreeRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (freeRecordingTimerRef.current) {
          clearInterval(freeRecordingTimerRef.current);
        }
      };
      
      mediaRecorderRef.current.start();
      setIsFreeRecording(true);
      setFreeRecordingTime(0);

      freeRecordingTimerRef.current = setInterval(() => {
        setFreeRecordingTime(prev => {
          if (prev >= 44) {
            quickSaveFreeRecording();
            return 45;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Error starting free recording:", err);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not start recording. Please check microphone permissions.' });
    }
  };

  const quickSaveFreeRecording = () => {
    if (mediaRecorderRef.current && isFreeRecording) {
      mediaRecorderRef.current.stop();
      setIsFreeRecording(false);
      
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      saveRecording(audioBlob, 'free-form', 'free-mode', `free-mode-${new Date().toISOString()}`);
      
      if (freeRecordingTimerRef.current) {
        clearInterval(freeRecordingTimerRef.current);
      }
      setFreeRecordingTime(0);
    }
  };

  const saveRecording = async (audioBlob: Blob, phrase: string, language: string, phraseKey: string) => {
    if (audioBlob.size === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Cannot save an empty recording.' });
      return;
    }
    toast({ title: 'Saving...', description: `Uploading recording for "${phraseKey}".` });
    const storagePath = `voice-training/${language}/${phraseKey}.wav`;
    const storageRef = ref(storage, storagePath);
    try {
      await uploadBytes(storageRef, audioBlob);
      
      await addDoc(collection(db, "voiceRecordings"), {
        storagePath,
        language,
        phraseKey,
        phrase: phrase || 'free-form',
        createdAt: new Date(),
      });

      toast({ title: 'Success!', description: `Recording and metadata saved for "${phraseKey}".` });
      fetchRecordings(); // Refresh the list of recordings
    } catch (error) {
      console.error("Error uploading file or metadata:", error);
      toast({ variant: 'destructive', title: 'Upload Failed', description: 'There was an error saving your recording.' });
    }
  };

  if (!isMounted) {
    return null;
  }
  
  const isPhraseRecorded = (phraseKey: string) => {
      return savedRecordings.some(rec => rec.phraseKey === phraseKey);
  }

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col bg-background">
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
              <BumblebeeLogo className="h-8 w-8" />
              <h1 className="font-headline text-xl font-bold">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-2">
              <ThemeSwitcher />
              <Button variant="outline" onClick={handleLogout}>Logout</Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="container mx-auto space-y-8">
            <h2 className="font-headline text-3xl font-bold">Bumblebee Voice Training</h2>
            
            <section>
              <h3 className="text-2xl font-semibold mb-4">Training Progress Stats</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Phrases</CardTitle>
                    <BookText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{Object.values(trainingData).reduce((acc, phrases) => acc + phrases.length, 0)}</div>
                    <p className="text-xs text-muted-foreground">Across all languages</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Completed</CardTitle>
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{savedRecordings.length}</div>
                    <p className="text-xs text-muted-foreground">Recordings saved</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                    <div className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">N/A</div>
                    <p className="text-xs text-muted-foreground">Pending analysis</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Languages</CardTitle>
                    <Languages className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{Object.keys(trainingData).length}</div>
                    <p className="text-xs text-muted-foreground">Supported languages</p>
                  </CardContent>
                </Card>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Tabs defaultValue="en" onValueChange={setActiveLang}>
                  <TabsList>
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="hi">Hindi</TabsTrigger>
                    <TabsTrigger value="es">Spanish</TabsTrigger>
                    <TabsTrigger value="fr">French</TabsTrigger>
                    <TabsTrigger value="ht">Haitian Creole</TabsTrigger>
                  </TabsList>
                  
                  <ScrollArea className="h-[400px] mt-4 rounded-md border p-4">
                    {(Object.keys(trainingData) as Array<keyof typeof trainingData>).map(lang => (
                      <TabsContent key={lang} value={lang}>
                        <h3 className="text-lg font-semibold mb-2">Keyword Training ({lang.toUpperCase()})</h3>
                        <div className="space-y-3">
                          {trainingData[lang].map((phrase, index) => {
                            const phraseKey = `${lang}-${index}`;
                            const recorded = isPhraseRecorded(phraseKey);
                            const isCurrentRecording = isRecording === phraseKey;
                            
                            return (
                              <div key={phraseKey} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <p className="text-sm">{phrase}</p>
                                <Button 
                                  size="icon" 
                                  variant={isCurrentRecording ? "destructive" : recorded ? "ghost" : "outline"}
                                  onClick={() => isCurrentRecording ? stopRecording() : startRecording(phraseKey)}
                                  disabled={recorded || (isRecording !== null && !isCurrentRecording)}
                                >
                                  {isCurrentRecording ? <LoaderCircle className="animate-spin" /> : recorded ? <CircleCheck className="text-green-500"/> : <Mic />}
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </TabsContent>
                    ))}
                  </ScrollArea>
                </Tabs>
              </div>

              <div className="space-y-8">
                 <Card>
                    <CardHeader>
                      <CardTitle>Free Training Mode</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center space-y-4">
                      <Button 
                        size="icon" 
                        variant={isFreeRecording ? "destructive" : "default"}
                        className="h-24 w-24 rounded-full"
                        onClick={isFreeRecording ? quickSaveFreeRecording : startFreeRecording}
                        disabled={isRecording !== null}
                      >
                        {isFreeRecording ? <Pause className="h-10 w-10"/> : <Mic className="h-10 w-10" />}
                      </Button>
                      <p className="text-sm text-muted-foreground">
                        {isFreeRecording ? "Recording..." : "Click to start recording"}
                      </p>
                      {isFreeRecording && (
                        <div className="w-full space-y-2">
                           <Progress value={(freeRecordingTime / 45) * 100} className="w-full" />
                           <p className="text-xs text-center">{freeRecordingTime}s / 45s</p>
                           <Button onClick={quickSaveFreeRecording} className="w-full">
                            <Save className="mr-2"/> Quick Save
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
              </div>
            </div>

             <section>
              <h3 className="text-2xl font-semibold mb-4">Saved Recordings</h3>
              <Card>
                <CardHeader>
                  <CardTitle>Review and Replay</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-4">
                      {savedRecordings.length > 0 ? (
                        savedRecordings.map((rec) => (
                          <div key={rec.id} className="flex flex-col sm:flex-row items-center justify-between p-3 bg-muted/50 rounded-lg gap-4">
                            <div className="flex-1">
                              <p className="text-sm font-medium">{rec.phrase}</p>
                              <p className="text-xs text-muted-foreground uppercase">{rec.language}</p>
                            </div>
                            <div className="flex items-center gap-2">
                               <audio controls src={rec.audioUrl} className="w-full sm:w-auto">
                                Your browser does not support the audio element.
                              </audio>
                              <Button asChild variant="outline" size="icon">
                                <a href={rec.audioUrl} download={`${rec.phraseKey}.wav`}>
                                  <Download />
                                </a>
                              </Button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                           <Headphones className="h-10 w-10 mb-4" />
                          <p>No recordings saved yet.</p>
                          <p className="text-xs">Start by recording some phrases above.</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </section>

            <section>
              <h3 className="text-2xl font-semibold mb-4">Training Analytics</h3>
              <Card>
                <CardHeader>
                  <CardTitle>Accuracy by Language</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="accuracy" fill="hsl(var(--primary))" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </section>

          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
