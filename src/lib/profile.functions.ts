import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import * as z from 'zod'

import { createDb } from '#/db'
import { profileLinks, profileSocials, profiles, user } from '#/db/schema'
import { requireSession } from '#/lib/auth-server'
import { saveProfileSchema } from '#/lib/profile/schemas'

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

async function getProfileBundleByUsername(username: string) {
  const db = createDb()

  const profileUser = await db.query.user.findFirst({
    where: eq(user.username, username),
  })

  if (!profileUser) {
    return null
  }

  return getProfileBundleByUserId(profileUser.id)
}

export const getMyProfile = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await requireSession()
    const profile = await getProfileBundleByUserId(session.user.id)
    const authUser = await getAuthUser(session.user.id)

    return {
      profile,
      user: {
        id: session.user.id,
        name: session.user.name,
        username: session.user.username,
        displayUsername: session.user.displayUsername,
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
      socials: profile.socials.map((social) => ({
        platform: social.platform,
        url: social.value,
      })),
      links: profile.links.map((link) => ({
        title: link.title,
        url: link.url,
      })),
    }
  })

export const saveProfile = createServerFn({ method: 'POST' })
  .inputValidator(saveProfileSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const db = createDb()

    const existingProfile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, session.user.id),
    })

    let profileId = existingProfile?.id

    if (profileId) {
      await db
        .update(profiles)
        .set({
          bio: data.description ?? null,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, profileId))

      await db
        .delete(profileSocials)
        .where(eq(profileSocials.profileId, profileId))
      await db.delete(profileLinks).where(eq(profileLinks.profileId, profileId))
    } else {
      const [createdProfile] = await db
        .insert(profiles)
        .values({
          userId: session.user.id,
          bio: data.description ?? null,
        })
        .returning()

      profileId = createdProfile.id
    }

    if (data.socials.length > 0) {
      await db.insert(profileSocials).values(
        data.socials.map((social, index) => ({
          profileId,
          platform: social.platform,
          value: social.url,
          sortOrder: index,
        })),
      )
    }

    if (data.links.length > 0) {
      await db.insert(profileLinks).values(
        data.links.map((link, index) => ({
          profileId,
          title: link.title.trim(),
          url: link.url.trim(),
          sortOrder: index,
        })),
      )
    }

    return getProfileBundleByUserId(session.user.id)
  })
