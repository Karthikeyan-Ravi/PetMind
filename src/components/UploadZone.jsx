import { useRef, useState } from 'react';
import { formatSizeKB } from '../utils/compressImage.js';

export default function UploadZone({
  imageData,
  fileName,
  isCompressing,
  disabled,
  onFileSelect,
  onClear,
  inputRef: externalInputRef,
}) {
  const internalInputRef = useRef(null);
  const fileInputRef = externalInputRef || internalInputRef;
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (disabled || isCompressing) return;
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      onFileSelect(file);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled && !isCompressing) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled || isCompressing) return;

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleDropzoneKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  const savingsPercent =
    imageData && imageData.originalSizeKB > imageData.compressedSizeKB
      ? Math.round(
          ((imageData.originalSizeKB - imageData.compressedSizeKB) /
            imageData.originalSizeKB) *
            100
        )
      : 0;

  return (
    <div>
      <div className="section-label">
        <span className="section-label-text">1. Pet Photo</span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Upload pet photo"
        disabled={disabled || isCompressing}
        onChange={handleFileInputChange}
      />

      {!imageData ? (
        <div
          role="button"
          tabIndex={disabled || isCompressing ? -1 : 0}
          aria-disabled={disabled || isCompressing}
          aria-label="Upload a pet photo by clicking or dragging and dropping"
          className={[
            'dropzone',
            isDragging ? 'dropzone--dragging' : '',
            disabled || isCompressing ? 'dropzone--disabled' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={openFilePicker}
          onKeyDown={handleDropzoneKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="dropzone-icon" aria-hidden="true">
            {isCompressing ? '✨' : '📸'}
          </div>
          <p className="dropzone-title">
            {isCompressing
              ? 'Optimizing your photo…'
              : isDragging
                ? 'Drop your pet photo here'
                : 'Drag & drop a pet photo, or click to browse'}
          </p>
          <p className="dropzone-hint">
            Supports JPEG, PNG, or WebP · Automatically resized &amp; compressed locally
          </p>
        </div>
      ) : (
        <div
          className={`preview-box ${isDragging ? 'dropzone--dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="preview-media-row">
            <div className="preview-thumb-wrap">
              <img
                src={imageData.previewUrl}
                alt="Selected pet preview"
                className="preview-thumb"
              />
            </div>

            <div className="preview-meta">
              <p className="preview-filename" title={fileName}>
                {fileName || 'Pet photo ready'}
              </p>

              <span
                className="size-pill"
                aria-label={`Compressed from ${formatSizeKB(imageData.originalSizeKB)} to ${formatSizeKB(imageData.compressedSizeKB)}`}
              >
                <span aria-hidden="true">⚡</span>
                <span>
                  {formatSizeKB(imageData.originalSizeKB)} →{' '}
                  {formatSizeKB(imageData.compressedSizeKB)}
                </span>
                {savingsPercent >= 5 && (
                  <span className="size-pill-saved">({savingsPercent}% smaller)</span>
                )}
              </span>

              <div className="preview-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={openFilePicker}
                  disabled={disabled || isCompressing}
                >
                  Change photo
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onClear}
                  disabled={disabled || isCompressing}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
