"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Bot, LoaderCircle, Mic, SendHorizontal, Trash2 } from "lucide-react";

import { getAiTextResponse, getAiSpeechResponse } from "@/app/actions";
import { ChatMessage } from "@/components/chat-message";
import { BumblebeeLogo } from "@/components/icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { HealthcareDoodles } from "@/components/healthcare-doodles";
import { useSpeech } from "@/hooks/use-speech";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isHandsFreeMode, setIsHandsFreeMode] = useState(false);

  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const { isListening, transcript, finalTranscript, startListening, stopListening, isSpeechSupported } = useSpeech('en-US');
  
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  useEffect(() => {
    if (finalTranscript) {
      handleSendMessage(finalTranscript);
    }
  }, [finalTranscript]);
  
  const handleAudioEnded = () => {
    if (isHandsFreeMode) {
      startListening();
    }
  };

  const playAudioAndListen = async (text: string, language: string) => {
    try {
      const speechResponse = await getAiSpeechResponse(text, language);
      if (speechResponse?.audio && audioRef.current) {
        audioRef.current.src = speechResponse.audio;
        await audioRef.current.play();
        // The `handleAudioEnded` function will be called by the `onEnded` event of the audio element
      } else {
        // If audio fails, immediately start listening again in hands-free mode
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to generate audio. Continuing without voice.',
        });
        if (isHandsFreeMode) {
          startListening();
        }
      }
    } catch (error) {
      console.error('Audio playback failed:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An error occurred during audio playback.',
      });
      if (isHandsFreeMode) {
        startListening();
      }
    }
  };


  const handleSendMessage = async (messageContent: string) => {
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
        language: aiResponse.language,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      if (isHandsFreeMode) {
        await playAudioAndListen(aiResponse.answer, aiResponse.language);
      }
    } catch (error) {
      console.error("Failed to get AI response:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to get a response. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  }

  const handleClearHistory = () => {
    setMessages([]);
    toast({
      title: "History Cleared",
      description: "Your chat history has been successfully cleared.",
    });
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const toggleHandsFreeMode = () => {
    setIsHandsFreeMode(prev => {
      const newMode = !prev;
      if (!newMode) {
        if (isListening) stopListening();
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
      }
      toast({
        title: `Hands-free mode ${newMode ? 'activated' : 'deactivated'}`,
        description: newMode ? 'The agent will listen and respond automatically.' : 'Automatic listening and speaking is now off.',
      });
      return newMode;
    });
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
       <audio ref={audioRef} onEnded={handleAudioEnded} />
      <TooltipProvider delayDuration={0}>
        <div className="flex h-[95vh] w-full max-w-3xl flex-col rounded-2xl border bg-card/80 backdrop-blur-sm shadow-xl z-10">
          <header className="flex h-20 shrink-0 items-center justify-between border-b px-6">
            <div className="flex items-center gap-3">
              <BumblebeeLogo className="h-8 w-8" />
              <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">Bumblebee</h1>
            </div>
            <div className="flex items-center gap-1">
              {isSpeechSupported && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant={isHandsFreeMode ? 'secondary' : 'ghost'} size="icon" onClick={toggleHandsFreeMode}>
                      <Mic />
                      <span className="sr-only">Toggle hands-free mode</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Toggle hands-free mode</TooltipContent>
                </Tooltip>
              )}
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
                       <ul className="mt-2 list-inside list-disc space-y-1 text-muted-foreground">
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
                  placeholder="Ask a health-related question..."
                  className="min-h-[64px] resize-none rounded-xl border-2 border-input bg-background/80 p-4 pr-32 shadow-sm focus-visible:ring-primary/40"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
                <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2">
                   {isSpeechSupported && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button type="button" size="icon" variant={isListening ? 'secondary' : 'ghost'} onClick={handleMicClick} className="h-10 w-10 rounded-full">
                          <Mic />
                          <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{isListening ? 'Stop listening' : 'Start listening'}</TooltipContent>
                    </Tooltip>
                  )}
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
