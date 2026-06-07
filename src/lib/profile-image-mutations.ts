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

export async function saveUploadedProfileImage(
  userId: string,
  origin: string,
  kind: ImageKind,
  file: File,
): Promise<string> {
  await putUserImage(userId, kind, file)

  const storedUrl = versionedImageUrl(buildImageUrl(origin, userId, kind))

  const db = createDb()

  if (kind === 'avatar') {
    await db.update(user).set({ image: storedUrl }).where(eq(user.id, userId))
    return storedUrl
  }

  const existingProfile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
  })

  if (existingProfile) {
    await db
      .update(profiles)
      .set({ bannerImage: storedUrl, updatedAt: new Date() })
      .where(eq(profiles.id, existingProfile.id))
  } else {
    await db.insert(profiles).values({
      userId,
      bannerImage: storedUrl,
    })
  }

  return storedUrl
}

export async function removeStoredProfileImage(
  userId: string,
  kind: ImageKind,
): Promise<void> {
  await deleteUserImage(userId, kind)

  const db = createDb()

  if (kind === 'avatar') {
    await db.update(user).set({ image: null }).where(eq(user.id, userId))
    return
  }

  const existingProfile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
  })

  if (existingProfile) {
    await db
      .update(profiles)
      .set({ bannerImage: null, updatedAt: new Date() })
      .where(eq(profiles.id, existingProfile.id))
  }
}
