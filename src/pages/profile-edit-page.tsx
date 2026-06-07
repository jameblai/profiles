import { getRouteApi, redirect } from '@tanstack/react-router'

import { ProfileEditCard } from '#/components/profile-edit-card'
import { ProfileForm } from '#/components/profile-form'
import { ProfileImagesEditor } from '#/components/profile-images-editor'
import { UsernameForm } from '#/components/username-form'
import { generateId } from '#/lib/generate-id'
import { getMyProfile } from '#/lib/profile.functions'
import { socialPlatformSchema } from '#/lib/profile/schemas'
import { legacySocialValueToUrl } from '#/lib/social-url'

const routeApi = getRouteApi('/profile/edit')

export const profileEditRouteOptions = {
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
  component: ProfileEditPage,
}

export function ProfileEditPage() {
  const { profile, user } = routeApi.useLoaderData()
  const username = user.username ?? user.displayUsername
  const gradientUsername = username ?? user.name

  return (
    <div className="container flex max-w-2xl flex-col gap-6 pt-8 pb-4">
      <ProfileImagesEditor
        username={gradientUsername}
        name={user.name}
        sources={{
          avatar: user.image,
          banner: profile?.bannerImage ?? null,
        }}
      />

      <ProfileEditCard title="Username">
        <UsernameForm
          key={user.username ?? 'no-username'}
          currentUsername={user.username ?? null}
          hideFieldLabel
        />
      </ProfileEditCard>

      <ProfileForm
        initialValues={{
          description: profile?.bio ?? '',
          socials:
            profile?.socials.flatMap((social) => {
              const platform = socialPlatformSchema.safeParse(social.platform)
              if (!platform.success) {
                return []
              }

              return [
                {
                  id: generateId(),
                  url: legacySocialValueToUrl(platform.data, social.value),
                },
              ]
            }) ?? [],
          links:
            profile?.links.map((link) => ({
              id: generateId(),
              title: link.title,
              url: link.url,
            })) ?? [],
        }}
        isNewProfile={!profile}
      />
    </div>
  )
}
