import { createFileRoute } from '@tanstack/react-router'

import { requireSessionFromRequest } from '#/lib/auth-session'
import type { ImageKind } from '#/lib/image-constants'
import {
  removeStoredProfileImage,
  saveUploadedProfileImage,
} from '#/lib/profile-image-mutations'

const IMAGE_KINDS = new Set<ImageKind>(['avatar', 'banner'])

function createUploadHandlers(kind: ImageKind) {
  return {
    POST: async ({ request }: { request: Request }) => {
      const session = await requireSessionFromRequest(request)

      if (!session) {
        return new Response('Unauthorized', { status: 401 })
      }

      const formData = await request.formData()
      const file = formData.get('file')

      if (!(file instanceof File)) {
        return new Response('Expected a file upload.', { status: 400 })
      }

      try {
        const origin = new URL(request.url).origin
        const imageUrl = await saveUploadedProfileImage(
          session.user.id,
          origin,
          kind,
          file,
        )

        return Response.json({ url: imageUrl })
      } catch (error) {
        return new Response(
          error instanceof Error ? error.message : 'Upload failed.',
          { status: 400 },
        )
      }
    },
    DELETE: async ({ request }: { request: Request }) => {
      const session = await requireSessionFromRequest(request)

      if (!session) {
        return new Response('Unauthorized', { status: 401 })
      }

      await removeStoredProfileImage(session.user.id, kind)

      return Response.json({ removed: true })
    },
  }
}

export const Route = createFileRoute('/api/uploads/$kind')({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        if (!IMAGE_KINDS.has(params.kind as ImageKind)) {
          return new Response('Not Found', { status: 404 })
        }

        return createUploadHandlers(params.kind as ImageKind).POST({ request })
      },
      DELETE: async ({ request, params }) => {
        if (!IMAGE_KINDS.has(params.kind as ImageKind)) {
          return new Response('Not Found', { status: 404 })
        }

        return createUploadHandlers(params.kind as ImageKind).DELETE({
          request,
        })
      },
    },
  },
})
