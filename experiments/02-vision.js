import 'dotenv/config';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({});

// Pass image path and optional vibe from the terminal:
const imagePath = process.argv[2];
const vibe = process.argv[3] || 'dramatic';

if (!imagePath) {
  console.error('Usage: node experiments/02-vision.js images/your-pet.jpg [vibe]');
  process.exit(1);
}

const mimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const ext = path.extname(imagePath).toLowerCase();
const mimeType = mimeTypes[ext];

if (!mimeType) {
  console.error(`Unsupported file type "${ext}". Use .jpg, .png, or .webp`);
  process.exit(1);
}

const imageBase64 = fs.readFileSync(imagePath).toString('base64');

const start = Date.now();

const interaction = await ai.interactions.create({
  model: process.env.GEMINI_MODEL,
  system_instruction: `You are a witty pet mind-reader.
Look closely at the animal's facial expression, posture, and surroundings in the photo.
Write a short, funny first-person inner monologue (2-3 sentences max) that references at least one specific visual detail you actually see in the photo.`,
  input: [
    { type: 'text', text: `Personality vibe: ${vibe}. What is this pet thinking right now?` },
    { type: 'image', data: imageBase64, mime_type: mimeType },
  ],
  store: false,
  generation_config: {
    thinking_level: 'minimal',
  },
});

const elapsedMs = Date.now() - start;

console.log('--- OUTPUT TEXT ---');
console.log(interaction.output_text);

console.log('\n--- METADATA ---');
console.log('Latency:', `${elapsedMs} ms`);
console.log('Input tokens by modality:', JSON.stringify(interaction.usage.input_tokens_by_modality, null, 2));
console.log('Total tokens:', interaction.usage.total_tokens);