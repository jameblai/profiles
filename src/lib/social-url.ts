export const SOCIAL_PLATFORMS = [
  'instagram',
  'github',
  'linkedin',
  'tiktok',
  'twitter',
  'youtube',
  'facebook',
  'twitch',
  'threads',
  'discord',
] as const

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

const HOSTNAME_PLATFORM: Array<{
  hosts: Array<string>
  platform: SocialPlatform
}> = [
  { hosts: ['instagram.com'], platform: 'instagram' },
  { hosts: ['github.com'], platform: 'github' },
  { hosts: ['linkedin.com'], platform: 'linkedin' },
  { hosts: ['tiktok.com'], platform: 'tiktok' },
  { hosts: ['twitter.com', 'x.com'], platform: 'twitter' },
  {
    hosts: ['youtube.com', 'youtu.be', 'm.youtube.com'],
    platform: 'youtube',
  },
  {
    hosts: ['facebook.com', 'fb.com', 'm.facebook.com'],
    platform: 'facebook',
  },
  { hosts: ['twitch.tv'], platform: 'twitch' },
  { hosts: ['threads.net'], platform: 'threads' },
  { hosts: ['discord.com', 'discordapp.com'], platform: 'discord' },
]

export function normalizeHostname(hostname: string): string {
  return hostname.replace(/^www\./, '').toLowerCase()
}

export function detectSocialPlatform(url: string): SocialPlatform | null {
  try {
    const hostname = normalizeHostname(new URL(url).hostname)

    for (const entry of HOSTNAME_PLATFORM) {
      if (entry.hosts.includes(hostname)) {
        return entry.platform
      }
    }

    return null
  } catch {
    return null
  }
}

export function previewSocialPlatform(input: string): SocialPlatform | null {
  const trimmed = input.trim()
  if (!trimmed) {
    return null
  }

  try {
    const platform = detectSocialPlatform(cleanSocialUrl(trimmed))
    if (platform) {
      return platform
    }
  } catch {
    // Fall through to partial hostname matching while typing.
  }

  const lower = trimmed.toLowerCase()

  for (const entry of HOSTNAME_PLATFORM) {
    for (const host of entry.hosts) {
      if (lower.includes(host)) {
        return entry.platform
      }
    }
  }

  return null
}

export function cleanSocialUrl(input: string): string {
  const trimmed = input.trim()
  const withProtocol =
    trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`

  const parsed = new URL(withProtocol)
  parsed.search = ''
  parsed.hash = ''

  if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
    parsed.pathname = parsed.pathname.slice(0, -1)
  }

  return parsed.toString()
}

export function normalizeHttpUrl(input: string): string {
  const parsed = new URL(input.trim())

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('URL must use http or https.')
  }

  return parsed.toString()
}

export function isHttpUrl(input: string): boolean {
  try {
    normalizeHttpUrl(input)
    return true
  } catch {
    return false
  }
}

export function parseSocialUrl(input: string): {
  platform: SocialPlatform
  url: string
} {
  const url = cleanSocialUrl(input)
  const platform = detectSocialPlatform(url)

  if (!platform) {
    throw new Error('Unsupported social platform URL.')
  }

  return { platform, url }
}

export function legacySocialValueToUrl(
  platform: SocialPlatform,
  value: string,
): string {
  const trimmed = value.trim()

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return cleanSocialUrl(trimmed)
  }

  const handle = trimmed.replace(/^@/, '')

  switch (platform) {
    case 'instagram':
      return cleanSocialUrl(`https://instagram.com/${handle}`)
    case 'github':
      return cleanSocialUrl(`https://github.com/${handle}`)
    case 'linkedin':
      return cleanSocialUrl(`https://linkedin.com/in/${handle}`)
    case 'tiktok':
      return cleanSocialUrl(`https://tiktok.com/@${handle}`)
    case 'twitter':
      return cleanSocialUrl(`https://x.com/${handle}`)
    case 'youtube':
      return cleanSocialUrl(
        handle.startsWith('@')
          ? `https://youtube.com/${handle}`
          : `https://youtube.com/@${handle}`,
      )
    case 'facebook':
      return cleanSocialUrl(`https://facebook.com/${handle}`)
    case 'twitch':
      return cleanSocialUrl(`https://twitch.tv/${handle}`)
    case 'threads':
      return cleanSocialUrl(`https://threads.net/@${handle}`)
    case 'discord':
      return cleanSocialUrl(`https://discord.com/users/${handle}`)
  }
}
