"use server";

import { intelligentResponse } from "@/ai/flows/intelligent-responses";
import type { IntelligentResponseOutput } from "@/ai/flows/intelligent-responses";

export async function getAiResponse(query: string): Promise<IntelligentResponseOutput> {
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
