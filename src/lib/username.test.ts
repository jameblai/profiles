import { describe, expect, it } from 'vite-plus/test'

import { isValidUsername } from '#/lib/username'

describe('isValidUsername', () => {
  it('accepts lowercase usernames with numbers and separators', () => {
    expect(isValidUsername('james_123')).toBe(true)
    expect(isValidUsername('james-123')).toBe(true)
  })

  it('rejects invalid or reserved usernames', () => {
    expect(isValidUsername('ab')).toBe(false)
    expect(isValidUsername('James')).toBe(false)
    expect(isValidUsername('profile')).toBe(false)
  })
})
