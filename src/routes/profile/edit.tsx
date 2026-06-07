import { createFileRoute } from '@tanstack/react-router'

import { profileEditRouteOptions } from '#/pages/profile-edit-page'

// Route implementation lives in src/pages/profile-edit-page.tsx
export const Route = createFileRoute('/profile/edit')(profileEditRouteOptions)
