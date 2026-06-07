import { env } from 'cloudflare:workers'

import { validateImageUpload } from '#/lib/image-constants'
import type { ImageKind } from '#/lib/image-constants'

export type { ImageKind } from '#/lib/image-constants'
export { IMAGE_ACCEPT } from '#/lib/image-constants'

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
