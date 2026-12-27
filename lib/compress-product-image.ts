// Client-side WebP compressor matching Supabase storage limits
// Max 1200px / 450 KiB main image and 320px / 64 KiB thumbnail.
export interface CompressedProductImages {
  full: Blob
  thumbnail: Blob
  width: number
  height: number
  fullBytes: number
  thumbBytes: number
}

const MAX_FULL_SIDE = 1200
const MAX_FULL_BYTES = 450 * 1024
const MAX_THUMB_SIDE = 320
const MAX_THUMB_BYTES = 64 * 1024

function renderToCanvas(source: ImageBitmap, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height))
  const width = Math.max(1, Math.round(source.width * scale))
  const height = Math.max(1, Math.round(source.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas is unavailable in this browser.")
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(source, 0, 0, width, height)
  return canvas
}

async function encodeWebP(canvas: HTMLCanvasElement, maxBytes: number): Promise<Blob> {
  const qualities = [0.88, 0.8, 0.72, 0.64, 0.56, 0.48]
  for (const quality of qualities) {
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", quality))
    if (!blob || blob.type !== "image/webp") throw new Error("WebP encoding is not supported by this browser.")
    if (blob.size <= maxBytes) return blob
  }
  throw new Error("Image could not be compressed within the upload limit. Try a smaller photo.")
}

export async function compressProductImage(file: File): Promise<CompressedProductImages> {
  if (!/^image\/(jpeg|png|webp|avif)$/i.test(file.type)) {
    throw new Error("Choose a JPEG, PNG, WebP, or AVIF image.")
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error("Original image must be under 20 MB.")
  }
  const bitmap = await createImageBitmap(file)
  try {
    const fullCanvas = renderToCanvas(bitmap, MAX_FULL_SIDE)
    const thumbCanvas = renderToCanvas(bitmap, MAX_THUMB_SIDE)
    const [full, thumbnail] = await Promise.all([
      encodeWebP(fullCanvas, MAX_FULL_BYTES),
      encodeWebP(thumbCanvas, MAX_THUMB_BYTES)
    ])
    return {
      full,
      thumbnail,
      width: fullCanvas.width,
      height: fullCanvas.height,
      fullBytes: full.size,
      thumbBytes: thumbnail.size
    }
  } finally {
    bitmap.close()
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("Could not read image data."))
    reader.readAsDataURL(blob)
  })
}
