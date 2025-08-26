'use server';

/**
 * @fileOverview An AI agent that provides intelligent responses to health-related questions.
 *
 * - intelligentResponse - A function that handles the health-related question and provides an answer.
 * - IntelligentResponseInput - The input type for the intelligentResponse function.
 * - IntelligentResponseOutput - The return type for the intelligentResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntelligentResponseInputSchema = z.object({
  query: z.string().describe('The health-related question asked by the user.'),
});
export type IntelligentResponseInput = z.infer<typeof IntelligentResponseInputSchema>;

const IntelligentResponseOutputSchema = z.object({
  answer: z.string().describe('The answer to the health-related question.'),
  language: z.string().describe('The BCP-47 language code of the answer (e.g., "en-US", "hi-IN", "es-ES", "fr-FR", "ht-HT").'),
});
export type IntelligentResponseOutput = z.infer<typeof IntelligentResponseOutputSchema>;

export async function intelligentResponse(input: IntelligentResponseInput): Promise<IntelligentResponseOutput> {
  return intelligentResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'intelligentResponsePrompt',
  input: {schema: IntelligentResponseInputSchema},
  output: {schema: z.object({
    answer: z.string().describe('The answer to the health-related question, phrased clearly for text-to-speech conversion.'),
    language: z.string().describe('The BCP-47 language code of the answer (e.g., "en-US", "hi-IN", "es-ES", "fr-FR", "ht-HT").'),
  })},
  prompt: `You are a healthcare assistant that provides answers to health-related questions. Provide accurate, guideline-based information based on the query. 
First, identify the language of the query. Your answer must be in the same language as the query. 
The supported languages are English, Hindi, Spanish, French, and Haitian Creole. 
You must identify the most appropriate BCP-47 language code for your answer.
IMPORTANT: Your response must be phrased in a clear, simple, and direct manner that is suitable for text-to-speech (TTS) conversion. Avoid complex sentences, jargon, and abbreviations where possible.

Query: {{{query}}}`,
});

const intelligentResponseFlow = ai.defineFlow(
  {
    name: 'intelligentResponseFlow',
    inputSchema: IntelligentResponseInputSchema,
    outputSchema: IntelligentResponseOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    
    if (!output) {
      throw new Error('No text output');
    }

    return output;
  }
);
