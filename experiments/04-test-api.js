import 'dotenv/config';
import * as fs from 'node:fs';
import { POST } from '../api/analyze-pet.js';

// Test 1: Bad input (prompt-injection attempt in `vibe` + invalid mimeType)
const badReq = new Request('http://localhost/api/analyze-pet', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageBase64: fs.readFileSync('images/cat_with_glass.jpg').toString('base64'),
    mimeType: 'image/jpg',
    vibe: 'lazy',
  }),
});

const badRes = await POST(badReq);
console.log('--- TEST 1: INVALID INPUT ---');
console.log('Status:', badRes.status);
console.log(JSON.stringify(await badRes.json(), null, 2));

// Test 2: Real pet photo
const imageBase64 = fs
  .readFileSync('images/Winking_Golden_Retriever_in_Sunlit_Park.png')
  .toString('base64');

const goodReq = new Request('http://localhost/api/analyze-pet', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageBase64,
    mimeType: 'image/png',
    vibe: 'sarcastic',
  }),
});

const goodRes = await POST(goodReq);
console.log('\n--- TEST 2: VALID PET PHOTO ---');
console.log('Status:', goodRes.status);
console.log(JSON.stringify(await goodRes.json(), null, 2));