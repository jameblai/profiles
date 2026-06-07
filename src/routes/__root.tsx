import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useMatches,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'

import { UserMenu } from '#/components/user-menu'
import { buttonVariants } from '#/components/ui/button'
import { NotFoundPage } from '#/pages/not-found-page'
import { cn } from '#/lib/utils'
import { getSession } from '#/lib/auth.functions'

type ShellUser = {
  name: string
  image?: string | null
  username?: string | null
  displayUsername?: string | null
}

const themeInitScript = `
(() => {
  try {
    const theme = window.localStorage.getItem('profiles-theme') || 'system'
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark = theme === 'dark' || (theme === 'system' && systemDark)

    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
  } catch {
  }
})()
`

export const Route = createRootRoute({
  beforeLoad: async () => {
    const session = await getSession()
    return { session }
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Profiles',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})

function RootLayout() {
  const { session } = Route.useRouteContext()
  const user = session?.user
  const matches = useMatches()
  const isPublicProfileRoute = matches.some(
    (match) =>
      'layout' in match.staticData && match.staticData.layout === 'minimal',
  )

  if (isPublicProfileRoute && !user) {
    return (
      <main className="flex min-h-dvh w-full items-center justify-center">
        <Outlet />
      </main>
    )
  }

  return <AppShell user={user} minimalMain={isPublicProfileRoute} />
}

function AppShell({
  user,
  minimalMain,
}: {
  user: ShellUser | null | undefined
  minimalMain: boolean
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-50 h-18 shrink-0 border-b border-border bg-background">
        <div className="container flex h-full items-center justify-between">
          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Profiles
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            {user ? (
              <UserMenu
                name={user.name}
                image={user.image}
                username={user.username}
                displayUsername={user.displayUsername}
              />
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'sm' }),
                  )}
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className={cn(buttonVariants({ size: 'sm' }))}
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main
        className={cn(
          'flex w-full flex-1 flex-col',
          minimalMain && 'items-center',
        )}
      >
        <Outlet />
      </main>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
