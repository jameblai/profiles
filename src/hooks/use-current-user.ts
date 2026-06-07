import { authClient } from '#/lib/auth-client'
import type { getSession } from '#/lib/auth.functions'

type Session = Awaited<ReturnType<typeof getSession>>

export function useCurrentUser(serverSession: Session) {
  const { data: clientSession } = authClient.useSession()
  return clientSession?.user ?? serverSession?.user
}
