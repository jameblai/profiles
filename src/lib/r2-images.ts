import { env } from 'cloudflare:workers'

export type ImageKind = 'avatar' | 'banner'

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

const MAX_IMAGE_BYTES: Record<ImageKind, number> = {
  avatar: 5 * 1024 * 1024,
  banner: 10 * 1024 * 1024,
}

export function imageObjectKey(userId: string, kind: ImageKind): string {
  return `users/${userId}/${kind}`
}

export function buildImageUrl(
  origin: string,
  userId: string,
  kind: ImageKind,
): string {
  return `${origin}/api/images/users/${userId}/${kind}`
}

export function versionedImageUrl(url: string): string {
  return `${url}?v=${Date.now()}`
}

export function validateImageUpload(file: File, kind: ImageKind): void {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Upload a JPEG, PNG, WebP, or GIF image.')
  }

  if (file.size > MAX_IMAGE_BYTES[kind]) {
    const limitMb = MAX_IMAGE_BYTES[kind] / (1024 * 1024)
    throw new Error(`Image must be ${limitMb}MB or smaller.`)
  }
}

export async function putUserImage(
  userId: string,
  kind: ImageKind,
  file: File,
): Promise<void> {
  validateImageUpload(file, kind)

  await env.MEDIA.put(imageObjectKey(userId, kind), file.stream(), {
    httpMetadata: {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000, immutable',
    },
  })
}

export async function getUserImage(userId: string, kind: ImageKind) {
  return env.MEDIA.get(imageObjectKey(userId, kind))
}

export async function deleteUserImage(
  userId: string,
  kind: ImageKind,
): Promise<void> {
  await env.MEDIA.delete(imageObjectKey(userId, kind))
}
