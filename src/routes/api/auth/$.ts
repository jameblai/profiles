import { createFileRoute } from '@tanstack/react-router'

import { createAuth } from '#/lib/auth'

async function handleAuthRequest(request: Request) {
  const auth = createAuth(new URL(request.url).origin)
  return auth.handler(request)
}

export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: ({ request }) => handleAuthRequest(request),
      POST: ({ request }) => handleAuthRequest(request),
    },
  },
})
