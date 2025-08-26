'use server';

/**
 * @fileOverview A text-to-speech AI agent.
 *
 * - textToSpeech - A function that handles the text-to-speech conversion.
 * - TextToSpeechInput - The input type for the textToSpeech function.
 * - TextToSpeechOutput - The return type for the textToSpeech function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const TextToSpeechInputSchema = z.object({
  text: z.string().describe('The text to convert to speech.'),
  language: z
    .string()
    .describe(
      'The BCP-47 language code of the text (e.g., "en-US", "hi-IN", "es-ES", "fr-FR", "ht-HT").'
    ),
});
export type TextToSpeechInput = z.infer<typeof TextToSpeechInputSchema>;

const TextToSpeechOutputSchema = z.object({
  audio: z.string().describe('The base64 encoded audio data in WAV format.'),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;

export async function textToSpeech(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  return textToSpeechFlow(input);
}

const textToSpeechFlow = ai.defineFlow(
  {
    name: 'textToSpeechFlow',
    inputSchema: TextToSpeechInputSchema,
    outputSchema: TextToSpeechOutputSchema,
  },
  async ({text, language}) => {
    // 1. Proactive Input Validation
    if (!text.trim()) {
      throw new Error('Input text cannot be empty.');
    }

    try {
      // 2. AI Model Call with Correct Configuration
      const {media} = await ai.generate({
        model: 'googleai/gemini-2.5-flash-preview-tts',
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {voiceName: 'Algenib'},
            },
            // Fallback to 'en-US' if language is not provided or invalid
            languageCode: language || 'en-US',
          },
        },
        prompt: text,
      });

      // 3. Rigorous Response Validation
      if (!media || !media.url) {
        throw new Error('No media returned from TTS model.');
      }

      // 4. Secure Audio Conversion
      try {
        const audioBuffer = Buffer.from(media.url.substring(media.url.indexOf(',') + 1), 'base64');

        if (audioBuffer.length === 0) {
          throw new Error('Received empty audio buffer from model.');
        }
        
        const wavAudio = await toWav(audioBuffer);

        // 5. Verify Final Output
        if (!wavAudio) {
          throw new Error('Failed to convert audio to WAV format.');
        }
        
        return {audio: 'data:audio/wav;base64,' + wavAudio};
      } catch (conversionError: any) {
        console.error('Error during audio conversion:', conversionError);
        throw new Error(`Failed to process audio data: ${conversionError.message}`);
      }
    } catch (error: any) {
      console.error('Error in textToSpeechFlow:', error);
      // Re-throw a user-friendly error
      throw new Error(`Failed to generate audio from AI model: ${error.message}`);
    }
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const writer = new wav.Writer({
        channels,
        sampleRate: rate,
        bitDepth: sampleWidth * 8,
      });

      const bufs: Buffer[] = [];
      writer.on('error', (err) => {
        // Reject the promise on writer error
        reject(new Error(`WAV writer error: ${err.message}`));
      });
      writer.on('data', (d) => bufs.push(d));
      writer.on('end', () => {
        const result = Buffer.concat(bufs).toString('base64');
        if (!result) {
            // Reject if the result is empty, indicating a failure
            reject(new Error('WAV conversion resulted in empty output.'));
        }
        resolve(result);
      });

      writer.write(pcmData);
      writer.end();
    } catch (e: any) {
      reject(new Error(`Error initializing WAV writer: ${e.message}`));
    }
  });
}
