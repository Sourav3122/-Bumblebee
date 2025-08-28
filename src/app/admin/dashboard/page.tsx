"use client";

import { useState } from "react";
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
  Mic,
  Languages,
  CheckCircle,
  BarChart2,
  FileText,
  User,
  LogOut,
  LoaderCircle
} from "lucide-react";
import { BumblebeeLogo } from "@/components/icons";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { cn } from "@/lib/utils";


const trainingData = {
  English: [
    "Check for fever and cough.",
    "Schedule a follow-up appointment.",
    "Take this medication twice a day.",
    "How are you feeling today?",
  ],
  Hindi: [
    "बुखार और खांसी की जाँच करें।",
    "फॉलो-अप अपॉइंटमेंट शेड्यूल करें।",
    "यह दवा दिन में दो बार लें।",
    "आज आप कैसा महसूस कर रहे हैं?",
  ],
  Spanish: [
    "Verifique si tiene fiebre y tos.",
    "Programe una cita de seguimiento.",
    "Tome este medicamento dos veces al día.",
    "¿Cómo se siente hoy?",
  ],
  French: [
    "Vérifiez la fièvre et la toux.",
    "Planifiez un rendez-vous de suivi.",
    "Prenez ce médicament deux fois par jour.",
    "Comment vous sentez-vous aujourd'hui?",
  ],
  "Haitian Creole": [
    "Tcheke pou lafyèv ak tous.",
    "Pwograme yon randevou swivi.",
    "Pran medikaman sa a de fwa pa jou.",
    "Kijan ou santi ou jodi a?",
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

export default function AdminDashboardPage() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("English");
  const [recordings, setRecordings] = useState<Record<string, Record<string, boolean>>>({});
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const { toast } = useToast();

  const handleRecord = (phrase: string) => {
    setIsRecording(phrase);
    toast({
      title: "Recording Started",
      description: `Please say: "${phrase}"`,
    });
    // Simulate recording
    setTimeout(() => {
      setIsRecording(null);
      setRecordings((prev) => ({
        ...prev,
        [selectedLanguage]: {
          ...prev[selectedLanguage],
          [phrase]: true,
        },
      }));
      toast({
        title: "Recording Saved",
        description: `Your recording for "${phrase}" has been saved.`,
      });
    }, 3000);
  };

  const completedPhrases = Object.keys(recordings[selectedLanguage] || {}).length;
  const totalPhrases = trainingData[selectedLanguage].length;
  const completionPercentage = totalPhrases > 0 ? (completedPhrases / totalPhrases) * 100 : 0;
  const overallAccuracy = analyticsData.reduce((acc, lang) => acc + lang.accuracy, 0) / analyticsData.length;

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
              <LogOut className="mr-2 h-4 w-4" />
              Logout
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
                <div className="text-2xl font-bold">{totalPhrases * Object.keys(trainingData).length}</div>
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
                            <Button
                                size="sm"
                                variant={recordings[selectedLanguage]?.[phrase] ? "secondary" : "default"}
                                onClick={() => handleRecord(phrase)}
                                disabled={!!isRecording}
                            >
                                {isRecording === phrase ? (
                                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                     <Mic className={cn("mr-2 h-4 w-4", recordings[selectedLanguage]?.[phrase] && "text-green-500")} />
                                )}
                               {recordings[selectedLanguage]?.[phrase] ? 'Recorded' : 'Record'}
                            </Button>
                            </div>
                        ))}
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold">Free Training Mode</h4>
                         <div className="mt-2 space-y-2">
                            <Textarea placeholder="Speak freely and then click save..." />
                            <Button disabled>
                                <Mic className="mr-2 h-4 w-4" />
                                Save Recording
                            </Button>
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
