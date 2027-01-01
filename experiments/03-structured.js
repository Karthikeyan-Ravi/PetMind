import 'dotenv/config';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as z from 'zod';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({});

const imagePath = process.argv[2];
const vibe = process.argv[3] || 'dramatic';

if (!imagePath) {
  console.error('Usage: node experiments/03-structured.js images/your-pet.jpg [vibe]');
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

// 1. Single source of truth: define the output contract with Zod
const petThoughtSchema = z.object({
  is_pet: z
    .boolean()
    .describe('True ONLY if a real animal or pet is clearly visible in the photo. False for people-only photos, objects, screenshots, or landscapes.'),
  detected_animal: z
    .string()
    .describe('Short label of the animal seen (e.g. "Golden Retriever", "Tabby Cat"), or "none" if is_pet is false.'),
  rejection_reason: z
    .string()
    .describe('If is_pet is false, a playful 1-sentence message explaining what was seen instead. Empty string if is_pet is true.'),
  thought: z
    .string()
    .describe('Funny first-person inner monologue (2-3 sentences max) referencing at least one visible detail in the photo. Empty string if is_pet is false.'),
  personality: z
    .string()
    .describe('Short 2-4 word humorous personality archetype (e.g. "Dramatic Attention Seeker"). Empty string if is_pet is false.'),
  mood_label: z
    .string()
    .describe('One or two words describing the dominant mood (e.g. "Hungry", "Unimpressed", "Pure Chaos"). Empty string if is_pet is false.'),
  mood_percent: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe('Intensity of the dominant mood from 0 to 100. Set to 0 if is_pet is false.'),
  advice_to_human: z
    .string()
    .describe('One short, funny piece of advice from the pet to its owner (under 15 words). Empty string if is_pet is false.'),
});

// Convert Zod schema -> standard JSON Schema for Gemini
const jsonSchema = z.toJSONSchema(petThoughtSchema);

const imageBase64 = fs.readFileSync(imagePath).toString('base64');

const start = Date.now();

const interaction = await ai.interactions.create({
  model: process.env.GEMINI_MODEL,
  system_instruction: `You are PetMind, a witty pet mind-reader.
First, check if the photo actually contains a real animal/pet.
- If NO animal is present, set is_pet to false, leave pet fields empty/0, and write a friendly playful rejection_reason.
- If an animal IS present, set is_pet to true and generate a funny inner monologue grounded in visible details from the photo.`,
  input: [
    { type: 'text', text: `Personality vibe: ${vibe}. Analyze this image.` },
    {
      type: 'image',
      data: imageBase64,
      mime_type: mimeType,
      resolution: 'medium',
    },
  ],
  response_format: {
    type: 'text',
    mime_type: 'application/json',
    schema: jsonSchema,
  },
  store: false,
  generation_config: {
    thinking_level: 'minimal',
  },
});

const elapsedMs = Date.now() - start;

// 2. Parse raw JSON string, then validate at our app boundary with Zod
const parsed = petThoughtSchema.parse(JSON.parse(interaction.output_text));

console.log('--- VALIDATED JSON OUTPUT ---');
console.log(JSON.stringify(parsed, null, 2));

console.log('\n--- METADATA ---');
console.log('Latency:', `${elapsedMs} ms`);
console.log('Input tokens by modality:', JSON.stringify(interaction.usage.input_tokens_by_modality, null, 2));
console.log('Total tokens:', interaction.usage.total_tokens);