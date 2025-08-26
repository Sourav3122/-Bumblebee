"use client";

import type { FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, LoaderCircle, Mic, MicOff, SendHorizontal, Trash2 } from "lucide-react";

import { getAiTextResponse, getAiAudioResponse } from "@/app/actions";
import { ChatMessage } from "@/components/chat-message";
import { BumblebeeLogo } from "@/components/icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSpeech } from "@/hooks/use-speech";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { HealthcareDoodles } from "@/components/healthcare-doodles";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isHandsFreeMode, setIsHandsFreeMode] = useState(false);
  const [currentLang, setCurrentLang] = useState('en-US');

  const { toast } = useToast();
  const { isListening, transcript, startListening, stopListening, isSpeechSupported } = useSpeech(currentLang);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const prevTranscriptRef = useRef("");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  useEffect(() => {
    if (transcript && isListening) {
      setInput(transcript);
    }
  }, [transcript, isListening]);

  const speak = useCallback((audio: string, onEnd?: () => void) => {
    if (audioRef.current && audio) {
      audioRef.current.src = audio;
      audioRef.current.play().catch((e) => {
         console.error("Error playing audio:", e);
         toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to play audio response.",
         });
         onEnd?.();
      });

      audioRef.current.onended = () => {
        onEnd?.();
      };
      audioRef.current.onerror = () => {
        console.error("Audio playback error.");
        toast({
            variant: "destructive",
            title: "Error",
            description: "An error occurred during audio playback.",
        });
        onEnd?.();
      }
    } else {
        onEnd?.();
    }
  }, [toast]);

  const handleSendMessage = useCallback(
    async (messageContent: string) => {
      const trimmedInput = messageContent.trim();
      if (!trimmedInput || isLoading) return;

      const newMessage: Message = { id: Date.now().toString(), role: "user", content: trimmedInput };
      setMessages((prev) => [...prev, newMessage]);
      setInput("");
      setIsLoading(true);

      try {
        const aiResponse = await getAiTextResponse(trimmedInput);
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: "assistant",
          content: aiResponse.answer,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        
        if (aiResponse.language) {
          setCurrentLang(aiResponse.language);
        }

        if (isHandsFreeMode) {
          try {
            const audioResponse = await getAiAudioResponse(aiResponse.answer, aiResponse.language);
            if (audioResponse?.audio) {
              speak(audioResponse.audio, () => {
                if (isHandsFreeMode) {
                  startListening();
                }
              });
            } else {
              toast({
                  variant: "destructive",
                  title: "Audio Error",
                  description: "Failed to generate audio for the response.",
              });
              if (isHandsFreeMode) {
                startListening();
              }
            }
          } catch (audioError) {
             console.error("Failed to get AI audio response:", audioError);
            toast({
              variant: "destructive",
              title: "Audio Error",
              description: "Failed to generate audio. Please try again.",
            });
            if (isHandsFreeMode) {
              startListening();
            }
          }
        }
      } catch (error) {
        console.error("Failed to get AI response:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to get a response. Please try again.",
        });
         if (isHandsFreeMode) {
          startListening();
        }
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, isHandsFreeMode, speak, startListening, toast]
  );
  
  useEffect(() => {
    if (isHandsFreeMode && !isListening && transcript && transcript !== prevTranscriptRef.current) {
        stopListening();
        handleSendMessage(transcript);
    }
    prevTranscriptRef.current = transcript;
  }, [isListening, transcript, isHandsFreeMode, handleSendMessage, stopListening]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
     if (isHandsFreeMode) {
      if (isListening) {
        stopListening();
        if(input.trim()) {
            handleSendMessage(input);
        } else {
            startListening();
        }
      }
    } else {
      handleSendMessage(input);
    }
  }

  const handleClearHistory = () => {
    setMessages([]);
    toast({
      title: "History Cleared",
      description: "Your chat history has been successfully cleared.",
    });
  };
  
  const toggleListening = () => {
    if (!isSpeechSupported) {
      toast({
        variant: "destructive",
        title: "Unsupported Browser",
        description: "Voice recognition is not supported in your browser.",
      });
      return;
    }
    
    const nextIsHandsFreeMode = !isHandsFreeMode;
    setIsHandsFreeMode(nextIsHandsFreeMode);

    if (nextIsHandsFreeMode) {
      startListening();
    } else {
      stopListening();
    }
  };

  if (!isMounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
     <div className="relative flex min-h-screen items-center justify-center bg-background p-4 overflow-hidden">
       <HealthcareDoodles />
       <audio ref={audioRef} className="hidden" />
      <TooltipProvider delayDuration={0}>
        <div className="flex h-[95vh] w-full max-w-3xl flex-col rounded-2xl border bg-card/80 backdrop-blur-sm shadow-xl z-10">
          <header className="flex h-20 shrink-0 items-center justify-between border-b px-6">
            <div className="flex items-center gap-3">
              <BumblebeeLogo className="h-8 w-8" />
              <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">Bumblebee</h1>
            </div>
            <div className="flex items-center gap-1">
              <ThemeSwitcher />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={handleClearHistory} disabled={messages.length === 0}>
                    <Trash2 />
                    <span className="sr-only">Clear history</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Clear history</TooltipContent>
              </Tooltip>
            </div>
          </header>

          <main className="flex flex-1 flex-col overflow-hidden">
            <ScrollArea className="flex-1" ref={scrollAreaRef}>
              <div className="mx-auto max-w-3xl space-y-8 p-6">
                {messages.length > 0 ? (
                  messages.map((message) => <ChatMessage key={message.id} message={message} />)
                ) : (
                  <div className="flex flex-col items-center justify-center pt-20 text-center">
                    <BumblebeeLogo className="mb-6 h-20 w-20" />
                    <h2 className="text-3xl font-semibold text-foreground">Greetings! I'm Bumblebee, your trusted AI health companion. How may I assist you today?</h2>
                    <div className="mt-4 max-w-md text-left">
                      <p className="font-medium text-foreground/80">I can help you with:</p>
                      <ul className="mt-2 list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Symptom Analysis</li>
                        <li>Appointment Booking</li>
                      </ul>
                    </div>
                  </div>
                )}
                {isLoading && (
                    <div className="flex items-start gap-4 pl-2 pt-2">
                      <Avatar className="h-9 w-9 border">
                        <AvatarFallback className="bg-primary/10">
                          <BumblebeeLogo className="h-5 w-5 text-primary" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-center gap-2 text-muted-foreground pt-2">
                        <LoaderCircle className="h-5 w-5 animate-spin" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  )}
              </div>
            </ScrollArea>
          </main>

          <footer className="border-t bg-card/80">
            <div className="p-4 md:p-6">
              <form onSubmit={handleSubmit} className="relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isListening ? "Listening..." : "Ask a health-related question..."}
                  className="min-h-[64px] resize-none rounded-xl border-2 border-input bg-background/80 p-4 pr-32 shadow-sm focus-visible:ring-primary/40"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  disabled={isHandsFreeMode && isListening}
                />
                <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button type="button" size="icon" onClick={toggleListening} className={cn('h-10 w-10 rounded-full', isHandsFreeMode ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-secondary text-secondary-foreground')}>
                        {isHandsFreeMode ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        <span className="sr-only">{isHandsFreeMode ? "Stop hands-free mode" : "Start hands-free mode"}</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{isHandsFreeMode ? "Stop hands-free mode" : "Start hands-free mode"}</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button type="submit" size="icon" disabled={!input.trim() || isLoading} className="h-10 w-10 rounded-full">
                        <SendHorizontal />
                        <span className="sr-only">Send message</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Send message</TooltipContent>
                  </Tooltip>
                </div>
              </form>
            </div>
          </footer>
        </div>
      </TooltipProvider>
    </div>
  );
}