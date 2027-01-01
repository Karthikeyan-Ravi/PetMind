export default function RejectionCard({
  rejectionReason,
  previewUrl,
  onUploadAnother,
}) {
  return (
    <section
      className="rejection-card"
      role="status"
      aria-live="polite"
      aria-label="No pet detected in photo"
    >
      {previewUrl && (
        <div className="rejection-thumb-wrap">
          <img
            src={previewUrl}
            alt="Uploaded photo without a detected pet"
            className="rejection-thumb"
          />
        </div>
      )}

      <div className="rejection-content">
        <span className="rejection-badge">
          <span aria-hidden="true">🕵️</span>
          <span>No Pet Detected</span>
        </span>
        <h2 className="rejection-title">
          Hmm, that doesn&apos;t look like a pet!
        </h2>
        <p className="rejection-reason">
          {rejectionReason ||
            "We couldn't spot an animal in this photo. Upload a picture featuring a real pet so we can read their mind."}
        </p>
        <div className="rejection-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onUploadAnother}
          >
            Upload a Pet Photo
          </button>
        </div>
      </div>
    </section>
  );
}
