export const VIBES = [
  {
    id: 'dramatic',
    label: 'Dramatic',
    emoji: '🎭',
    hint: 'Soap-opera intensity',
  },
  {
    id: 'sarcastic',
    label: 'Sarcastic',
    emoji: '🙄',
    hint: 'Dry, judging commentary',
  },
  {
    id: 'lazy',
    label: 'Lazy',
    emoji: '🛋️',
    hint: 'Zero effort, max naps',
  },
  {
    id: 'hungry',
    label: 'Hungry',
    emoji: '🍖',
    hint: 'Laser-focused on snacks',
  },
  {
    id: 'chaotic',
    label: 'Chaotic',
    emoji: '⚡',
    hint: '3 AM zoomies energy',
  },
];

export const DEFAULT_VIBE = 'dramatic';

export const LOADING_MESSAGES = [
  'Tuning into pet telepathy…',
  'Analyzing ear angles and side-eye…',
  'Translating unspoken treat demands…',
  'Decoding paws, posture, and pure attitude…',
];

export function getVibeMeta(vibeId) {
  return VIBES.find((v) => v.id === vibeId) || VIBES[0];
}
