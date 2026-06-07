import { getRouteApi, redirect } from '@tanstack/react-router'

import { ProfileForm } from '#/components/profile-form'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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

  if (!username) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Username required</CardTitle>
            <CardDescription>
              Your account does not have a username yet. Contact support to
              resolve this.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>
            {profile ? 'Edit your profile' : 'Create your profile'}
          </CardTitle>
          <CardDescription>
            {profile
              ? `Update your public page at /${username}.`
              : `Set up your public page at /${username}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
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
