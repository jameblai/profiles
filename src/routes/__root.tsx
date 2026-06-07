import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getSession } from '#/lib/auth.functions'
import { authClient } from '#/lib/auth-client'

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
})

function RootLayout() {
  const { session } = Route.useRouteContext()

  async function handleSignOut() {
    await authClient.signOut()
    window.location.href = '/'
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="h-16 shrink-0 border-b border-border bg-background">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4">
          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Profiles
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            {session?.user ? (
              <>
                <Link
                  to="/profile/edit"
                  className="font-medium text-muted-foreground hover:text-foreground"
                >
                  Edit profile
                </Link>
                {session.user.username ? (
                  <Link
                    to="/$username"
                    params={{ username: session.user.username }}
                    className="font-medium text-muted-foreground hover:text-foreground"
                  >
                    @{session.user.username}
                  </Link>
                ) : null}
                <span className="text-muted-foreground">
                  {session.user.name}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="font-medium text-foreground underline"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="font-medium text-muted-foreground hover:text-foreground"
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

      <main className="flex w-full flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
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
