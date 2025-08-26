"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Bot, Mic, MicOff, SendHorizontal, Trash2, User, Volume2, VolumeX, LoaderCircle } from "lucide-react";

import { getAiResponse } from "@/app/actions";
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

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [isHandsFreeMode, setIsHandsFreeMode] = useState(false);

  const { toast } = useToast();
  const { isListening, transcript, startListening, stopListening, speak, isSpeechSupported } = useSpeech();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const prevTranscriptRef = useRef("");

  useEffect(() => {
    setIsMounted(true);
    const soundOn = localStorage.getItem("bumblebee-sound-on");
    if (soundOn) {
      setIsSoundOn(JSON.parse(soundOn));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("bumblebee-sound-on", JSON.stringify(isSoundOn));
  }, [isSoundOn]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    // If we are in hands-free mode, not listening, and the transcript has changed,
    // it means the user has finished speaking.
    if (isHandsFreeMode && !isListening && transcript && transcript !== prevTranscriptRef.current) {
        handleSendMessage(transcript);
    }
    prevTranscriptRef.current = transcript;
  }, [isListening, transcript, isHandsFreeMode]);

  const handleSendMessage = async (messageContent: string) => {
    const trimmedInput = messageContent.trim();
    if (!trimmedInput || isLoading) return;

    const newMessage: Message = { id: Date.now().toString(), role: "user", content: trimmedInput };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const aiResponse = await getAiResponse(trimmedInput);
      const assistantMessage: Message = { id: Date.now().toString(), role: "assistant", content: aiResponse.answer };
      setMessages((prev) => [...prev, assistantMessage]);

      if (isSoundOn) {
        speak(aiResponse.answer, () => {
          if (isHandsFreeMode) {
            startListening();
          }
        });
      } else if (isHandsFreeMode) {
        startListening();
      }
    } catch (error) {
      console.error("Failed to get AI response:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to get a response. Please try again.",
      });
      if(isHandsFreeMode) {
        startListening();
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isListening) {
      stopListening();
    }
    handleSendMessage(input);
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
    const nextIsListening = !isListening;
    setIsHandsFreeMode(nextIsListening);
    if (nextIsListening) {
      startListening();
    } else {
      stopListening();
    }
  };

  if (!isMounted) {
    return null;
  }

  return (
     <div className="flex min-h-screen items-center justify-center bg-muted/20">
      <TooltipProvider delayDuration={0}>
        <div className="flex h-[90vh] w-full max-w-3xl flex-col rounded-lg border bg-card shadow-2xl">
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 md:px-6">
            <div className="flex items-center gap-2">
              <BumblebeeLogo className="h-8 w-8 text-primary" />
              <h1 className="font-headline text-xl font-semibold tracking-tight">Bumblebee</h1>
            </div>
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => setIsSoundOn(!isSoundOn)}>
                    {isSoundOn ? <Volume2 /> : <VolumeX />}
                    <span className="sr-only">{isSoundOn ? "Mute" : "Unmute"}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isSoundOn ? "Mute" : "Unmute"}</TooltipContent>
              </Tooltip>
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

          <main className="flex-1 overflow-hidden">
            <ScrollArea className="h-full" ref={scrollAreaRef}>
              <div className="mx-auto max-w-3xl space-y-8 p-4 md:p-6">
                {messages.length > 0 ? (
                  messages.map((message) => <ChatMessage key={message.id} message={message} />)
                ) : (
                  <div className="flex flex-col items-center justify-center pt-20 text-center">
                    <Bot className="mb-4 h-16 w-16 text-muted-foreground" />
                    <h2 className="text-2xl font-semibold">How can I help you today?</h2>
                    <p className="mt-2 text-muted-foreground">Ask me anything about your health. You can type or use the microphone.</p>
                  </div>
                )}
                {isLoading && (
                    <div className="flex items-center gap-3 pl-4 pt-2">
                      <Avatar>
                        <AvatarFallback>
                          <Bot className="h-6 w-6" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <LoaderCircle className="h-5 w-5 animate-spin" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  )}
              </div>
            </ScrollArea>
          </main>

          <footer className="border-t">
            <div className="mx-auto max-w-3xl p-4">
              <form onSubmit={handleSubmit} className="relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a health-related question..."
                  className="min-h-[60px] resize-none pr-28"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
                <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button type="button" variant="ghost" size="icon" onClick={toggleListening} className={isListening ? 'text-destructive' : ''}>
                        {isListening ? <MicOff /> : <Mic />}
                        <span className="sr-only">{isListening ? "Stop listening" : "Start listening"}</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{isListening ? "Stop listening" : "Start listening"}</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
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
