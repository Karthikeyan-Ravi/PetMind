import { useEffect, useState } from 'react';
import { getVibeMeta, LOADING_MESSAGES } from '../constants/vibes.js';

export default function LoadingState({ vibe }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const vibeMeta = getVibeMeta(vibe);

  useEffect(() => {
    setMessageIndex(0);
    const intervalId = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1700);

    return () => clearInterval(intervalId);
  }, [vibe]);

  return (
    <section
      className="loading-card"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="loading-orb" aria-hidden="true">
        <span>{vibeMeta.emoji}</span>
      </div>
      <h2 className="loading-title">Reading your pet&apos;s mind…</h2>
      <p className="loading-subtitle">{LOADING_MESSAGES[messageIndex]}</p>
    </section>
  );
}
