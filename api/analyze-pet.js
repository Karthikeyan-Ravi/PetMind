import * as z from 'zod';
import { GoogleGenAI } from '@google/genai';

// 1. Incoming request contract (untrusted client input)
const ALLOWED_VIBES = ['dramatic', 'sarcastic', 'lazy', 'hungry', 'chaotic'];

const requestSchema = z.object({
  imageBase64: z
    .string()
    .min(100, 'Image data is missing or too small.')
    .max(4_200_000, 'Image is too large. Please upload a smaller photo.'),
  mimeType: z.enum(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']),
  vibe: z.enum(ALLOWED_VIBES).default('dramatic'),
});

// 2. Outgoing AI contract (untrusted model output)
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

const responseJsonSchema = z.toJSONSchema(petThoughtSchema);

let aiClient;
function getAI() {
  if (!aiClient) {
    aiClient = new GoogleGenAI({});
  }
  return aiClient;
}

export async function POST(request) {
  if (!process.env.GEMINI_API_KEY) {
    console.error('Missing GEMINI_API_KEY environment variable.');
    return Response.json(
      { error: 'Server configuration error.' },
      { status: 500 }
    );
  }

  // Parse raw JSON body safely
  let rawBody;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      { error: 'Request body must be valid JSON.' },
      { status: 400 }
    );
  }

  // Validate incoming fields before spending any LLM tokens
  const parsedInput = requestSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    return Response.json(
      {
        error: 'Invalid request input.',
        details: parsedInput.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { imageBase64, mimeType, vibe } = parsedInput.data;

  try {
    const ai = getAI();
    const interaction = await ai.interactions.create({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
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
        schema: responseJsonSchema,
      },
      store: false,
      generation_config: {
        thinking_level: 'minimal',
      },
    });

    const result = petThoughtSchema.parse(JSON.parse(interaction.output_text));

    return Response.json(result, { status: 200 });
  } catch (err) {
    console.error('Gemini analyze-pet failed:', err);
    return Response.json(
      { error: 'Could not read your pet’s mind right now. Please try again.' },
      { status: 502 }
    );
  }
}