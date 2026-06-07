import { describe, expect, it } from 'vite-plus/test'

import { resolveProfileImageUrl } from '#/lib/profile-image-api'
import type {
  ProfileImageOptimistic,
  ProfileImageUrls,
} from '#/lib/profile-image-api'

describe('resolveProfileImageUrl', () => {
  const sources: ProfileImageUrls = {
    avatar: '/avatar.png',
    banner: '/banner.png',
  }

  it('uses source URLs by default', () => {
    expect(resolveProfileImageUrl('avatar', sources, {})).toBe('/avatar.png')
  })

  it('prefers optimistic values, including removals', () => {
    const optimistic: ProfileImageOptimistic = {
      avatar: null,
      banner: '/new-banner.png',
    }

    expect(resolveProfileImageUrl('avatar', sources, optimistic)).toBeNull()
    expect(resolveProfileImageUrl('banner', sources, optimistic)).toBe(
      '/new-banner.png',
    )
  })
})
