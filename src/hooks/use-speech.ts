"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';

type UseSpeechReturn = {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  isSpeechSupported: boolean;
};

export const useSpeech = (lang: string = 'en-US'): UseSpeechReturn => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const recognition = useMemo(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang;
      return rec;
    }
    return null;
  }, [lang]);

  const startListening = useCallback(() => {
    if (recognition && !isListening) {
      setTranscript('');
      recognition.start();
      setIsListening(true);
    }
  }, [recognition, isListening]);

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  }, [recognition, isListening]);

  useEffect(() => {
    if (!recognition) return;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setTranscript(finalTranscript);
      }
    };
    
    recognition.onspeechend = () => {
        recognition?.stop();
    }

    recognition.onend = () => {
        setIsListening(false);
    };

    return () => {
      if(recognition){
        recognition.abort();
        recognition.onresult = null;
        recognition.onend = null;
        recognition.onspeechend = null;
      }
    };
  }, [recognition]);

  return { isListening, transcript, startListening, stopListening, isSpeechSupported: !!recognition };
};
