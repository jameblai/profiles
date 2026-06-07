import { describe, expect, it } from 'vite-plus/test'

import {
  profileFormSchema,
  saveProfileSchema,
  usernameSchema,
} from '#/lib/profile/schemas'

describe('profile schemas', () => {
  it('accepts valid profile values', () => {
    expect(
      profileFormSchema.safeParse({
        description: 'Hello',
        socials: [{ id: 'social-1', url: 'https://github.com/example' }],
        links: [{ id: 'link-1', title: 'Site', url: 'https://example.com' }],
      }).success,
    ).toBe(true)
  })

  it('rejects non-HTTP profile links', () => {
    expect(
      profileFormSchema.safeParse({
        description: '',
        socials: [],
        links: [{ id: 'link-1', title: 'Email', url: 'mailto:test@test.com' }],
      }).success,
    ).toBe(false)
  })

  it('normalizes saved profile values', () => {
    expect(
      saveProfileSchema.parse({
        description: '  Hello  ',
        socials: [{ id: 'social-1', url: 'https://github.com/example?utm=1' }],
        links: [
          {
            id: 'link-1',
            title: '  Site  ',
            url: 'https://example.com/path',
          },
        ],
      }),
    ).toEqual({
      description: 'Hello',
      socials: [{ platform: 'github', url: 'https://github.com/example' }],
      links: [{ title: 'Site', url: 'https://example.com/path' }],
    })
  })

  it('rejects reserved usernames', () => {
    expect(usernameSchema.safeParse('api').success).toBe(false)
  })
})
