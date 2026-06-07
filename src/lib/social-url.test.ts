import { describe, expect, it } from 'vite-plus/test'

import {
  cleanSocialUrl,
  detectSocialPlatform,
  isHttpUrl,
  legacySocialValueToUrl,
  normalizeHttpUrl,
  parseSocialUrl,
  previewSocialPlatform,
} from '#/lib/social-url'

describe('social URL helpers', () => {
  it('normalizes social URLs before saving', () => {
    expect(cleanSocialUrl(' instagram.com/example/?ref=profile#top ')).toBe(
      'https://instagram.com/example',
    )
  })

  it('detects supported social platforms by hostname', () => {
    expect(detectSocialPlatform('https://github.com/example')).toBe('github')
    expect(detectSocialPlatform('https://x.com/example')).toBe('twitter')
    expect(detectSocialPlatform('https://example.com')).toBeNull()
  })

  it('previews platforms while the user is typing', () => {
    expect(previewSocialPlatform('www.tiktok.com/@example')).toBe('tiktok')
  })

  it('parses supported social URLs into platform and normalized URL', () => {
    expect(parseSocialUrl('https://youtube.com/@example?utm=1')).toEqual({
      platform: 'youtube',
      url: 'https://youtube.com/@example',
    })
  })

  it('rejects unsupported social URLs', () => {
    expect(() => parseSocialUrl('https://example.com/me')).toThrow(
      'Unsupported social platform URL.',
    )
  })

  it('converts legacy social handles to full URLs', () => {
    expect(legacySocialValueToUrl('github', '@example')).toBe(
      'https://github.com/example',
    )
  })

  it('only accepts HTTP URLs for general profile links', () => {
    expect(isHttpUrl('https://example.com/path')).toBe(true)
    expect(isHttpUrl('http://example.com/path')).toBe(true)
    expect(isHttpUrl('mailto:test@example.com')).toBe(false)
    expect(() => normalizeHttpUrl('ftp://example.com/file')).toThrow(
      'URL must use http or https.',
    )
  })
})
