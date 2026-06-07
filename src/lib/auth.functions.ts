import { createServerFn } from '@tanstack/react-start'

import { getSessionFromServer } from '#/lib/auth-session'

export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    return getSessionFromServer()
  },
)
