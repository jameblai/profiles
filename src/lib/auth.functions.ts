import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders, getRequestUrl } from '@tanstack/react-start/server'

import { createAuth } from '#/lib/auth'

export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const auth = createAuth(getRequestUrl().origin)
    return auth.api.getSession({ headers: getRequestHeaders() })
  },
)
