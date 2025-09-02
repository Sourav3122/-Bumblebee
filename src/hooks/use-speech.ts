
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

type UseSpeechReturn = {
  isListening: boolean;
  transcript: string;
  finalTranscript: string;
  isSpeaking: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  isSpeechSupported: boolean;
};

// Simple VAD (Voice Activity Detection)
const useSimpleVAD = (stream: MediaStream | null) => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

    const stopVAD = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
        }
        if (sourceRef.current) {
            sourceRef.current.disconnect();
            sourceRef.current = null;
        }
         if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
        }
        setIsSpeaking(false);
    }, []);

    const startVAD = useCallback(() => {
        if (!stream || !stream.active) return;
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioContextRef.current = audioContext;

        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.8;
        analyserRef.current = analyser;

        const source = audioContext.createMediaStreamSource(stream);
        sourceRef.current = source;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let speakingStartTime: number | null = null;
        const MIN_SILENCE_DURATION = 1000; // 1 second of silence to stop
        const SPEAKING_THRESHOLD = 20; // Sensitivity to detect speech

        const detect = () => {
            analyser.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

            if (average > SPEAKING_THRESHOLD) {
                if (!isSpeaking) setIsSpeaking(true);
                if (silenceTimerRef.current) {
                    clearTimeout(silenceTimerRef.current);
                    silenceTimerRef.current = null;
                }
                speakingStartTime = speakingStartTime || Date.now();
            } else {
                if (isSpeaking) {
                     if (!silenceTimerRef.current) {
                        silenceTimerRef.current = setTimeout(() => {
                            setIsSpeaking(false);
                            speakingStartTime = null;
                        }, MIN_SILENCE_DURATION);
                    }
                }
            }
            animationFrameRef.current = requestAnimationFrame(detect);
        };
        detect();

    }, [stream, isSpeaking]);


    useEffect(() => {
        return () => {
            stopVAD();
        };
    }, [stopVAD]);

    return { isSpeaking, startVAD, stopVAD };
};


export const useSpeech = (lang: string = 'en-US'): UseSpeechReturn => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const { isSpeaking, startVAD, stopVAD } = useSimpleVAD(mediaStream);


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
    if (recognitionRef.current) {
        recognitionRef.current.lang = lang;
    }
  }, [lang]);
  
  const resetTranscript = useCallback(() => {
    setTranscript('');
    setFinalTranscript('');
  }, []);

  const startListening = useCallback(async () => {
    const recognition = recognitionRef.current;
    if (recognition && !isListening) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setMediaStream(stream);
        resetTranscript();
        recognition.start();
        setIsListening(true);
      } catch (error) {
        console.error("Error getting media stream for speech recognition:", error);
      }
    }
  }, [isListening, resetTranscript]);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
      mediaStream?.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
  }, [isListening, mediaStream]);
  
  // Effect to manage VAD based on listening state
  useEffect(() => {
    if(isListening && mediaStream) {
        startVAD();
    } else {
        stopVAD();
    }
  }, [isListening, mediaStream, startVAD, stopVAD]);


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
        setFinalTranscript((prev) => prev + " " + finalTranscriptResult);
      }
    };
    
    const handleEnd = () => {
       if (isListening) {
         setIsListening(false);
       }
    };

    recognition.addEventListener('result', handleResult);
    recognition.addEventListener('end', handleEnd);

    return () => {
      recognition.removeEventListener('result', handleResult);
      recognition.removeEventListener('end', handleEnd);
    };
  }, [isListening]);

  return { 
    isListening, 
    transcript, 
    finalTranscript,
    isSpeaking,
    startListening, 
    stopListening, 
    resetTranscript,
    isSpeechSupported: !!recognitionRef.current 
  };
};


    