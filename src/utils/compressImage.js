const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.82;
const BASE64_PREFIX = 'data:image/jpeg;base64,';

/**
 * Formats a kilobyte count into a clean human-readable label (e.g., "2.6 MB" or "140 KB").
 */
export function formatSizeKB(sizeKB) {
  if (sizeKB >= 1024) {
    return `${(sizeKB / 1024).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(sizeKB))} KB`;
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read that image file. Please try another photo.'));
    };

    img.src = objectUrl;
  });
}

async function decodeImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement if createImageBitmap fails on an edge case
    }
  }

  const img = await loadImageElement(file);
  return {
    source: img,
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
    cleanup: () => {},
  };
}

function estimateBase64Bytes(base64) {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

/**
 * Validates and compresses a browser image File via an offscreen canvas.
 * Resizes so the longest side is at most 1024px (no upscaling) and exports JPEG @ 0.82 quality.
 */
export async function compressImage(file) {
  if (!file || !(file instanceof Blob)) {
    throw new Error('Please select a valid image file.');
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported file format. Please upload a JPEG, PNG, or WebP photo.');
  }

  const decoded = await decodeImageSource(file);

  try {
    let targetWidth = decoded.width;
    let targetHeight = decoded.height;
    const longestSide = Math.max(targetWidth, targetHeight);

    if (longestSide <= 0) {
      throw new Error('Could not determine image dimensions.');
    }

    if (longestSide > MAX_DIMENSION) {
      const scale = MAX_DIMENSION / longestSide;
      targetWidth = Math.max(1, Math.round(targetWidth * scale));
      targetHeight = Math.max(1, Math.round(targetHeight * scale));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas is not supported in this browser.');
    }

    // Fill white background so transparent PNG/WebP images convert cleanly to JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(decoded.source, 0, 0, targetWidth, targetHeight);

    const previewUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    if (!previewUrl.startsWith(BASE64_PREFIX)) {
      throw new Error('Failed to encode compressed JPEG image.');
    }

    const imageBase64 = previewUrl.slice(BASE64_PREFIX.length);
    const originalSizeKB = Math.max(1, Math.round(file.size / 1024));
    const compressedSizeKB = Math.max(1, Math.round(estimateBase64Bytes(imageBase64) / 1024));

    return {
      imageBase64,
      mimeType: 'image/jpeg',
      originalSizeKB,
      compressedSizeKB,
      previewUrl,
    };
  } finally {
    decoded.cleanup();
  }
}
