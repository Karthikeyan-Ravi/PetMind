import { useEffect, useRef, useState } from "react";
import "./App.css";
import { DEFAULT_VIBE, VIBES } from "./constants/vibes.js";
import { compressImage } from "./utils/compressImage.js";
import UploadZone from "./components/UploadZone.jsx";
import VibeSelector from "./components/VibeSelector.jsx";
import LoadingState from "./components/LoadingState.jsx";
import ResultCard from "./components/ResultCard.jsx";
import RejectionCard from "./components/RejectionCard.jsx";

function formatApiError(payload, status) {
  const baseMessage =
    (payload && typeof payload.error === "string" && payload.error.trim()) ||
    `Request failed with status ${status}. Please try again.`;

  if (payload?.details && typeof payload.details === "object") {
    const firstDetail = Object.values(payload.details)
      .flat()
      .find((msg) => typeof msg === "string" && msg.trim().length > 0);
    if (firstDetail) {
      return `${baseMessage} ${firstDetail}`;
    }
  }

  return baseMessage;
}

export default function App() {
  const [imageData, setImageData] = useState(null);
  const [fileName, setFileName] = useState("");
  const [vibe, setVibe] = useState(DEFAULT_VIBE);
  const [analyzedVibe, setAnalyzedVibe] = useState(DEFAULT_VIBE);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleFileSelect = async (file) => {
    abortControllerRef.current?.abort();
    setError(null);
    setResult(null);
    setIsCompressing(true);

    try {
      const compressed = await compressImage(file);
      setImageData(compressed);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not process that image. Please try another photo.",
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleClearPhoto = () => {
    abortControllerRef.current?.abort();
    setImageData(null);
    setFileName("");
    setResult(null);
    setError(null);
    setIsLoading(false);
  };

  const analyzePet = async (targetVibe = vibe) => {
    if (!imageData || isCompressing) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setVibe(targetVibe);
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze-pet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: imageData.imageBase64,
          mimeType: imageData.mimeType,
          vibe: targetVibe,
        }),
        signal: controller.signal,
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (response.status === 429) {
        setResult(null);
        setError("Whoa, slow down! Too many mind-reads in a minute — please wait 60 seconds and try again.");
        return;
      }

      if (!response.ok) {
        setResult(null);
        setError(formatApiError(payload, response.status));
        return;
      }

      if (!payload || typeof payload.is_pet !== "boolean") {
        setResult(null);
        setError(
          "Received an unexpected response from the server. Please try again.",
        );
        return;
      }

      setResult(payload);
      setAnalyzedVibe(targetVibe);
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }
      setResult(null);
      setError(
        "Could not reach PetMind right now. Check your connection and try again.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    analyzePet(vibe);
  };

  const handleTryAnotherVibe = () => {
    const currentIndex = VIBES.findIndex((item) => item.id === analyzedVibe);
    const nextVibe = VIBES[(currentIndex + 1) % VIBES.length];
    analyzePet(nextVibe.id);
  };

  const handleUploadAnotherFromRejection = () => {
    fileInputRef.current?.click();
  };

  const canSubmit = Boolean(imageData) && !isCompressing && !isLoading;

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div className="brand-pill">
            <span aria-hidden="true">🐾</span>
            <span>AI Pet Mind Reader</span>
          </div>
          <h1 className="app-title">
            Pet<span className="app-title-accent">Mind</span>
          </h1>
          <p className="app-subtitle">
            Upload a photo, pick a personality vibe, and find out what your pet
            is secretly thinking.
          </p>
        </header>

        <main
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          <form className="composer-card" onSubmit={handleSubmit} noValidate>
            <UploadZone
              imageData={imageData}
              fileName={fileName}
              isCompressing={isCompressing}
              disabled={isLoading}
              onFileSelect={handleFileSelect}
              onClear={handleClearPhoto}
              inputRef={fileInputRef}
            />

            <VibeSelector
              selectedVibe={vibe}
              disabled={isLoading}
              onSelect={setVibe}
            />

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!canSubmit}
            >
              <span aria-hidden="true">{isLoading ? "🔮" : "🧠"}</span>
              <span>
                {isLoading ? "Reading Your Pet's Mind…" : "Read My Pet's Mind"}
              </span>
            </button>
          </form>

          {error && (
            <div className="error-alert" role="alert">
              <div className="error-alert-content">
                <span aria-hidden="true">⚠️</span>
                <div>
                  <p className="error-alert-title">Something went wrong</p>
                  <p className="error-alert-msg">{error}</p>
                </div>
              </div>
              <button
                type="button"
                className="error-dismiss"
                aria-label="Dismiss error"
                onClick={() => setError(null)}
              >
                ×
              </button>
            </div>
          )}

          {isLoading && <LoadingState vibe={vibe} />}

          {!isLoading && result && result.is_pet && imageData && (
            <ResultCard
              result={result}
              previewUrl={imageData.previewUrl}
              activeVibe={analyzedVibe}
              isLoading={isLoading}
              onTryVibe={(nextVibeId) => analyzePet(nextVibeId)}
              onTryAnotherVibe={handleTryAnotherVibe}
            />
          )}

          {!isLoading && result && !result.is_pet && (
            <RejectionCard
              rejectionReason={result.rejection_reason}
              previewUrl={imageData?.previewUrl}
              onUploadAnother={handleUploadAnotherFromRejection}
            />
          )}
        </main>

        <footer className="app-footer">
          Photos are resized locally in your browser before analysis.
        </footer>
      </div>
    </div>
  );
}
