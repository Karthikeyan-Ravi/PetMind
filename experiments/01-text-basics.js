import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

// Reads GEMINI_API_KEY automatically from process.env
const ai = new GoogleGenAI({});

const start = Date.now();

const interaction = await ai.interactions.create({
  model: process.env.GEMINI_MODEL,
  input: 'Write a 2-sentence dramatic inner monologue of a cat staring at a half-empty food bowl at 5AM.',
  store: false,
  generation_config: {
    thinking_level: 'minimal',
  },
});

const elapsedMs = Date.now() - start;

console.log('--- OUTPUT TEXT ---');
console.log(interaction.output_text);

console.log('\n--- METADATA ---');
console.log('Status:', interaction.status);
console.log('Latency:', `${elapsedMs} ms`);
console.log('Usage:', JSON.stringify(interaction.usage, null, 2));