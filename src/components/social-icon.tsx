import {
  SiDiscord,
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiThreads,
  SiTiktok,
  SiTwitch,
  SiX,
  SiYoutube,
} from '@icons-pack/react-simple-icons'
import { Linkedin } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'

import { cn } from '#/lib/utils'
import type { SocialPlatform } from '#/lib/social-url'

type SimpleIconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string; color?: string }
>

const PLATFORM_ICONS: Record<
  SocialPlatform,
  { Icon: SimpleIconComponent; title: string }
> = {
  instagram: { Icon: SiInstagram, title: 'Instagram' },
  github: { Icon: SiGithub, title: 'GitHub' },
  linkedin: { Icon: Linkedin, title: 'LinkedIn' },
  tiktok: { Icon: SiTiktok, title: 'TikTok' },
  twitter: { Icon: SiX, title: 'X' },
  youtube: { Icon: SiYoutube, title: 'YouTube' },
  facebook: { Icon: SiFacebook, title: 'Facebook' },
  twitch: { Icon: SiTwitch, title: 'Twitch' },
  threads: { Icon: SiThreads, title: 'Threads' },
  discord: { Icon: SiDiscord, title: 'Discord' },
}

type SocialIconProps = {
  platform: SocialPlatform
  size?: number
  className?: string
}

export function SocialIcon({
  platform,
  size = 20,
  className,
}: SocialIconProps) {
  const { Icon } = PLATFORM_ICONS[platform]
  const iconClassName = cn('text-foreground', className)

  if (platform === 'linkedin') {
    return <Linkedin aria-hidden className={iconClassName} size={size} />
  }

  return (
    <Icon
      aria-hidden
      className={iconClassName}
      color="currentColor"
      size={size}
    />
  )
}

export function getSocialPlatformTitle(platform: SocialPlatform): string {
  return PLATFORM_ICONS[platform].title
}
