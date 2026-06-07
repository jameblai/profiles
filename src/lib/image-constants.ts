export type ImageKind = 'avatar' | 'banner'

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const

export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')

export const MAX_IMAGE_BYTES: Record<ImageKind, number> = {
  avatar: 5 * 1024 * 1024,
  banner: 10 * 1024 * 1024,
}

const allowedImageTypes = new Set<string>(ALLOWED_IMAGE_TYPES)

export function validateImageUpload(file: File, kind: ImageKind): void {
  if (!allowedImageTypes.has(file.type)) {
    throw new Error('Upload a JPEG, PNG, WebP, or GIF image.')
  }

  if (file.size > MAX_IMAGE_BYTES[kind]) {
    const limitMb = MAX_IMAGE_BYTES[kind] / (1024 * 1024)
    throw new Error(`Image must be ${limitMb}MB or smaller.`)
  }
}
