
'use client';

import { useEffect, useState, useRef } from 'react';
import { BarChart, Languages, Mic, FileAudio, CheckCircle, Clock, Save, StopCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  getTrainingData,
  saveRecording,
  saveFreeRecording,
  type TrainingData,
  type Recordings,
} from '@/services/firestore';
import { useToast } from '@/hooks/use-toast';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { BumblebeeLogo } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const languages = [
  { id: 'en', name: 'English' },
  { id: 'hi', name: 'Hindi' },
  { id: 'es', name: 'Spanish' },
  { id: 'fr', name: 'French' },
  { id: 'ht', name: 'Haitian Creole' },
];

export default function AdminDashboardPage() {
  const [trainingData, setTrainingData] = useState<TrainingData | null>(null);
  const [recordings, setRecordings] = useState<Recordings>({});
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [isFreeRecording, setIsFreeRecording] = useState(false);
  const [freeRecordingTime, setFreeRecordingTime] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const freeRecordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function requestMicPermission() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasPermission(true);
        // We don't need to do anything with the stream here, just request permission.
        stream.getTracks().forEach(track => track.stop());
      } catch (err) {
        setHasPermission(false);
        toast({
          variant: 'destructive',
          title: 'Microphone Access Denied',
          description: 'Please enable microphone access in your browser settings to record audio.',
        });
      }
    }
    requestMicPermission();
  }, [toast]);

  useEffect(() => {
    async function fetchData() {
      const data = await getTrainingData();
      setTrainingData(data);
      if (data) {
        setRecordings(data.recordings);
      }
    }
    fetchData();
  }, []);

  const totalPhrases = trainingData
    ? Object.values(trainingData.phrases).reduce((acc, lang) => acc + lang.length, 0)
    : 0;
  const completedPhrases = Object.keys(recordings).length;
  const progress = totalPhrases > 0 ? (completedPhrases / totalPhrases) * 100 : 0;
  const accuracy = 98.7; // Placeholder

  const startRecording = async (identifier: string) => {
    if (!hasPermission) {
       toast({ variant: 'destructive', title: 'Cannot Record', description: 'Microphone access is required.'});
       return;
    }
    if (isRecording || isFreeRecording) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        const audioChunks: Blob[] = [];

        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            // In a real app, we'd upload this blob to a storage service.
            // For now, we just mark it as recorded.
            await saveRecording(identifier, audioBlob);
            setRecordings((prev) => ({ ...prev, [identifier]: true }));
            setIsRecording(null);
            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(identifier);
    } catch (error) {
        console.error("Error starting recording:", error);
        toast({ variant: 'destructive', title: 'Recording Error', description: 'Could not start audio recording.' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && (isRecording || isFreeRecording)) {
      mediaRecorderRef.current.stop();
    }
  };

  const startFreeRecording = async () => {
    if (!hasPermission) {
        toast({ variant: 'destructive', title: 'Cannot Record', description: 'Microphone access is required.' });
        return;
    }
    if (isRecording || isFreeRecording) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        const audioChunks: Blob[] = [];

        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            await saveFreeRecording(audioBlob);
            toast({ title: 'Free Training Saved', description: 'Your free-form recording has been saved.' });
            setIsFreeRecording(false);
            setFreeRecordingTime(0);
            if (freeRecordingTimerRef.current) {
                clearInterval(freeRecordingTimerRef.current);
            }
            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsFreeRecording(true);
        freeRecordingTimerRef.current = setInterval(() => {
            setFreeRecordingTime((prev) => {
                if (prev >= 44) {
                    stopRecording();
                    return 45;
                }
                return prev + 1;
            });
        }, 1000);
    } catch (error) {
        console.error("Error starting free recording:", error);
        toast({ variant: 'destructive', title: 'Recording Error', description: 'Could not start audio recording.' });
    }
  };

  const analyticsData = [
      { name: 'English', accuracy: 99.1 },
      { name: 'Hindi', accuracy: 97.5 },
      { name: 'Spanish', accuracy: 98.2 },
      { name: 'French', accuracy: 98.8 },
      { name: 'Haitian Creole', accuracy: 96.9 },
  ];


  return (
    <div className="flex min-h-screen bg-secondary/40">
      <aside className="w-64 flex-shrink-0 bg-background p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <BumblebeeLogo className="h-8 w-8" />
            <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">Bumblebee</h1>
          </div>
          <nav className="space-y-2">
             <Button variant="ghost" className="w-full justify-start gap-3">
              <BarChart /> Voice Training
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground" disabled>
              <Languages /> Other Menu
            </Button>
          </nav>
        </div>
        <div className="text-xs text-muted-foreground">
            &copy; 2024 Bumblebee AI
        </div>
      </aside>

      <main className="flex-1 p-8">
        <h2 className="text-3xl font-bold mb-8">Bumblebee Voice Training</h2>

        {hasPermission === false && (
            <Alert variant="destructive" className="mb-8">
                <Mic className="h-4 w-4" />
                <AlertTitle>Microphone Access Required</AlertTitle>
                <AlertDescription>
                    This application needs access to your microphone to record training audio. Please enable it in your browser settings and refresh the page.
                </AlertDescription>
            </Alert>
        )}

        <section className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Training Progress Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex flex-col gap-2">
                  <span className="text-sm text-muted-foreground">Total Phrases</span>
                  <span className="text-2xl font-bold">{totalPhrases}</span>
                </div>
                 <div className="flex flex-col gap-2">
                  <span className="text-sm text-muted-foreground">Completed</span>
                  <span className="text-2xl font-bold">{completedPhrases}</span>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-sm text-muted-foreground">Accuracy</span>
                  <span className="text-2xl font-bold">{accuracy}%</span>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-sm text-muted-foreground">Languages</span>
                  <span className="text-2xl font-bold">{languages.length}</span>
                </div>
              </div>
               <div className="mt-6">
                  <Progress value={progress} />
                  <p className="text-sm text-muted-foreground mt-2">{progress.toFixed(1)}% of phrases completed.</p>
               </div>
            </CardContent>
          </Card>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Tabs defaultValue="en">
              <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Keyword Training</CardTitle>
                            <CardDescription>Record yourself saying these phrases to improve model accuracy.</CardDescription>
                        </div>
                        <TabsList>
                            {languages.map(lang => (
                                <TabsTrigger key={lang.id} value={lang.id}>{lang.name}</TabsTrigger>
                            ))}
                        </TabsList>
                    </div>
                </CardHeader>
                <CardContent className="min-h-[400px]">
                    {languages.map(lang => (
                        <TabsContent key={lang.id} value={lang.id}>
                            <ul className="space-y-3">
                                {trainingData?.phrases[lang.id]?.map((phrase, index) => {
                                    const identifier = `${lang.id}-${index}`;
                                    const isDone = recordings[identifier];
                                    return (
                                        <li key={identifier} className="flex items-center justify-between rounded-md border p-3 bg-secondary/30">
                                            <span className="text-foreground">{phrase}</span>
                                            {isDone ? (
                                                <div className="flex items-center gap-2 text-green-500">
                                                    <CheckCircle />
                                                    <span>Recorded</span>
                                                </div>
                                            ) : (
                                                <Button 
                                                  variant="outline" 
                                                  size="sm" 
                                                  onClick={() => isRecording === identifier ? stopRecording() : startRecording(identifier)}
                                                  disabled={hasPermission === false || (isRecording !== null && isRecording !== identifier) || isFreeRecording}
                                                >
                                                  {isRecording === identifier ? <><StopCircle className="mr-2" /> Stop</> : <><Mic className="mr-2" /> Record</>}
                                                </Button>
                                            )}
                                        </li>
                                    )
                                })}
                            </ul>
                        </TabsContent>
                    ))}
                </CardContent>
              </Card>
            </Tabs>
          </div>
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Free Training Mode</CardTitle>
                <CardDescription>Record anything you want for up to 45 seconds.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center space-y-4 pt-4">
                 <button
                    onClick={() => isFreeRecording ? stopRecording() : startFreeRecording()}
                    disabled={hasPermission === false || isRecording !== null}
                    className="w-24 h-24 rounded-full flex items-center justify-center bg-primary/10 text-primary disabled:bg-muted disabled:text-muted-foreground transition-all duration-300 ease-in-out hover:scale-105"
                  >
                   {isFreeRecording ? <StopCircle className="h-12 w-12" /> : <Mic className="h-12 w-12" />}
                </button>
                <div className="w-full text-center">
                    {isFreeRecording && (
                        <div className="space-y-2">
                           <Progress value={(freeRecordingTime / 45) * 100} className="w-full" />
                            <p className="text-sm text-muted-foreground">{freeRecordingTime}s / 45s</p>
                             <Button onClick={stopRecording} size="sm" variant="secondary">
                                <Save className="mr-2" /> Quick Save
                             </Button>
                        </div>
                    )}
                     {!isFreeRecording && <p className="text-sm text-muted-foreground">Click the mic to start recording.</p>}
                </div>
              </CardContent>
            </Card>
            <Card>
               <CardHeader>
                    <CardTitle>Training Analytics</CardTitle>
                    <CardDescription>Model accuracy based on recorded training data.</CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={analyticsData}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`}/>
                            <Bar dataKey="accuracy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </RechartsBarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

    