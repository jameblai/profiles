import { getRequestHeaders, getRequestUrl } from '@tanstack/react-start/server'

import { createAuth } from '#/lib/auth'

export async function requireSession() {
  const auth = createAuth(getRequestUrl().origin)
  const session = await auth.api.getSession({ headers: getRequestHeaders() })

  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  return session
}

export async function getOptionalSession() {
  const auth = createAuth(getRequestUrl().origin)
  return auth.api.getSession({ headers: getRequestHeaders() })
}
