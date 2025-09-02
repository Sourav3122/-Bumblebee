
"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Bot, LoaderCircle, AudioLines, SendHorizontal, Trash2, UserCog } from "lucide-react";

import { ChatMessage } from "@/components/chat-message";
import { BumblebeeLogo } from "@/components/icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@/lib/types";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { HealthcareDoodles } from "@/components/healthcare-doodles";
import { useSpeech } from "@/hooks/use-speech";
import { getAiTextResponse, getAiSpeechResponse } from "./actions";
import Link from "next/link";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en-US');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const { isListening, transcript, finalTranscript, startListening, stopListening, isSpeechSupported } = useSpeech(currentLanguage);
  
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalTranscript]);
  
  const handleAudioEnd = () => {
    if (isVoiceMode) {
      startListening();
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.addEventListener('ended', handleAudioEnd);
      return () => {
        audio.removeEventListener('ended', handleAudioEnd);
      };
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVoiceMode, startListening, audioRef]);

  const handleSendMessage = async (messageContent: string) => {
    const trimmedInput = messageContent.trim();
    if (!trimmedInput || isLoading) return;

    const newMessage: Message = { id: Date.now().toString(), role: "user", content: trimmedInput };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await getAiTextResponse(trimmedInput, messages);
      
      if(response.language) {
        setCurrentLanguage(response.language);
      }

      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: response.text,
        language: response.language,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (isVoiceMode && response.text) {
        const speechResponse = await getAiSpeechResponse(response.text, response.language);
        if (speechResponse.media) {
          const audio = audioRef.current;
          if (audio) {
            audio.src = speechResponse.media;
            audio.play().catch(console.error);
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
    const newVoiceMode = !isVoiceMode;
    setIsVoiceMode(newVoiceMode);

    if (newVoiceMode) {
      startListening();
    } else if (isListening) {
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
               <Tooltip>
                <TooltipTrigger asChild>
                   <Button asChild variant="ghost" size="icon">
                    <Link href="/admin">
                      <UserCog />
                       <span className="sr-only">Admin Panel</span>
                    </Link>
                   </Button>
                </TooltipTrigger>
                <TooltipContent>Admin Panel</TooltipContent>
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
                        <li>Understanding your symptoms</li>
                        <li>General health questions</li>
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
                         <Button 
                          type="button" 
                          size="icon" 
                          variant={isVoiceMode || isListening ? 'secondary' : 'ghost'} 
                          onClick={handleMicClick} 
                          className="h-10 w-10 rounded-full"
                          >
                          <AudioLines />
                          <span className="sr-only">{isVoiceMode ? 'Deactivate voice mode' : 'Activate voice mode'}</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{isVoiceMode ? 'Deactivate voice mode' : 'Activate voice mode'}</TooltipContent>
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
