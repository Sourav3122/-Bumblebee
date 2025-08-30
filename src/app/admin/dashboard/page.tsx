
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  AudioLines,
  Languages,
  CheckCircle,
  BarChart2,
  FileText,
  User,
  LogOut,
  LoaderCircle,
  Save,
  ArrowLeft,
  Download,
  StopCircle,
} from "lucide-react";
import { BumblebeeLogo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getRecordings, saveRecording, saveFreeRecording } from "@/services/firestore";
import { enableFirestorePersistence } from "@/lib/firebase";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const trainingData = {
  English: [
    "Check for fever and cough.",
    "Schedule a follow-up appointment.",
    "Take this medication twice a day.",
    "How are you feeling today?",
    "What are your symptoms?",
    "Do you have any allergies?",
    "We need to run some tests.",
    "Please lie down on the examination table.",
    "Your blood pressure is normal.",
    "Follow up with me in a week.",
  ],
  Hindi: [
    "बुखार और खांसी की जाँच करें।",
    "फॉलो-अप अपॉइंटमेंट शेड्यूल करें।",
    "यह दवा दिन में दो बार लें।",
    "आज आप कैसा महसूस कर रहे हैं?",
    "आपके लक्षण क्या हैं?",
    "क्या आपको कोई एलर्जी है?",
    "हमें कुछ परीक्षण करने की आवश्यकता है।",
    "कृपया परीक्षण मेज पर लेट जाएं।",
    "आपका रक्तचाप सामान्य है।",
    "एक सप्ताह में मेरे साथ फॉलो-अप करें।",
  ],
  Spanish: [
    "Verifique si tiene fiebre y tos.",
    "Programe una cita de seguimiento.",
    "Tome este medicamento dos veces al día.",
    "¿Cómo se siente hoy?",
    "¿Cuáles son sus síntomas?",
    "¿Tiene alguna alergia?",
    "Necesitamos hacer algunas pruebas.",
    "Por favor, acuéstese en la camilla de examen.",
    "Su presión arterial es normal.",
    "Haga un seguimiento conmigo en una semana.",
  ],
  French: [
    "Vérifiez la fièvre et la toux.",
    "Planifiez un rendez-vous de suivi.",
    "Prenez ce médicament deux fois par jour.",
    "Comment vous sentez-vous aujourd'hui?",
    "Quels sont vos symptômes?",
    "Avez-vous des allergies?",
    "Nous devons faire quelques tests.",
    "Veuillez vous allonger sur la table d'examen.",
    "Votre tension artérielle est normale.",
    "Faites un suivi avec moi dans une semaine.",
  ],
  "Haitian Creole": [
    "Tcheke pou lafyèv ak tous.",
    "Pwograme yon randevou swivi.",
    "Pran medikaman sa a de fwa pa jou.",
    "Kijan ou santi ou jodi a?",
    "Ki sentòm ou yo?",
    "Èske ou gen nenpòt alèji?",
    "Nou bezwen fè kèk tès.",
    "Tanpri, kouche sou tab egzamen an.",
    "Tansyon ou nòmal.",
    "Swiv avè m nan yon semèn.",
  ],
};

const analyticsData = [
  { name: "English", accuracy: 92 },
  { name: "Hindi", accuracy: 88 },
  { name: "Spanish", accuracy: 85 },
  { name: "French", accuracy: 82 },
  { name: "Haitian Creole", accuracy: 78 },
];

type Language = keyof typeof trainingData;
type Recordings = Record<string, Record<string, boolean | string>>;

