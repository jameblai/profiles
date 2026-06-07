import { getRouteApi, redirect } from '@tanstack/react-router'

import { ProfileForm } from '#/components/profile-form'
import { ProfileImagesEditor } from '#/components/profile-images-editor'
import { UsernameForm } from '#/components/username-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getSession } from '#/lib/auth.functions'
import { getMyProfile } from '#/lib/profile.functions'
import { legacySocialValueToUrl } from '#/lib/social-url'
import type { SocialPlatform } from '#/lib/social-url'

const routeApi = getRouteApi('/profile/edit')

export const profileEditRouteOptions = {
  beforeLoad: async () => {
    const session = await getSession()
    if (!session?.user) {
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
    <div className="container max-w-2xl py-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>
            {profile ? 'Edit your profile' : 'Set up your profile'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <UsernameForm
            key={user.username ?? 'no-username'}
            currentUsername={user.username ?? null}
          />
          <ProfileForm
            afterAbout={
              <ProfileImagesEditor
                username={gradientUsername}
                name={user.name}
                sources={{
                  avatar: user.image,
                  banner: profile?.bannerImage ?? null,
                }}
              />
            }
            initialValues={{
              description: profile?.bio ?? '',
              socials:
                profile?.socials.map((social) => ({
                  url: legacySocialValueToUrl(
                    social.platform as SocialPlatform,
                    social.value,
                  ),
                })) ?? [],
              links:
                profile?.links.map((link) => ({
                  title: link.title,
                  url: link.url,
                })) ?? [],
            }}
            isNewProfile={!profile}
          />
        </CardContent>
      </Card>
    </div>
  )
}
