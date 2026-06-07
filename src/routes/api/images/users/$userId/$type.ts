import { createFileRoute } from '@tanstack/react-router'

import type { ImageKind } from '#/lib/image-constants'
import { getUserImage } from '#/lib/r2-images'

const IMAGE_KINDS = new Set<ImageKind>(['avatar', 'banner'])

export const Route = createFileRoute('/api/images/users/$userId/$type')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!IMAGE_KINDS.has(params.type as ImageKind)) {
          return new Response('Not Found', { status: 404 })
        }

        const object = await getUserImage(
          params.userId,
          params.type as ImageKind,
        )

        if (!object) {
          return new Response('Not Found', { status: 404 })
        }

        const headers = new Headers()
        object.writeHttpMetadata(headers)
        headers.set('Cache-Control', 'public, max-age=31536000, immutable')

        return new Response(object.body, { headers })
      },
    },
  },
})
