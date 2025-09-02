
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, BookUser, CheckCircle, Languages, LoaderCircle, Mic, Square } from 'lucide-react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { addDoc, collection, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { db, storage } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

type Language = 'English' | 'Hindi' | 'Spanish' | 'French' | 'Haitian Creole';

const trainingData: Record<Language, string[]> = {
  English: ['Hello, how are you?', 'I need help with my medication.', 'What are the symptoms of the flu?'],
  Spanish: ['Hola, ¿cómo estás?', 'Necesito ayuda con mi medicación.', '¿Cuáles son los síntomas de la gripe?'],
  Hindi: ['नमस्ते, आप कैसे हैं?', 'मुझे अपनी दवा के लिए मदद चाहिए।', 'फ्लू के लक्षण क्या हैं?'],
  French: ["Bonjour, comment ça va?", "J'ai besoin d'aide avec mes médicaments.", "Quels sont les symptômes de la grippe?"],
  'Haitian Creole': ['Bonjou, koman ou ye?', 'Mwen bezwen èd ak medikaman mwen.', 'Ki sentòm grip la?'],
};

const analyticsData = [
    { name: 'English', accuracy: 92 },
    { name: 'Spanish', accuracy: 88 },
    { name: 'Hindi', accuracy: 85 },
    { name: 'French', accuracy: 90 },
    { name: 'Haitian Creole', accuracy: 82 },
];

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');
  const [completedPhrases, setCompletedPhrases] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isFreeRecording, setIsFreeRecording] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const fetchCompletedPhrases = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'voiceRecordings'));
      const phrases = querySnapshot.docs.map(doc => doc.data().phrase);
      setCompletedPhrases(phrases);
    } catch (error) {
      console.error('Error fetching completed phrases:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch training data.' });
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/admin');
    } else if (user) {
      fetchCompletedPhrases();
    }
  }, [user, loading, router]);
  
  const startRecording = async (phrase: string) => {
    if (isRecording || isFreeRecording || isUploading) {
      toast({ title: 'Cannot start new recording', description: 'Please wait for the current action to complete.' });
      return;
    }
  
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
  
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
  
      mediaRecorderRef.current.onstop = async () => {
        setIsUploading(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        try {
          await saveRecording(audioBlob, phrase, selectedLanguage);
        } finally {
          stream.getTracks().forEach(track => track.stop());
          setIsUploading(false);
        }
      };
  
      mediaRecorderRef.current.start();
      if(phrase === 'free_training') {
        setIsFreeRecording(true);
      } else {
        setIsRecording(phrase);
      }
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({ variant: 'destructive', title: 'Microphone Error', description: 'Could not access the microphone.' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        setIsRecording(null);
        setIsFreeRecording(false);
    }
  };
  
  const saveRecording = async (audioBlob: Blob, phrase: string, language: Language) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not Authenticated', description: 'You must be logged in to save recordings.' });
      return;
    }

    try {
      const storagePath = `voice-recordings/${language}/${user.uid}-${new Date().toISOString()}.webm`;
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
    }
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoaderCircle className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalPhrases = trainingData[selectedLanguage].length;
  const completedCount = completedPhrases.filter(p => trainingData[selectedLanguage].includes(p)).length;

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
                <div className="text-2xl font-bold">{totalPhrases}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedCount} / {totalPhrases}</div>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">N/A</div>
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
                      <Button
                        size="icon"
                        variant={isRecording === phrase ? 'destructive' : 'outline'}
                        onClick={() => (isRecording === phrase ? stopRecording() : startRecording(phrase))}
                        disabled={isUploading || (isRecording !== null && isRecording !== phrase) || isFreeRecording}
                      >
                         {isRecording === phrase ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </Button>
                    </div>
                  ))}
                </CardContent>
             </Card>
          </div>
          <div className="space-y-8">
            <Card>
                <CardHeader>
                  <CardTitle>Free Training Mode</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center space-y-4">
                    <p className="text-center text-sm text-muted-foreground">Record your voice speaking freely to provide more training data.</p>
                     <Button
                        size="lg"
                        variant={isFreeRecording ? 'destructive' : 'default'}
                        onClick={() => (isFreeRecording ? stopRecording() : startRecording('free_training'))}
                        disabled={isUploading || isRecording !== null}
                      >
                         {isFreeRecording ? <Square className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                         {isFreeRecording ? 'Stop Recording' : 'Start Recording'}
                      </Button>
                       {isUploading && (
                        <div className="flex items-center text-sm text-muted-foreground">
                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                            <span>Saving...</span>
                        </div>
                    )}
                </CardContent>
            </Card>
             <Card>
              <CardHeader>
                <CardTitle>Training Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">Accuracy by Language</p>
                <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={analyticsData}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                            <Bar dataKey="accuracy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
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

    