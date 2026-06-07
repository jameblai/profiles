import { Link } from '@tanstack/react-router'
import { ExternalLink, LogOut, Pencil, User } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { getUserInitials } from '#/lib/user-initials'
import { cn } from '#/lib/utils'

type UserMenuProps = {
  name: string
  image: string | null | undefined
  username: string | null | undefined
  displayUsername: string | null | undefined
}

export function UserMenu({
  name,
  image,
  username,
  displayUsername,
}: UserMenuProps) {
  const handle = displayUsername ?? username
  const initials = getUserInitials(name)

  async function handleSignOut() {
    const { authClient } = await import('#/lib/auth-client')

    await authClient.signOut()
    window.location.href = '/'
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${name} account menu`}
        render={
          <button
            type="button"
            className={cn(
              'inline-flex size-10 shrink-0 rounded-full border-0 bg-transparent p-0 shadow-none outline-none',
              'cursor-pointer transition-all',
              'hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
              'aria-expanded:bg-muted dark:aria-expanded:bg-input/50',
            )}
          />
        }
      >
        <Avatar
          key={image ?? 'fallback'}
          className={cn(
            'size-10 border border-border bg-background shadow-none after:hidden',
            'dark:border-input dark:bg-input/30',
          )}
        >
          {image ? <AvatarImage src={image} alt="" /> : null}
          <AvatarFallback className="text-sm">
            {initials ? initials : <User className="size-4" aria-hidden />}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">
                {name}
              </span>
              {handle ? (
                <span className="text-xs text-muted-foreground">@{handle}</span>
              ) : null}
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {username ? (
            <DropdownMenuItem
              render={<Link to="/u/$username" params={{ username }} />}
            >
              <ExternalLink />
              View profile
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem render={<Link to="/profile/edit" />}>
            <Pencil />
            Edit profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void handleSignOut()}>
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
