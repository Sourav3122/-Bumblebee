"use server";

import { intelligentResponse, type IntelligentResponseOutput } from "@/ai/flows/intelligent-responses";
import { textToSpeech, type TextToSpeechOutput } from "@/ai/flows/text-to-speech";

export async function getAiTextResponse(query: string): Promise<IntelligentResponseOutput> {
  if (!query) {
    return { answer: "Please provide a question.", language: 'en-US' };
  }
  try {
    const response = await intelligentResponse({ query });
    return response;
  } catch (error) {
    console.error("Error getting AI response:", error);
    throw new Error("Failed to get a response from the AI assistant.");
  }
}

export async function getAiAudioResponse(text: string, language: string): Promise<TextToSpeechOutput> {
    if (!text) {
        throw new Error("No text provided for audio generation.");
    }
    try {
        const response = await textToSpeech({ text, language });
        if (!response.audio) {
            throw new Error("Audio generation failed.");
        }
        return response;
    } catch (error) {
        console.error("Error getting AI audio response:", error);
        throw new Error("Failed to get an audio response from the AI assistant.");
    }
}
