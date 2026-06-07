import { createFileRoute } from '@tanstack/react-router'

import { publicProfileRouteOptions } from '#/pages/public-profile-page'

// Route implementation lives in src/pages/public-profile-page.tsx
export const Route = createFileRoute('/u/$username')(publicProfileRouteOptions)
