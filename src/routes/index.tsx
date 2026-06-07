import { Link, createFileRoute } from '@tanstack/react-router'
import { Globe, Link2, Share2 } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <section className="container max-w-4xl py-16 md:py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
        Your links, one simple profile
      </h1>

      <p className="mt-4 text-lg text-muted-foreground">
        Choose a name, add the links you care about, and share a single profile
        with anyone.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/signup" className={cn(buttonVariants({ size: 'lg' }))}>
          Get started
        </Link>
        <Link
          to="/login"
          className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
        >
          Sign in
        </Link>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-3">
        <Feature
          icon={Globe}
          title="A name that's yours"
          description="Pick something memorable and easy to share"
        />
        <Feature
          icon={Link2}
          title="All your links"
          description="Projects, shops, newsletters — whatever matters to you"
        />
        <Feature
          icon={Share2}
          title="Social links"
          description="Connect Instagram, GitHub, and more in one tap"
        />
      </ul>
    </section>
  )
}

function Feature({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Globe
  title: string
  description: string
}) {
  return (
    <li className="rounded-xl border border-border bg-background p-4">
      <Icon className="size-4 text-foreground" />
      <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-sm leading-snug text-muted-foreground">
        {description}
      </p>
    </li>
  )
}
