import { UPLOAD_MAX_BYTES, rawUploadType } from "@/lib/upload-page.mjs";

const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.85;

export type PreparedPhoto =
  | { body: Blob; type: string }
  | { problem: "incomplete" | "too_large" | "unsupported_type" };

type Decoded = { source: CanvasImageSource; width: number; height: number; release: () => void };

// Both ways apply the EXIF rotation. The <img> way covers browsers without
// createImageBitmap or without its imageOrientation option.
async function decode(file: File): Promise<Decoded | null> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
  } catch {
    // Fall through to <img>.
  }
  const url = URL.createObjectURL(file);
  const release = () => URL.revokeObjectURL(url);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (img.naturalWidth && img.naturalHeight) {
      return { source: img, width: img.naturalWidth, height: img.naturalHeight, release };
    }
  } catch {
    // This browser cannot read the file.
  }
  release();
  return null;
}

async function toJpeg({ source, width, height }: Decoded): Promise<Blob | null> {
  for (let edge = MAX_EDGE; edge >= 400; edge = Math.round(edge * 0.7)) {
    const scale = Math.min(1, edge / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) return null;
    // JPEG has no transparency; without this a clear PNG background turns black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob || blob.type !== "image/jpeg") return null;
    if (blob.size > 0 && blob.size <= UPLOAD_MAX_BYTES) return blob;
  }
  return null;
}

export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  if (file.size === 0) return { problem: "incomplete" };
  const decoded = await decode(file);
  if (decoded) {
    try {
      const jpeg = await toJpeg(decoded);
      if (jpeg) return { body: jpeg, type: "image/jpeg" };
    } catch {
      // Send the original below.
    } finally {
      decoded.release();
    }
  }
  const type = rawUploadType(file.type, file.name);
  if (!type) return { problem: "unsupported_type" };
  if (file.size > UPLOAD_MAX_BYTES) return { problem: "too_large" };
  return { body: file, type };
}
