'use client';

import { useState, useEffect, useRef } from 'react';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Languages, Mic, Square, CheckCircle2, BarChart, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Phrase = {
  key: string;
  text: string;
};

const trainingData: Record<string, Phrase[]> = {
  'en-US': [
    { key: 'hello_doctor', text: 'Hello, Doctor.' },
    { key: 'feeling_unwell', text: 'I am not feeling well.' },
    { key: 'have_fever', text: 'I have a fever and a cough.' },
    { key: 'need_appointment', text: 'I need to make an appointment.' },
    { key: 'symptoms_started', text: 'When did your symptoms start?' },
  ],
  'hi-IN': [
    { key: 'namaste_doctor', text: 'नमस्ते, डॉक्टर।' },
    { key: 'tabiyat_theek_nahi', text: 'मेरी तबीयत ठीक नहीं है।' },
    { key: 'bukhar_khansi', text: 'मुझे बुखार और खांसी है।' },
    { key: 'appointment_chahiye', text: 'मुझे अपॉइंटमेंट चाहिए।' },
    { key: 'lakshan_kab_shuru', text: 'आपके लक्षण कब शुरू हुए?' },
  ],
  'es-ES': [
    { key: 'hola_doctor', text: 'Hola, Doctor.' },
    { key: 'no_me_siento_bien', text: 'No me siento bien.' },
    { key: 'tengo_fiebre', text: 'Tengo fiebre y tos.' },
    { key: 'necesito_cita', text: 'Necesito una cita.' },
    { key: 'cuando_empezaron_sintomas', text: '¿Cuándo empezaron sus síntomas?' },
  ],
  'fr-FR': [
    { key: 'bonjour_docteur', text: 'Bonjour, Docteur.' },
    { key: 'je_ne_me_sens_pas_bien', text: 'Je ne me sens pas bien.' },
    { key: 'jai_de_la_fievre', text: 'J\'ai de la fièvre et de la toux.' },
    { key: 'besoin_rendez_vous', text: 'J\'ai besoin d\'un rendez-vous.' },
    { key: 'quand_symptomes_commence', text: 'Quand vos symptômes ont-ils commencé ?' },
  ],
  'ht-HT': [
    { key: 'bonjou_dokte', text: 'Bonjou, Doktè.' },
    { key: 'mwen_pa_santi_m_byen', text: 'Mwen pa santi m byen.' },
    { key: 'mwen_gen_lafyev', text: 'Mwen gen lafyèv ak tous.' },
    { key: 'm_bezwen_randevou', text: 'M bezwen yon randevou.' },
    { key: 'kile_sentom_yo_komanse', text: 'Kilè sentòm ou yo te kòmanse?' },
  ],
};

const languages = [
  { value: 'en-US', label: 'English' },
  { value: 'hi-IN', label: 'Hindi' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'fr-FR', label: 'French' },
  { value: 'ht-HT', label: 'Haitian Creole' },
];

export default function AdminDashboardPage() {
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [completedPhrases, setCompletedPhrases] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const totalPhrases = Object.values(trainingData).flat().length;

  const fetchCompletedPhrases = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'voiceRecordings'));
      const phrases = new Set<string>();
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.phraseKey && data.language) {
          phrases.add(`${data.language}-${data.phraseKey}`);
        }
      });
      setCompletedPhrases(Array.from(phrases));
    } catch (error) {
      console.error('Error fetching completed phrases:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch training data.',
      });
    }
  };

  useEffect(() => {
    fetchCompletedPhrases();
  }, []);

  const startRecording = async (phraseKey: string) => {
    if (isRecording || isLoading) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const newMediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = newMediaRecorder;
      audioChunksRef.current = [];

      newMediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      newMediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await saveRecording(audioBlob, phraseKey);
         if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };
      
      newMediaRecorder.start();
      setIsRecording(phraseKey);

    } catch (error) {
      console.error('Error starting recording:', error);
       toast({
        variant: "destructive",
        title: "Recording Error",
        description: "Could not start recording. Please ensure you have given microphone permissions.",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsLoading(true);
    }
  };

  const saveRecording = async (audioBlob: Blob, phraseKey: string) => {
    const phrase = trainingData[selectedLanguage].find(p => p.key === phraseKey);
    if (!phrase) {
        toast({ variant: 'destructive', title: 'Error', description: 'Phrase not found.' });
        setIsLoading(false);
        setIsRecording(null);
        return;
    }

    try {
      const storagePath = `recordings/${selectedLanguage}/${phraseKey}/${Date.now()}.webm`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, audioBlob);

      await addDoc(collection(db, 'voiceRecordings'), {
        language: selectedLanguage,
        phraseKey: phraseKey,
        phraseText: phrase.text,
        storagePath: storagePath,
        createdAt: new Date(),
      });
      
      toast({
        title: 'Success!',
        description: 'Your recording has been saved.',
      });
      await fetchCompletedPhrases(); // Refresh stats
    } catch (error) {
      console.error('Error saving recording:', error);
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: 'There was an error saving your recording.',
      });
    } finally {
      setIsLoading(false);
      setIsRecording(null);
    }
  };

  const handleRecordButtonClick = (phraseKey: string) => {
    if (isRecording === phraseKey) {
      stopRecording();
    } else {
      startRecording(phraseKey);
    }
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Bumblebee's Voice Training</h1>
        <p className="text-muted-foreground">Admin dashboard for managing and monitoring voice data collection.</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold mb-4">Training Progress Stats</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Phrases</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalPhrases}</div>
              <p className="text-xs text-muted-foreground">Across all languages</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedPhrases.length}</div>
               <p className="text-xs text-muted-foreground">Unique phrases recorded</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">N/A</div>
              <p className="text-xs text-muted-foreground">To be calculated</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Languages</CardTitle>
              <Languages className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{languages.length}</div>
               <p className="text-xs text-muted-foreground">Configured for training</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-8">
         <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
            <h2 className="text-xl font-semibold">Keyword Training</h2>
             <div className="w-full sm:w-auto">
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Select Language" />
                    </SelectTrigger>
                    <SelectContent>
                        {languages.map(lang => (
                            <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>

        <Card>
            <CardContent className="p-4">
                <ul className="space-y-3">
                    {trainingData[selectedLanguage].map((phrase) => {
                        const isDone = completedPhrases.includes(`${selectedLanguage}-${phrase.key}`);
                        const isCurrentRecording = isRecording === phrase.key;

                        return (
                            <li key={phrase.key} className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 rounded-lg bg-muted/50">
                                <p className="font-mono text-sm sm:text-base text-foreground text-center sm:text-left">{phrase.text}</p>
                                <div className="flex items-center gap-3">
                                    {isDone && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                                    <Button 
                                        onClick={() => handleRecordButtonClick(phrase.key)}
                                        disabled={isLoading || (isRecording !== null && !isCurrentRecording)}
                                        size="sm"
                                        variant={isCurrentRecording ? 'destructive' : 'outline'}
                                        className="w-32"
                                    >
                                        {isLoading && isCurrentRecording ? (
                                           <>
                                            <Square className="mr-2 h-4 w-4 animate-pulse" />
                                            Saving...
                                           </>
                                        ) : isCurrentRecording ? (
                                            <>
                                                <Square className="mr-2 h-4 w-4 animate-pulse" />
                                                Stop
                                            </>
                                        ) : (
                                           <>
                                            <Mic className="mr-2 h-4 w-4" />
                                            Record
                                           </>
                                        )}
                                    </Button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
        </Card>
      </section>
    </div>
  );
}
