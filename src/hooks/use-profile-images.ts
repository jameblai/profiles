import { useRouter } from '@tanstack/react-router'
import { useCallback, useState } from 'react'

import {
  removeProfileImage,
  resolveProfileImageUrl,
  uploadProfileImage,
} from '#/lib/profile-image-api'
import type {
  ProfileImageAction,
  ProfileImageOptimistic,
  ProfileImagePending,
  ProfileImageUrls,
} from '#/lib/profile-image-api'

type UseProfileImagesOptions = {
  sources: ProfileImageUrls
}

export function useProfileImages({ sources }: UseProfileImagesOptions) {
  const router = useRouter()
  const [optimistic, setOptimistic] = useState<ProfileImageOptimistic>({})
  const [pending, setPending] = useState<ProfileImagePending>({})
  const [error, setError] = useState<string | null>(null)

  const avatarUrl = resolveProfileImageUrl('avatar', sources, optimistic)
  const bannerUrl = resolveProfileImageUrl('banner', sources, optimistic)

  const setKindPending = useCallback(
    (kind: keyof ProfileImageUrls, action: ProfileImageAction | null) => {
      setPending((current) => {
        if (action === null) {
          const next = { ...current }
          delete next[kind]
          return next
        }

        return { ...current, [kind]: action }
      })
    },
    [],
  )

  const syncAfterMutation = useCallback(async () => {
    await router.invalidate()
    setOptimistic({})
  }, [router])

  const upload = useCallback(
    async (kind: keyof ProfileImageUrls, file: File | undefined) => {
      if (!file) {
        return
      }

      setError(null)
      setKindPending(kind, 'upload')

      try {
        await uploadProfileImage(kind, file)
        await syncAfterMutation()
      } catch (mutationError) {
        setError(
          mutationError instanceof Error
            ? mutationError.message
            : "Couldn't upload that image.",
        )
      } finally {
        setKindPending(kind, null)
      }
    },
    [setKindPending, syncAfterMutation],
  )

  const remove = useCallback(
    async (kind: keyof ProfileImageUrls) => {
      setError(null)
      setOptimistic((current) => ({ ...current, [kind]: null }))
      setKindPending(kind, 'remove')

      try {
        await removeProfileImage(kind)
        await syncAfterMutation()
      } catch (mutationError) {
        setOptimistic((current) => {
          const next = { ...current }
          delete next[kind]
          return next
        })
        setError(
          mutationError instanceof Error
            ? mutationError.message
            : "Couldn't remove that image.",
        )
      } finally {
        setKindPending(kind, null)
      }
    },
    [setKindPending, syncAfterMutation],
  )

  return {
    avatarUrl,
    bannerUrl,
    error,
    upload,
    remove,
    isUploading: (kind: keyof ProfileImageUrls) => pending[kind] === 'upload',
    isRemoving: (kind: keyof ProfileImageUrls) => pending[kind] === 'remove',
    isBusy: (kind: keyof ProfileImageUrls) => Boolean(pending[kind]),
  }
}
