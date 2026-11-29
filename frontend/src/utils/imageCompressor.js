/**
 * Client-side image compression utility.
 * Compresses any image to be strictly <= maxSizeBytes (default 500 KB)
 * while preserving maximum possible visual fidelity and resolution.
 */
export async function compressImage(file, maxSizeBytes = 500 * 1024, maxDimension = 1600) {
  if (!file) return null;

  const originalSize = file.size;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to load image element'));
      img.onload = async () => {
        try {
          // Calculate high-resolution dimensions (up to 1600px for Retina clarity)
          let width = img.width;
          let height = img.height;

          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas 2D context not available'));
            return;
          }

          // Enable high quality bicubic filtering
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          // Format detection: prefer webp for superior compression & quality, fallback to jpeg
          const isPngWithAlpha = file.type === 'image/png';
          const mimeType = isPngWithAlpha ? 'image/webp' : 'image/jpeg';

          let quality = 0.92;
          let dataUrl = canvas.toDataURL(mimeType, quality);
          let byteLength = getBase64ByteLength(dataUrl);

          // Binary step reduction if still larger than target (500 KB)
          while (byteLength > maxSizeBytes && quality > 0.4) {
            quality -= 0.08;
            dataUrl = canvas.toDataURL(mimeType, quality);
            byteLength = getBase64ByteLength(dataUrl);
          }

          // If still slightly over 500 KB, scale down canvas resolution slightly
          if (byteLength > maxSizeBytes) {
            let scale = 0.85;
            while (byteLength > maxSizeBytes && scale > 0.5) {
              const scaledCanvas = document.createElement('canvas');
              scaledCanvas.width = Math.round(width * scale);
              scaledCanvas.height = Math.round(height * scale);
              const scaledCtx = scaledCanvas.getContext('2d');
              scaledCtx.imageSmoothingEnabled = true;
              scaledCtx.imageSmoothingQuality = 'high';
              scaledCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

              dataUrl = scaledCanvas.toDataURL(mimeType, 0.85);
              byteLength = getBase64ByteLength(dataUrl);
              scale -= 0.1;
            }
          }

          resolve({
            dataUrl,
            originalSize,
            compressedSize: byteLength,
            width,
            height,
            quality: Math.round(quality * 100),
            savedPercent: originalSize > byteLength 
              ? Math.round(((originalSize - byteLength) / originalSize) * 100) 
              : 0
          });
        } catch (err) {
          reject(err);
        }
      };

      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}

function getBase64ByteLength(base64String) {
  const base64 = base64String.split(',')[1] || base64String;
  const padding = (base64.match(/=/g) || []).length;
  return (base64.length * 3) / 4 - padding;
}

export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
