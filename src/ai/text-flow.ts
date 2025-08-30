
'use server';
/**
 * @fileOverview A chat flow for the healthcare agent.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Message } from '@/lib/types';
import { googleAI } from '@genkit-ai/googleai';

const TextRequestSchema = z.object({
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })
  ),
  query: z.string(),
});

const TextResponseSchema = z.object({
  text: z.string().describe('The response to the user query.'),
  language: z.string().describe('The language of the response, as a BCP-47 code.'),
});

const textPrompt = ai.definePrompt(
  {
    name: 'textPrompt',
    model: googleAI.model('gemini-1.5-flash-latest'),
    input: { schema: TextRequestSchema },
    output: { schema: TextResponseSchema },
    prompt: `
You are a friendly and helpful AI healthcare agent named Bumblebee. 
Your goal is to provide helpful, kind, and safe information for a variety of healthcare-related queries.
You should be able to answer questions about symptoms, provide information on conditions, and give general health advice. 
You are not a doctor and should not provide medical diagnoses. 
If the user seems to be in a medical emergency, you should advise them to call 911 or their local emergency number immediately.
Analyze the user's query and provide a helpful response. Identify the language of your response.

Here is the chat history:
{{#each history}}
- {{role}}: {{content}}
{{/each}}

New query:
{{query}}
`,
  },
);

const FlowInputSchema = z.object({
  query: z.string(),
  history: z.array(z.custom<Message>()),
});

export const textFlow = ai.defineFlow(
  {
    name: 'textFlow',
    inputSchema: FlowInputSchema,
    outputSchema: TextResponseSchema,
  },
  async ({ query, history }) => {
    const response = await textPrompt({
      query,
      history: history.map((m) => ({ role: m.role, content: m.content })),
    });
    return response.output!;
  }
);
