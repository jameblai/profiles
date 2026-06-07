import { Link } from '@tanstack/react-router'

import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export function NotFoundPage() {
  return (
    <section className="container flex flex-1 flex-col items-center justify-center py-16 text-center">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="mt-3 text-balance text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or may have been
        moved.
      </p>
      <Link to="/" className={cn(buttonVariants(), 'mt-8')}>
        Back to home
      </Link>
    </section>
  )
}
