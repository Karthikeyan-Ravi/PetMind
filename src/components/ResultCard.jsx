import { getVibeMeta, VIBES } from '../constants/vibes.js';

export default function ResultCard({
  result,
  previewUrl,
  activeVibe,
  isLoading,
  onTryVibe,
  onTryAnotherVibe,
}) {
  const vibeMeta = getVibeMeta(activeVibe);
  const moodPercent = Math.min(100, Math.max(0, Number(result.mood_percent) || 0));

  return (
    <article className="result-card" aria-label="Pet mind-reading result">
      <div className="result-grid">
        <div className="result-photo-pane">
          <img
            src={previewUrl}
            alt={result.detected_animal || 'Analyzed pet'}
            className="result-photo"
          />
          <div className="result-photo-badges">
            <span className="animal-badge">
              <span aria-hidden="true">🐾</span>
              <span>{result.detected_animal}</span>
            </span>
            <span className="vibe-badge-overlay">
              <span aria-hidden="true">{vibeMeta.emoji}</span>
              <span>{vibeMeta.label}</span>
            </span>
          </div>
        </div>

        <div className="result-body">
          <div className="result-top-row">
            <span className="personality-tag">
              <span aria-hidden="true">✨</span>
              <span>{result.personality}</span>
            </span>
          </div>

          <blockquote className="thought-bubble">
            <span className="thought-quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <p className="thought-text">{result.thought}</p>
          </blockquote>

          <div className="mood-section">
            <div className="mood-header">
              <span className="mood-label-group">
                <span>Mood:</span>
                <span className="mood-label-value">{result.mood_label}</span>
              </span>
              <span className="mood-percent">{moodPercent}%</span>
            </div>
            <div
              className="mood-track"
              role="progressbar"
              aria-label={`Mood intensity for ${result.mood_label}`}
              aria-valuenow={moodPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="mood-fill"
                style={{ width: `${moodPercent}%` }}
              />
            </div>
          </div>

          <div className="advice-box">
            <span className="advice-icon" aria-hidden="true">
              💡
            </span>
            <div>
              <span className="advice-label">Advice to Human</span>
              <p className="advice-text">{result.advice_to_human}</p>
            </div>
          </div>
        </div>
      </div>

      <footer className="result-footer">
        <button
          type="button"
          className="btn btn-accent-outline"
          disabled={isLoading}
          onClick={onTryAnotherVibe}
        >
          <span aria-hidden="true">🎲</span>
          <span>Try Another Vibe</span>
        </button>

        <div className="quick-vibes" role="group" aria-label="Switch vibe directly">
          {VIBES.map((vibe) => (
            <button
              key={vibe.id}
              type="button"
              className={`quick-vibe-chip ${
                activeVibe === vibe.id ? 'quick-vibe-chip--active' : ''
              }`}
              disabled={isLoading}
              aria-pressed={activeVibe === vibe.id}
              onClick={() => onTryVibe(vibe.id)}
            >
              <span aria-hidden="true">{vibe.emoji}</span>
              <span>{vibe.label}</span>
            </button>
          ))}
        </div>
      </footer>
    </article>
  );
}
