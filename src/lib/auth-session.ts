import { getRequestHeaders, getRequestUrl } from '@tanstack/react-start/server'

import { createAuth } from '#/lib/auth'

export async function getSessionFromOrigin(origin: string, headers: Headers) {
  const auth = createAuth(origin)
  return auth.api.getSession({ headers })
}

export async function getSessionFromRequest(request: Request) {
  return getSessionFromOrigin(new URL(request.url).origin, request.headers)
}

export async function getSessionFromServer() {
  return getSessionFromOrigin(getRequestUrl().origin, getRequestHeaders())
}

export async function requireSessionFromRequest(request: Request) {
  const session = await getSessionFromRequest(request)

  if (!session?.user) {
    return null
  }

  return session
}

export async function requireSessionFromServer() {
  const session = await getSessionFromServer()

  if (!session?.user) {
    throw new Error('Unauthorized')
  }

  return session
}
