# 🐾 PetMind

A multimodal AI web application that analyzes pet photos and generates structured, humorous "inner monologues" grounded in visible details from the image.

**Live Demo:** https://pet-mind-eight.vercel.app/

## Why I Built This

Rather than treating an LLM like an unconstrained chatbot, PetMind is a sandbox for integrating a multimodal model as a **typed, guarded microservice**—covering structured JSON contracts, token/latency optimization, client-side media preprocessing, and edge rate limiting.

## Architecture

Browser (React 19 + Vite)
  └─ <canvas> resize & JPEG compression (max 1024px, ~0.82 quality)
       │
       ▼ POST /api/analyze-pet
Vercel Edge WAF (Fixed Window: 10 req / 60s / IP → HTTP 429)
       │
       ▼
Vercel Serverless Function (api/analyze-pet.js)
  ├─ Input validation (Zod): MIME allowlist, enum-locked vibe, 4.2M Base64 char cap (~3 MB)
  ├─ Gemini Interactions API (@google/genai, gemini-3.5-flash-lite, resolution: 'medium')
  └─ Output validation (Zod v4 + z.toJSONSchema() constrained decoding)