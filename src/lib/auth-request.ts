import { getRequestHeaders, getRequestUrl } from '@tanstack/react-start/server'

import { createAuth } from '#/lib/auth'

export async function requireSessionFromRequest(request: Request) {
  const auth = createAuth(new URL(request.url).origin)
  const session = await auth.api.getSession({ headers: request.headers })

  if (!session?.user) {
    return null
  }

  return session
}

export async function requireSessionFromServer() {
  const auth = createAuth(getRequestUrl().origin)
  const session = await auth.api.getSession({ headers: getRequestHeaders() })

  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  return session
}
