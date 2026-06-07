import { createServerFn } from '@tanstack/react-start'
import { eq, or } from 'drizzle-orm'
import * as z from 'zod'

import { createDb } from '#/db'
import { profileLinks, profileSocials, profiles, user } from '#/db/schema'
import { requireSessionFromServer } from '#/lib/auth-session'
import { saveProfileSchema, socialPlatformSchema } from '#/lib/profile/schemas'

const usernameParamSchema = z.object({
  username: z.string().min(1),
})

async function getAuthUser(userId: string) {
  const db = createDb()
  return db.query.user.findFirst({
    where: eq(user.id, userId),
  })
}

async function getProfileBundleByUserId(userId: string) {
  const db = createDb()

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
    with: {
      socials: {
        orderBy: (socials, { asc }) => [asc(socials.sortOrder)],
      },
      links: {
        orderBy: (links, { asc }) => [asc(links.sortOrder)],
      },
      user: true,
    },
  })

  return profile ?? null
}

async function getProfileBundleByUsername(usernameOrHandle: string) {
  const db = createDb()

  const profileUser = await db.query.user.findFirst({
    where: or(
      eq(user.username, usernameOrHandle),
      eq(user.displayUsername, usernameOrHandle),
    ),
  })

  if (!profileUser) {
    return null
  }

  return getProfileBundleByUserId(profileUser.id)
}

function mapPublicProfile(
  profile: NonNullable<Awaited<ReturnType<typeof getProfileBundleByUserId>>>,
) {
  return {
    id: profile.id,
    description: profile.bio,
    bannerImage: profile.bannerImage,
    user: {
      name: profile.user.name,
      username: profile.user.username,
      displayUsername: profile.user.displayUsername,
      image: profile.user.image,
    },
    socials: profile.socials.flatMap((social) => {
      const platform = socialPlatformSchema.safeParse(social.platform)
      if (!platform.success) {
        return []
      }

      return [{ platform: platform.data, url: social.value }]
    }),
    links: profile.links.map((link) => ({
      title: link.title,
      url: link.url,
    })),
  }
}

export const getMyProfile = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await requireSessionFromServer()
    const profile = await getProfileBundleByUserId(session.user.id)
    const authUser = await getAuthUser(session.user.id)

    return {
      profile,
      user: {
        id: session.user.id,
        name: authUser?.name ?? session.user.name,
        username: authUser?.username ?? session.user.username ?? null,
        displayUsername:
          authUser?.displayUsername ?? session.user.displayUsername ?? null,
        image: authUser?.image ?? null,
      },
    }
  },
)

export const getProfileByUsername = createServerFn({ method: 'GET' })
  .inputValidator(usernameParamSchema)
  .handler(async ({ data }) => {
    const profile = await getProfileBundleByUsername(data.username)

    if (!profile) {
      return null
    }

    return mapPublicProfile(profile)
  })

export const saveProfile = createServerFn({ method: 'POST' })
  .inputValidator(saveProfileSchema)
  .handler(async ({ data }) => {
    const session = await requireSessionFromServer()
    const db = createDb()

    const existingProfile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, session.user.id),
    })

    if (existingProfile) {
      const profileId = existingProfile.id

      await db.batch([
        db
          .update(profiles)
          .set({
            bio: data.description ?? null,
            updatedAt: new Date(),
          })
          .where(eq(profiles.id, profileId)),
        db
          .delete(profileSocials)
          .where(eq(profileSocials.profileId, profileId)),
        db.delete(profileLinks).where(eq(profileLinks.profileId, profileId)),
      ])

      if (data.socials.length > 0 && data.links.length > 0) {
        await db.batch([
          db.insert(profileSocials).values(
            data.socials.map((social, index) => ({
              profileId,
              platform: social.platform,
              value: social.url,
              sortOrder: index,
            })),
          ),
          db.insert(profileLinks).values(
            data.links.map((link, index) => ({
              profileId,
              title: link.title.trim(),
              url: link.url.trim(),
              sortOrder: index,
            })),
          ),
        ])
      } else if (data.socials.length > 0) {
        await db.insert(profileSocials).values(
          data.socials.map((social, index) => ({
            profileId,
            platform: social.platform,
            value: social.url,
            sortOrder: index,
          })),
        )
      } else if (data.links.length > 0) {
        await db.insert(profileLinks).values(
          data.links.map((link, index) => ({
            profileId,
            title: link.title.trim(),
            url: link.url.trim(),
            sortOrder: index,
          })),
        )
      }
    } else {
      const [createdProfile] = await db
        .insert(profiles)
        .values({
          userId: session.user.id,
          bio: data.description ?? null,
        })
        .returning()

      const profileId = createdProfile.id

      if (data.socials.length > 0 && data.links.length > 0) {
        await db.batch([
          db.insert(profileSocials).values(
            data.socials.map((social, index) => ({
              profileId,
              platform: social.platform,
              value: social.url,
              sortOrder: index,
            })),
          ),
          db.insert(profileLinks).values(
            data.links.map((link, index) => ({
              profileId,
              title: link.title.trim(),
              url: link.url.trim(),
              sortOrder: index,
            })),
          ),
        ])
      } else if (data.socials.length > 0) {
        await db.insert(profileSocials).values(
          data.socials.map((social, index) => ({
            profileId,
            platform: social.platform,
            value: social.url,
            sortOrder: index,
          })),
        )
      } else if (data.links.length > 0) {
        await db.insert(profileLinks).values(
          data.links.map((link, index) => ({
            profileId,
            title: link.title.trim(),
            url: link.url.trim(),
            sortOrder: index,
          })),
        )
      }
    }

    return getProfileBundleByUserId(session.user.id)
  })
