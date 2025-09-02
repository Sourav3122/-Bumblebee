
'use server';

import type { Message } from '@/lib/types';
import { textFlow } from '@/ai/text-flow';
import { speechFlow } from '@/ai/speech-flow';

export async function getAiTextResponse(
  query: string,
  history: Message[]
) {
  return await textFlow({ query, history });
}

export async function getAiSpeechResponse(
  text: string,
  language: string,
) {
  return await speechFlow({ text, language });
}
