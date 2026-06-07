import {
  createFileRoute,
  lazyRouteComponent,
  redirect,
} from '@tanstack/react-router'

import { getMyProfile } from '#/lib/profile.functions'

export const Route = createFileRoute('/profile/edit')({
  beforeLoad: ({
    context,
  }: {
    context: { session: { user?: unknown } | null }
  }) => {
    if (!context.session?.user) {
      throw redirect({ to: '/login' })
    }
  },
  loader: async () => getMyProfile(),
  component: lazyRouteComponent(
    () => import('#/pages/profile-edit-page'),
    'ProfileEditPage',
  ),
})
