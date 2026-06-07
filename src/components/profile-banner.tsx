import { useEffect, useState } from 'react'

import { generateGradient } from '#/lib/gradient'
import type { ProfileGradient } from '#/lib/gradient'
import { cn } from '@/lib/utils'

type ProfileBannerProps = {
  bannerImage: string | null
  username: string
  className?: string
}

export function ProfileBanner({
  bannerImage,
  username,
  className,
}: ProfileBannerProps) {
  const [gradient, setGradient] = useState<ProfileGradient | null>(null)

  useEffect(() => {
    if (bannerImage) {
      return
    }

    void generateGradient(username).then(setGradient)
  }, [bannerImage, username])

  if (bannerImage) {
    return (
      <div
        className={cn(
          'relative h-36 w-full overflow-hidden bg-muted',
          className,
        )}
      >
        <img src={bannerImage} alt="" className="h-full w-full object-cover" />
      </div>
    )
  }

  if (!gradient) {
    return (
      <div
        className={cn('h-36 w-full animate-pulse bg-muted', className)}
        aria-hidden
      />
    )
  }

  return (
    <div
      className={cn('h-36 w-full', className)}
      style={{
        background: `linear-gradient(135deg, ${gradient.fromColor}, ${gradient.toColor})`,
      }}
      aria-hidden
    />
  )
}
