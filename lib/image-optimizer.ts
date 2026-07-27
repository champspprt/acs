import imageCompression from 'browser-image-compression'

export interface OptimizationOptions {
  targetSizeKB?: number      // default: 300 KB
  maxWidthOrHeight?: number  // default: 1600
  minQuality?: number        // default: 0.75
  maxQuality?: number        // default: 0.85
  useWebWorker?: boolean     // default: true
}

/**
 * Helper to rename file extension to .webp
 */
function renameToWebp(file: Blob | File, originalName: string): File {
  const lastDot = originalName.lastIndexOf('.')
  let newName = originalName
  if (lastDot !== -1) {
    newName = originalName.substring(0, lastDot) + '.webp'
  } else {
    newName = originalName + '.webp'
  }
  return new File([file], newName, { type: 'image/webp' })
}

/**
 * Production-ready adaptive client-side image optimization pipeline.
 * - Automatically resizes images to maxWidthOrHeight (default: 1600px) maintaining aspect ratio.
 * - Converts format to modern WebP.
 * - Strips EXIF metadata via canvas redraw.
 * - Adapts compression quality dynamically between maxQuality (default: 85%) and minQuality (default: 75%)
 *   to target a file size of targetSizeKB (default: 300 KB).
 * - Runs in a Web Worker to avoid freezing the main UI thread.
 */
export async function optimizeImage(
  file: File,
  options: OptimizationOptions = {}
): Promise<File> {
  const {
    targetSizeKB = 300,
    maxWidthOrHeight = 1600,
    minQuality = 0.75,
    maxQuality = 0.85,
    useWebWorker = true
  } = options

  // Only optimize files that are actually images
  if (!file.type.startsWith('image/')) {
    return file
  }

  try {
    let quality = maxQuality
    let lastCompressed: File | null = null

    // Adaptive quality degradation loop (steps of 0.05)
    while (quality >= minQuality) {
      const compressionConfig = {
        maxSizeMB: 50, // Large target size to prevent internal degradation below our controlled quality step
        maxWidthOrHeight,
        useWebWorker,
        fileType: 'image/webp' as any,
        initialQuality: quality
      }

      const compressedBlob = await imageCompression(file, compressionConfig)
      lastCompressed = renameToWebp(compressedBlob, file.name)

      // Stop iterating and return if the file is successfully compressed below target size
      if (lastCompressed.size <= targetSizeKB * 1024) {
        return lastCompressed
      }

      // Decrement quality by 0.05
      quality = Math.round((quality - 0.05) * 100) / 100
    }

    // If it still exceeds target size after hitting minQuality limit, return the minQuality version
    return lastCompressed || file
  } catch (err) {
    console.warn('Image optimization failed, falling back to original file:', err)
    return file
  }
}