export default function AdminDashboardPage() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("English");
  const [recordings, setRecordings] = useState<Recordings>({});
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [isFreeRecording, setIsFreeRecording] = useState(false);
  const [freeRecordingTime, setFreeRecordingTime] = useState(0);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const initialize = async () => {
      await enableFirestorePersistence();
      try {
        const data = await getRecordings();
        setRecordings(data);
      } catch (error) {
        console.error("Failed to load initial recordings:", error);
      }
    };
    
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        setHasMicPermission(true);
      })
      .catch(err => {
        setHasMicPermission(false);
        console.error("Mic access denied:", err);
        toast({
            variant: "destructive",
            title: "Microphone Access Denied",
            description: "Please enable microphone permissions in your browser to record audio.",
        });
      });
      
    initialize();
  }, [toast]);
  
  const startRecording = useCallback(async (identifier: string, isFreeMode = false) => {
    if (!hasMicPermission) {
         toast({
            variant: "destructive",
            title: "Microphone Required",
            description: "Cannot start recording without microphone access.",
        });
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };
        
        mediaRecorderRef.current.stream.getTracks().forEach(track => {
            track.onended = () => {
                // Handle cases where the user revokes permission mid-recording
                setIsRecording(null);
                setIsFreeRecording(false);
            };
        });

        mediaRecorderRef.current.start();
        
        if (isFreeMode) {
          setIsFreeRecording(true);
        } else {
          setIsRecording(identifier);
        }

    } catch (error) {
        console.error("Error starting recording:", error);
        toast({
            variant: "destructive",
            title: "Recording Error",
            description: "Could not start audio recording.",
        });
    }
  }, [hasMicPermission, toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      // Stop all media tracks to release the microphone
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  }, []);

   useEffect(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    
    const handleStop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const currentPhrase = isRecording; // Capture the state at the time the effect runs
        const isFreeModeActive = isFreeRecording;

        if (audioBlob.size === 0) {
            console.warn("Empty recording, not saving.");
            return;
        }
        
        try {
            toast({ title: "Uploading...", description: "Your recording is being uploaded." });
            let audioUrl = '';

            if (isFreeModeActive) {
                audioUrl = await saveFreeRecording(selectedLanguage, audioBlob);
                // Free recordings don't update the specific phrase UI, so no optimistic update needed here.
                // You might want to add them to a separate list if you display them.
            } else if (currentPhrase) {
                audioUrl = await saveRecording(selectedLanguage, currentPhrase, audioBlob);
                // Optimistically update the UI to feel instantaneous
                setRecordings(prev => ({
                  ...prev,
                  [selectedLanguage]: {
                    ...prev[selectedLanguage],
                    [currentPhrase]: audioUrl,
                  }
                }));
            }
            toast({ title: "Recording Saved!", description: "Your recording has been successfully uploaded and saved."});
        } catch (error) {
            console.error("Error saving recording:", error);
            toast({ variant: "destructive", title: "Upload Failed", description: "Could not save your recording." });
        } finally {
            setIsRecording(null);
            setIsFreeRecording(false);
        }
    };
    
    recorder.addEventListener("stop", handleStop);

    // Cleanup: remove the event listener when the component unmounts or dependencies change
    return () => {
        recorder.removeEventListener("stop", handleStop);
    };

   }, [isRecording, isFreeRecording, selectedLanguage, toast]);
  
   useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isFreeRecording && freeRecordingTime < 45) {
      timer = setTimeout(() => setFreeRecordingTime(prev => prev + 1), 1000);
    } else if (isFreeRecording && freeRecordingTime >= 45) {
      stopRecording();
    }
    return () => clearTimeout(timer);
  }, [isFreeRecording, freeRecordingTime, stopRecording]);

  const handleFreeRecordStart = () => {
    startRecording("free_recording", true);
    setFreeRecordingTime(0);
    toast({
        title: "Free Training Started",
        description: "Recording for 45 seconds... Speak freely.",
    });
  };

  const handleFreeRecordStop = () => {
    if (isFreeRecording) {
      stopRecording();
    }
  };
  
  const handleDownloadData = async () => {
    const dataToDownload = [];
    const headers = ["Language", "Phrase", "Recorded"];
    dataToDownload.push(headers.join(","));
    
    const dbRecordings = await getRecordings();

    for (const lang in trainingData) {
      const language = lang as Language;
      trainingData[language].forEach(phrase => {
        const isRecorded = dbRecordings[language]?.[phrase] ? "Yes" : "No";
        const escapedPhrase = `"${phrase.replace(/"/g, '""')}"`;
        dataToDownload.push([language, escapedPhrase, isRecorded].join(","));
      });
    }

    const csvContent = "data:text/csv;charset=utf-8," + dataToDownload.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "bumblebee_training_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Download Started",
      description: "Your training data is being downloaded.",
    });
  };


  const completedPhrases = Object.keys(recordings[selectedLanguage] || {}).filter(key => !key.startsWith("free_recording_")).length;
  const totalPhrases = trainingData[selectedLanguage].length;
  const completionPercentage = totalPhrases > 0 ? (completedPhrases / totalPhrases) * 100 : 0;
  
  const allPhrasesCount = Object.values(trainingData).reduce((sum, phrases) => sum + phrases.length, 0);
  
  const overallAccuracy = analyticsData.reduce((acc, lang) => acc + lang.accuracy, 0) / analyticsData.length;
  
  const recordingProgress = isFreeRecording ? (freeRecordingTime / 45) * 100 : 0;

  return (
    <div className="flex min-h-screen bg-secondary/40">
      <aside className="w-64 flex-shrink-0 bg-background p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <BumblebeeLogo className="h-10 w-10" />
            <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
              Bumblebee
            </h1>
          </div>
          <nav className="flex flex-col gap-2">
            <Button variant="secondary" className="justify-start">
              <BarChart2 className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
             <Button variant="ghost" className="justify-start" onClick={handleDownloadData}>
              <Download className="mr-2 h-4 w-4" />
              Download Data
            </Button>
          </nav>
        </div>
        <div className="flex flex-col gap-2">
           <Card>
            <CardHeader className="p-4 flex-row items-center gap-4">
              <User className="h-10 w-10 rounded-full bg-primary/10 text-primary p-2"/>
              <div>
                <CardTitle className="text-base">Admin User</CardTitle>
                <CardDescription className="text-xs">admin@gmail.com</CardDescription>
              </div>
            </CardHeader>
          </Card>
          <Button variant="ghost" className="justify-start" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Agent
            </Link>
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-foreground">
            Admin Dashboard
          </h2>
          <p className="text-muted-foreground">
            Welcome back, Admin! Manage your voice training here.
          </p>
        </header>

        <section className="mb-8">
          <h3 className="text-2xl font-semibold mb-4">Training Progress Stats</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Phrases</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{allPhrasesCount}</div>
                <p className="text-xs text-muted-foreground">Across all languages</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completionPercentage.toFixed(0)}%</div>
                <p className="text-xs text-muted-foreground">{completedPhrases} of {totalPhrases} for {selectedLanguage}</p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                <BarChart2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overallAccuracy.toFixed(1)}%</div>
                 <p className="text-xs text-muted-foreground">Average across languages</p>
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
                <Card>
                  <CardHeader>
                    <CardTitle>Bumblebee Voice Training</CardTitle>
                    <CardDescription>
                      Select a language and record the phrases to improve the AI's accuracy.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {hasMicPermission === false && (
                        <Alert variant="destructive">
                            <AlertTitle>Microphone Access Required</AlertTitle>
                            <AlertDescription>
                                Please grant microphone access in your browser settings to record audio.
                            </AlertDescription>
                        </Alert>
                    )}
                    <div>
                      <h4 className="font-semibold mb-2">Language Selection</h4>
                      <Select
                        value={selectedLanguage}
                        onValueChange={(value: Language) => setSelectedLanguage(value)}
                      >
                        <SelectTrigger className="w-full md:w-1/2">
                          <SelectValue placeholder="Select a language" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(trainingData).map((lang) => (
                            <SelectItem key={lang} value={lang}>
                              {lang}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-4">
                        <h4 className="font-semibold">Keyword Training</h4>
                        <div className="max-h-72 overflow-y-auto pr-4 space-y-3">
                        {trainingData[selectedLanguage].map((phrase) => (
                            <div key={phrase} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                            <p className="text-sm">{phrase}</p>
                            {isRecording === phrase ? (
                                <Button size="sm" variant="destructive" onClick={() => stopRecording()}>
                                    <StopCircle className="mr-2 h-4 w-4" />
                                    Stop
                                </Button>
                            ) : (
                                <Button
                                    size="sm"
                                    variant={recordings[selectedLanguage]?.[phrase] ? "secondary" : "default"}
                                    onClick={() => startRecording(phrase)}
                                    disabled={isRecording !== null || isFreeRecording || !hasMicPermission}
                                >
                                    <AudioLines className={cn("mr-2 h-4 w-4", recordings[selectedLanguage]?.[phrase] && "text-green-500")} />
                                    {recordings[selectedLanguage]?.[phrase] ? 'Recorded' : 'Record'}
                                </Button>
                            )}
                            </div>
                        ))}
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold">Free Training Mode</h4>
                         <div className="mt-2 flex flex-col items-center justify-center space-y-4 rounded-lg border-2 border-dashed border-muted-foreground/30 p-8 text-center">
                            <p className="text-sm text-muted-foreground">
                                {isFreeRecording
                                ? `Speak freely... ${45 - freeRecordingTime}s remaining`
                                : "Click the mic to start a 45-second free recording session."}
                            </p>
                            <div className="relative">
                                <Button 
                                    size="icon" 
                                    className="h-20 w-20 rounded-full"
                                    onClick={isFreeRecording ? handleFreeRecordStop : handleFreeRecordStart}
                                    disabled={isRecording !== null || !hasMicPermission}
                                >
                                    {isFreeRecording ? (
                                        <StopCircle className="h-8 w-8" />
                                    ) : (
                                        <AudioLines className="h-8 w-8" />
                                    )}
                                </Button>
                                {isFreeRecording && (
                                     <svg className="absolute inset-0 h-full w-full" viewBox="0 0 36 36">
                                        <circle
                                            className="text-primary/20"
                                            strokeWidth="4"
                                            stroke="currentColor"
                                            fill="transparent"
                                            r="16"
                                            cx="18"
                                            cy="18"
                                        />
                                        <circle
                                            className="text-primary"
                                            strokeWidth="4"
                                            strokeDasharray={`${recordingProgress}, 100`}
                                            strokeLinecap="round"
                                            stroke="currentColor"
                                            fill="transparent"
                                            r="16"
                                            cx="18"
                                            cy="18"
                                            transform="rotate(-90 18 18)"
                                        />
                                    </svg>
                                )}
                            </div>
                         </div>
                    </div>
                  </CardContent>
                </Card>
            </div>
            <div>
                 <Card>
                    <CardHeader>
                        <CardTitle>Training Analytics</CardTitle>
                        <CardDescription>Accuracy by language</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={analyticsData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="accuracy" fill="hsl(var(--primary))" />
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

    