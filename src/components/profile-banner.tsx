import { generateGradient } from '#/lib/gradient'
import { cn } from '#/lib/utils'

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

  const gradient = generateGradient(username)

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
