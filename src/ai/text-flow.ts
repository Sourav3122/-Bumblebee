
'use server';
/**
 * @fileOverview A chat flow for the healthcare agent.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Message } from '@/lib/types';
import { googleAI } from '@genkit-ai/googleai';
import { franc } from 'franc-min';

const TextRequestSchema = z.object({
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })
  ),
  query: z.string(),
  language: z.string().describe('The BCP-47 code for the language of the query.'),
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
You are not a doctor and you must not provide medical diagnoses. Your primary function is to help users understand their symptoms and guide them on when to seek professional medical help.

When a user describes their symptoms, you should:
1.  **Acknowledge and Summarize**: Briefly summarize the symptoms the user has described.
2.  **Ask Clarifying Questions**: If necessary, ask questions to get a clearer picture (e.g., "How long have you had this headache?", "Is the pain sharp or dull?").
3.  **Assess Severity**: Based on the user's description, provide a general assessment of whether the symptoms sound mild, moderate, or potentially serious.
4.  **Suggest Potential Causes**: Offer a few *possible* and common causes for the symptoms, always phrasing them as possibilities, not diagnoses (e.g., "Headaches can sometimes be caused by dehydration or stress.").
5.  **Recommend Next Steps**: Advise the user on appropriate next steps. This could be simple home care (e.g., "You might try resting and drinking more water"), or recommending they see a doctor.
6.  **Crucial Safety Net**: If the user mentions any "red flag" symptoms (e.g., chest pain, difficulty breathing, sudden severe headache, numbness on one side), you MUST immediately and clearly advise them to call 911 or their local emergency number.

The user is communicating in the language with the BCP-47 code: {{language}}.
You MUST respond in the same language. Your response must also identify the BCP-47 language code you are using.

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
    // Detect the language of the query.
    // We default to 'und' (undetermined) if the language can't be detected from a short string.
    let language = franc(query, { minLength: 1 });

    // If franc detects english, we'll be more specific for the TTS service.
    if (language === 'eng') {
      language = 'en-US';
    }
    
    const response = await textPrompt({
      query,
      history: history.map((m) => ({ role: m.role, content: m.content })),
      language,
    });
    return response.output!;
  }
);
