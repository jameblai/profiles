import type { ImageKind } from '#/lib/image-constants'

const ENDPOINTS: Record<ImageKind, string> = {
  avatar: '/api/uploads/avatar',
  banner: '/api/uploads/banner',
}

function parseUploadResponse(payload: unknown): string {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('url' in payload) ||
    typeof payload.url !== 'string'
  ) {
    throw new Error('Invalid upload response.')
  }

  return payload.url
}

export async function uploadProfileImage(
  kind: ImageKind,
  file: File,
): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(ENDPOINTS[kind], {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error(await response.text())
  }

  return parseUploadResponse(await response.json())
}

export async function removeProfileImage(kind: ImageKind): Promise<void> {
  const response = await fetch(ENDPOINTS[kind], {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(await response.text())
  }
}

export type ProfileImageAction = 'upload' | 'remove'

export type ProfileImageUrls = {
  avatar: string | null
  banner: string | null
}

export type ProfileImagePending = Partial<
  Record<keyof ProfileImageUrls, ProfileImageAction>
>

export type ProfileImageOptimistic = Partial<ProfileImageUrls>

export function resolveProfileImageUrl(
  kind: keyof ProfileImageUrls,
  sources: ProfileImageUrls,
  optimistic: ProfileImageOptimistic,
): string | null {
  if (kind in optimistic) {
    return optimistic[kind] ?? null
  }

  return sources[kind]
}
