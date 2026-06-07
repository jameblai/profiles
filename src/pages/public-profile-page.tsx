import { getRouteApi, notFound, useRouteContext } from '@tanstack/react-router'
import { ExternalLink, User } from 'lucide-react'

import { ProfileBanner } from '#/components/profile-banner'
import { SocialIcon, getSocialPlatformTitle } from '#/components/social-icon'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { cn } from '#/lib/utils'
import { getProfileByUsername } from '#/lib/profile.functions'
import { getUserInitials } from '#/lib/user-initials'

const routeApi = getRouteApi('/u/$username')

export const publicProfileRouteOptions = {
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
  component: PublicProfilePage,
}

export function PublicProfilePage() {
  const profile = routeApi.useLoaderData()
  const { session } = useRouteContext({ from: '__root__' })
  const isAuthenticated = Boolean(session?.user)
  const displayUsername =
    profile.user.displayUsername ?? profile.user.username ?? ''
  const gradientUsername = profile.user.username ?? displayUsername
  const initials = getUserInitials(profile.user.name)
  const hasLinksSection = profile.socials.length > 0 || profile.links.length > 0

  return (
    <section
      className={cn(
        'container flex max-w-lg flex-col items-center',
        isAuthenticated && 'pt-8 pb-4',
      )}
    >
      <Card className="w-full overflow-hidden pt-0">
        <ProfileBanner
          bannerImage={profile.bannerImage}
          username={gradientUsername}
        />

        <div className="-mt-12 flex justify-center">
          <Avatar className="size-24 ring-4 ring-background">
            {profile.user.image ? (
              <AvatarImage src={profile.user.image} alt="" />
            ) : null}
            <AvatarFallback className="text-xl font-semibold">
              {initials ? initials : <User className="size-10" aria-hidden />}
            </AvatarFallback>
          </Avatar>
        </div>

        <CardHeader className="pt-4 text-center">
          <CardTitle className="text-2xl">{profile.user.name}</CardTitle>
          {displayUsername ? (
            <CardDescription>@{displayUsername}</CardDescription>
          ) : null}
          {profile.description ? (
            <p className="mt-2 text-center text-sm leading-relaxed text-muted-foreground">
              {profile.description}
            </p>
          ) : null}
        </CardHeader>

        {hasLinksSection ? (
          <CardContent className="flex flex-col items-center gap-6">
            {profile.socials.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-2">
                {profile.socials.map((social) => {
                  const title = getSocialPlatformTitle(social.platform)

                  return (
                    <a
                      key={`${social.platform}-${social.url}`}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={title}
                      title={title}
                      className={cn(
                        buttonVariants({ variant: 'outline', size: 'icon-lg' }),
                      )}
                    >
                      <SocialIcon platform={social.platform} size={20} />
                    </a>
                  )
                })}
              </div>
            ) : null}

            {profile.links.length > 0 ? (
              <ul className="flex w-full flex-col gap-3">
                {profile.links.map((link) => (
                  <li key={`${link.title}-${link.url}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        buttonVariants({ variant: 'secondary' }),
                        'w-full',
                      )}
                    >
                      {link.title}
                      <ExternalLink data-icon="inline-end" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        ) : null}
      </Card>
    </section>
  )
}
