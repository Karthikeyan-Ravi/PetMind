import { VIBES } from '../constants/vibes.js';

export default function VibeSelector({ selectedVibe, disabled, onSelect }) {
  return (
    <div>
      <div className="section-label">
        <span className="section-label-text" id="vibe-selector-label">
          2. Choose a Vibe
        </span>
      </div>

      <div
        className="vibe-grid"
        role="group"
        aria-labelledby="vibe-selector-label"
      >
        {VIBES.map((vibe) => {
          const isActive = selectedVibe === vibe.id;
          return (
            <button
              key={vibe.id}
              type="button"
              className={`vibe-pill ${isActive ? 'vibe-pill--active' : ''}`}
              aria-pressed={isActive}
              title={vibe.hint}
              disabled={disabled}
              onClick={() => onSelect(vibe.id)}
            >
              <span className="vibe-pill-emoji" aria-hidden="true">
                {vibe.emoji}
              </span>
              <span>{vibe.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
