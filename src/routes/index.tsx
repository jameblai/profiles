import { Link, createFileRoute } from '@tanstack/react-router'
import { Globe, Link2, Share2 } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 md:py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
        One profile for everything you share
      </h1>

      <p className="mt-4 text-lg text-muted-foreground">
        Pick a username, add links and socials, and share a single page with
        your audience.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/signup" className={cn(buttonVariants({ size: 'lg' }))}>
          Create your profile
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
          title="Custom username"
          description="Get a URL like profiles.app/you"
        />
        <Feature
          icon={Link2}
          title="Links & content"
          description="Add projects, stores, and anything else"
        />
        <Feature
          icon={Share2}
          title="Social profiles"
          description="Connect Instagram, GitHub, and more"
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
