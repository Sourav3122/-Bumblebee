"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

type UseSpeechReturn = {
  isListening: boolean;
  transcript: string;
  finalTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  isSpeechSupported: boolean;
};

export const useSpeech = (lang: string = 'en-US'): UseSpeechReturn => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang;
      recognitionRef.current = rec;
    }
  }, [lang]);

  useEffect(() => {
    // Update language if it changes
    if (recognitionRef.current) {
        recognitionRef.current.lang = lang;
    }
  }, [lang]);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition && !isListening) {
      setTranscript('');
      setFinalTranscript('');
      recognition.start();
      setIsListening(true);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  }, [isListening]);

  useEffect(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    const handleResult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscriptResult = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscriptResult += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      setTranscript(interimTranscript);
      
      if(finalTranscriptResult.trim()){
        setFinalTranscript(finalTranscriptResult);
        stopListening();
      }
    };
    
    const handleEnd = () => {
        setIsListening(false);
        setTranscript('');
    };

    recognition.addEventListener('result', handleResult);
    recognition.addEventListener('end', handleEnd);

    return () => {
      recognition.removeEventListener('result', handleResult);
      recognition.removeEventListener('end', handleEnd);
      if (recognition.readyState === 'listening') {
        recognition.abort();
      }
    };
  }, [stopListening]);

  return { 
    isListening, 
    transcript, 
    finalTranscript, 
    startListening, 
    stopListening, 
    isSpeechSupported: !!recognitionRef.current 
  };
};
