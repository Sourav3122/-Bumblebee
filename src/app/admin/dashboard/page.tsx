'use client';

import { useEffect, useState, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from '@/components/ui/progress';
import { Mic, Square, CheckCircle, LoaderCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getTrainingData, saveRecording } from '@/services/firestore';
import type { TrainingData, Language, Phrase } from '@/services/firestore';
import { BumblebeeLogo } from '@/components/icons';
import { ThemeSwitcher } from '@/components/theme-switcher';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import { db } from '@/lib/firebase';
import { enableIndexedDbPersistence } from 'firebase/firestore';

const languageNames: { [key in Language]: string } = {
  en: 'English',
  hi: 'Hindi',
  es: 'Spanish',
  fr: 'French',
  ht: 'Haitian Creole',
};

let persistenceEnabled = false;

export default function AdminDashboardPage() {
  const [trainingData, setTrainingData] = useState<TrainingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecording, setIsRecording] = useState<string | null>(null); // phrase.id or 'free'
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    async function initialize() {
      setIsLoading(true);
      if (!persistenceEnabled) {
        try {
          await enableIndexedDbPersistence(db);
          persistenceEnabled = true;
          console.log("Firestore persistence enabled.");
        } catch (err: any) {
          if (err.code === 'failed-precondition') {
            console.warn('Firestore persistence failed: Multiple tabs open. This is a normal behavior.');
          } else if (err.code === 'unimplemented') {
            console.warn('Firestore persistence failed: Browser does not support it.');
          } else {
            console.error("Firestore persistence error:", err);
          }
        }
      }
      
      try {
        const data = await getTrainingData();
        setTrainingData(data);
      } catch (error) {
        console.error("Error loading training data:", error);
        toast({
          variant: 'destructive',
          title: 'Data Error',
          description: 'Failed to load training data. Please refresh the page.',
        });
      } finally {
        setIsLoading(false);
      }
    }
    
    initialize();
  }, [toast]);

  const handleStartRecording = (phraseId: string) => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];
        
        mediaRecorder.ondataavailable = event => {
          audioChunksRef.current.push(event.data);
        };
        
        mediaRecorder.onstop = async () => {
          setIsUploading(phraseId);
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          try {
            const currentPhrase = trainingData?.phrases.find(p => p.id === phraseId);
            const isFreeform = phraseId === 'free';
            const phraseText = isFreeform ? 'free_form' : currentPhrase?.text || '';
            const language = isFreeform ? 'en' : currentPhrase?.language || 'en';

            await saveRecording(audioBlob, language, phraseText, phraseId);
            
            if (!isFreeform) {
              setTrainingData(prevData => {
                if (!prevData) return null;
                const newPhrases = prevData.phrases.map(p => p.id === phraseId ? { ...p, recorded: true } : p);
                return { ...prevData, phrases: newPhrases };
              });
            }

            toast({
              title: 'Recording Saved',
              description: 'Your recording has been successfully saved.',
            });
            
          } catch (error) {
            console.error("Error saving recording:", error);
            toast({
              variant: 'destructive',
              title: 'Upload Failed',
              description: 'There was an error saving your recording.',
            });
          } finally {
            setIsUploading(null);
            stream.getTracks().forEach(track => track.stop());
          }
        };

        mediaRecorder.start();
        setIsRecording(phraseId);
      })
      .catch(error => {
        console.error("Error accessing microphone:", error);
        toast({
          variant: 'destructive',
          title: 'Microphone Error',
          description: 'Could not access the microphone. Please check your browser permissions.',
        });
      });
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(null);
    }
  };

  const calculateProgress = () => {
    if (!trainingData) return { total: 0, completed: 0, accuracy: 0, languages: [], analytics: [] };
    
    const total = trainingData.phrases.length;
    const completed = trainingData.phrases.filter(p => p.recorded).length;
    const accuracy = total > 0 ? (completed / total) * 100 : 0;

    const languages = Object.keys(languageNames) as Language[];
    const analytics = languages.map(lang => {
      const langPhrases = trainingData.phrases.filter(p => p.language === lang);
      const langTotal = langPhrases.length;
      const langCompleted = langPhrases.filter(p => p.recorded).length;
      const langAccuracy = langTotal > 0 ? (langCompleted / langTotal) * 100 : 0;
      return {
        name: languageNames[lang],
        'Accuracy': parseFloat(langAccuracy.toFixed(1)),
      };
    });

    return { total, completed, accuracy, languages, analytics };
  };

  const { total, completed, accuracy, languages, analytics } = calculateProgress();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
       <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <div className="flex items-center gap-3">
             <BumblebeeLogo className="h-8 w-8" />
             <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">Bumblebee</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeSwitcher />
             <Button variant="ghost" size="icon" asChild>
                <Link href="/">
                  <Shield />
                  <span className="sr-only">Chat</span>
                </Link>
              </Button>
          </div>
        </header>
      <main className="flex-1 space-y-8 p-4 md:p-8">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Bumblebee Voice Training</h2>
            <p className="text-muted-foreground">
              Help train the AI by recording your voice for the phrases below.
            </p>
          </div>
        </div>

        {/* Training Progress Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Phrases</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completed}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{accuracy.toFixed(1)}%</div>
              <Progress value={accuracy} className="mt-2 h-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{languages.length}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Keyword Training Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Keyword Training</CardTitle>
                <CardDescription>Select a language and record the phrases.</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="en">
                  <TabsList>
                    {languages.map(lang => (
                      <TabsTrigger key={lang} value={lang}>{languageNames[lang]}</TabsTrigger>
                    ))}
                  </TabsList>
                  {languages.map(lang => (
                    <TabsContent key={lang} value={lang} className="mt-4 space-y-4">
                      {trainingData?.phrases.filter(p => p.language === lang).map(phrase => (
                        <div key={phrase.id} className="flex items-center justify-between rounded-lg border p-3">
                          <p className="flex-1 text-sm">{phrase.text}</p>
                          <div className="flex items-center gap-3">
                             {phrase.recorded && <CheckCircle className="h-5 w-5 text-green-500" />}
                             {isUploading === phrase.id && <LoaderCircle className="h-5 w-5 animate-spin" />}
                             
                             {isRecording === phrase.id ? (
                                <Button variant="destructive" size="icon" onClick={handleStopRecording}>
                                  <Square className="h-5 w-5" />
                                </Button>
                             ) : (
                                <Button 
                                  variant="outline" 
                                  size="icon" 
                                  onClick={() => handleStartRecording(phrase.id)}
                                  disabled={!!isRecording || !!isUploading}
                                >
                                  <Mic className="h-5 w-5" />
                                </Button>
                             )}
                          </div>
                        </div>
                      ))}
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Training Analytics & Free Training */}
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Free Training Mode</CardTitle>
                <CardDescription>Record any speech to help improve the model.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center gap-4">
                  <p className="text-center text-sm text-muted-foreground">
                    Click the button to start recording your own phrases.
                  </p>
                  {isUploading === 'free' && <LoaderCircle className="h-8 w-8 animate-spin text-primary" />}
                   {isRecording === 'free' ? (
                      <Button variant="destructive" size="lg" onClick={handleStopRecording} className="w-full">
                        <Square className="mr-2 h-5 w-5" />
                        Stop Recording
                      </Button>
                   ) : (
                      <Button variant="default" size="lg" onClick={() => handleStartRecording('free')} disabled={!!isRecording || !!isUploading} className="w-full">
                        <Mic className="mr-2 h-5 w-5" />
                        Start Free Recording
                      </Button>
                   )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Training Analytics</CardTitle>
                <CardDescription>Accuracy by language.</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={analytics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis unit="%" />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="Accuracy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
