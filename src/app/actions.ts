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
    // Potentially re-throw or return a structured error object
    throw new Error("Failed to get a response from the AI assistant.");
  }
}

export async function getAiAudioResponse(text: string, language: string): Promise<TextToSpeechOutput> {
    if (!text) {
        // Return an empty response instead of throwing, so the client can handle it.
        return { audio: undefined };
    }
    try {
        const response = await textToSpeech({ text, language });
        return response;
    } catch (error) {
        console.error("Error getting AI audio response:", error);
        // Return an empty response instead of throwing.
        return { audio: undefined };
    }
}
