import {
  createFileRoute,
  lazyRouteComponent,
  notFound,
} from '@tanstack/react-router'

import { getProfileByUsername } from '#/lib/profile.functions'

export const Route = createFileRoute('/u/$username')({
  staticData: {
    layout: 'minimal',
  },
  loader: async ({ params }: { params: { username: string } }) => {
    const profile = await getProfileByUsername({
      data: { username: params.username },
    })

    if (!profile) {
      throw notFound()
    }

    return profile
  },
  component: lazyRouteComponent(
    () => import('#/pages/public-profile-page'),
    'PublicProfilePage',
  ),
})
