import { eq } from 'drizzle-orm'

import { createDb } from '#/db'
import { profiles, user } from '#/db/schema'
import {
  buildImageUrl,
  deleteUserImage,
  putUserImage,
  versionedImageUrl,
} from '#/lib/r2-images'
import type { ImageKind } from '#/lib/image-constants'

async function getStoredProfileImage(
  userId: string,
  kind: ImageKind,
): Promise<string | null> {
  const db = createDb()

  if (kind === 'avatar') {
    const existingUser = await db.query.user.findFirst({
      where: eq(user.id, userId),
    })

    return existingUser?.image ?? null
  }

  const existingProfile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
  })

  return existingProfile?.bannerImage ?? null
}

async function setStoredProfileImage(
  userId: string,
  kind: ImageKind,
  imageUrl: string | null,
): Promise<void> {
  const db = createDb()

  if (kind === 'avatar') {
    await db.update(user).set({ image: imageUrl }).where(eq(user.id, userId))
    return
  }

  const existingProfile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
  })

  if (existingProfile) {
    await db
      .update(profiles)
      .set({ bannerImage: imageUrl, updatedAt: new Date() })
      .where(eq(profiles.id, existingProfile.id))
    return
  }

  if (imageUrl) {
    await db.insert(profiles).values({
      userId,
      bannerImage: imageUrl,
    })
  }
}

export async function saveUploadedProfileImage(
  userId: string,
  origin: string,
  kind: ImageKind,
  file: File,
): Promise<string> {
  const storedUrl = versionedImageUrl(buildImageUrl(origin, userId, kind))
  const previousUrl = await getStoredProfileImage(userId, kind)

  await setStoredProfileImage(userId, kind, storedUrl)

  try {
    await putUserImage(userId, kind, file)
  } catch (error) {
    await setStoredProfileImage(userId, kind, previousUrl)
    throw error
  }

  return storedUrl
}

export async function removeStoredProfileImage(
  userId: string,
  kind: ImageKind,
): Promise<void> {
  const previousUrl = await getStoredProfileImage(userId, kind)

  if (!previousUrl) {
    await deleteUserImage(userId, kind)
    return
  }

  await setStoredProfileImage(userId, kind, null)

  try {
    await deleteUserImage(userId, kind)
  } catch (error) {
    await setStoredProfileImage(userId, kind, previousUrl)
    throw error
  }
}
