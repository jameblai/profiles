import { createFileRoute } from '@tanstack/react-router'

import { requireSessionFromRequest } from '#/lib/auth-request'
import {
  removeStoredProfileImage,
  saveUploadedProfileImage,
} from '#/lib/profile-image-mutations'

export const Route = createFileRoute('/api/uploads/banner')({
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
          const bannerUrl = await saveUploadedProfileImage(
            session.user.id,
            origin,
            'banner',
            file,
          )

          return Response.json({ url: bannerUrl })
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

        await removeStoredProfileImage(session.user.id, 'banner')

        return Response.json({ removed: true })
      },
    },
  },
})
