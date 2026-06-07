import { createFileRoute } from '@tanstack/react-router'

import { requireSessionFromRequest } from '#/lib/auth-request'
import {
  removeStoredProfileImage,
  saveUploadedProfileImage,
} from '#/lib/profile-image-mutations'

export const Route = createFileRoute('/api/uploads/avatar')({
  server: {
    handlers: {
      POST: async ({ request }) => {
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
            'avatar',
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
      DELETE: async ({ request }) => {
        const session = await requireSessionFromRequest(request)

        if (!session) {
          return new Response('Unauthorized', { status: 401 })
        }

        await removeStoredProfileImage(session.user.id, 'avatar')

        return Response.json({ removed: true })
      },
    },
  },
})
