/**
 * Image Upload Validation Utilities
 * Best practices for image handling in the Cambodia Tourism application
 */

// Allowed image MIME types
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
] as const

// Allowed file extensions
export const ALLOWED_IMAGE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
] as const

// File size limits
export const MAX_IMAGE_SIZE = 20 * 1024 * 1024 // 20MB in bytes
export const MIN_IMAGE_SIZE = 1024 // 1KB minimum

// Recommended image dimensions
export const RECOMMENDED_DIMENSIONS = {
  destinations: {
    width: 1920,
    height: 1080,
    aspectRatio: '16:9',
  },
  thumbnail: {
    width: 800,
    height: 600,
    aspectRatio: '4:3',
  },
  gallery: {
    width: 1200,
    height: 800,
    aspectRatio: '3:2',
  },
}

export interface ImageValidationResult {
  valid: boolean
  error?: string
  warnings?: string[]
  file?: File
  size?: number
  type?: string
  extension?: string
}

/**
 * Validates an image file for upload
 * @param file - The file to validate
 * @returns ImageValidationResult with validation status and details
 */
export function validateImageFile(file: File): ImageValidationResult {
  const warnings: string[] = []

  // Check if file exists
  if (!file) {
    return {
      valid: false,
      error: 'No file provided',
    }
  }

  // Check if it's actually a File object
  if (!(file instanceof File)) {
    return {
      valid: false,
      error: 'Invalid file object',
    }
  }

  // Get file extension
  const fileName = file.name.toLowerCase()
  const extension = fileName.substring(fileName.lastIndexOf('.'))

  // Validate file extension
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension as any)) {
    return {
      valid: false,
      error: `Invalid file extension. Allowed: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`,
      extension,
    }
  }

  // Validate MIME type
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as any)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${ALLOWED_IMAGE_TYPES.join(', ')}`,
      type: file.type,
    }
  }

  // Validate file size - minimum
  if (file.size < MIN_IMAGE_SIZE) {
    return {
      valid: false,
      error: 'File is too small or empty',
      size: file.size,
    }
  }

  // Validate file size - maximum
  if (file.size > MAX_IMAGE_SIZE) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2)
    const maxMB = (MAX_IMAGE_SIZE / (1024 * 1024)).toFixed(0)
    return {
      valid: false,
      error: `File too large (${sizeMB}MB). Maximum: ${maxMB}MB`,
      size: file.size,
    }
  }

  // Add warnings for optimal file sizes
  const sizeKB = file.size / 1024
  if (sizeKB > 500) {
    warnings.push('Consider compressing large images for faster loading')
  }

  // Validate file name
  if (file.name.length > 255) {
    warnings.push('File name is very long. It will be shortened.')
  }

  return {
    valid: true,
    file,
    size: file.size,
    type: file.type,
    extension,
    warnings: warnings.length > 0 ? warnings : undefined,
  }
}

/**
 * Format file size to human-readable format
 * @param bytes - Size in bytes
 * @returns Formatted string (e.g., "1.5MB", "500KB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Get file extension from filename
 * @param filename - The filename
 * @returns Extension with dot (e.g., ".jpg")
 */
export function getFileExtension(filename: string): string {
  return filename.substring(filename.lastIndexOf('.')).toLowerCase()
}

/**
 * Check if file type is an allowed image type
 * @param mimeType - The MIME type to check
 * @returns true if allowed
 */
export function isAllowedImageType(mimeType: string): boolean {
  return ALLOWED_IMAGE_TYPES.includes(mimeType as any)
}

/**
 * Check if file extension is allowed
 * @param extension - The extension to check (with or without dot)
 * @returns true if allowed
 */
export function isAllowedImageExtension(extension: string): boolean {
  const ext = extension.startsWith('.') ? extension : `.${extension}`
  return ALLOWED_IMAGE_EXTENSIONS.includes(ext.toLowerCase() as any)
}

/**
 * Sanitize filename for safe storage
 * @param filename - The original filename
 * @returns Sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  // Remove or replace unsafe characters
  return filename
    .replace(/[^a-z0-9.-]/gi, '-') // Replace non-alphanumeric chars
    .replace(/-+/g, '-') // Remove consecutive dashes
    .replace(/^-|-$/g, '') // Remove leading/trailing dashes
    .toLowerCase()
}

/**
 * Generate a unique filename with timestamp and random string
 * @param originalFilename - The original filename
 * @returns Unique filename
 */
export function generateUniqueFilename(originalFilename: string): string {
  const extension = getFileExtension(originalFilename)
  const nameWithoutExt = originalFilename.substring(0, originalFilename.lastIndexOf('.'))
  const sanitized = sanitizeFilename(nameWithoutExt)
  const timestamp = Date.now()
  const randomString = Math.random().toString(36).substring(2, 8)

  return `${sanitized}-${timestamp}-${randomString}${extension}`
}

/**
 * Validate image dimensions (client-side)
 * @param file - The image file
 * @returns Promise with width and height
 */
export async function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({
        width: img.width,
        height: img.height,
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }

    img.src = url
  })
}

/**
 * Check if image meets recommended dimensions
 * @param width - Image width
 * @param height - Image height
 * @param type - Type of image (destination, thumbnail, gallery)
 * @returns Object with recommendation status
 */
export function checkImageDimensions(
  width: number,
  height: number,
  type: keyof typeof RECOMMENDED_DIMENSIONS = 'destination'
): {
  meetsRecommendation: boolean
  message?: string
  recommended: { width: number; height: number }
} {
  const recommended = RECOMMENDED_DIMENSIONS[type]

  if (width < recommended.width || height < recommended.height) {
    return {
      meetsRecommendation: false,
      message: `Image is smaller than recommended. Recommended: ${recommended.width}x${recommended.height}px (${recommended.aspectRatio})`,
      recommended: { width: recommended.width, height: recommended.height },
    }
  }

  return {
    meetsRecommendation: true,
    recommended: { width: recommended.width, height: recommended.height },
  }
}
