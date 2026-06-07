import {
  Camera,
  ChevronDown,
  Loader2,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import { useRef } from 'react'
import type { RefObject } from 'react'

import { ProfileBanner } from '#/components/profile-banner'
import { useProfileImages } from '#/hooks/use-profile-images'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FieldDescription, FieldLegend, FieldSet } from '@/components/ui/field'
import type { ProfileImageUrls } from '#/lib/profile-image-api'
import { getUserInitials } from '#/lib/user-initials'

type ProfileImagesEditorProps = {
  username: string
  name: string
  sources: ProfileImageUrls
}

type ImageActionMenuProps = {
  displayName: string
  hasImage: boolean
  busy: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onPickFile: () => void
  onRemove: () => void
}

function ImageActionMenu({
  displayName,
  hasImage,
  busy,
  inputRef,
  onPickFile,
  onRemove,
}: ImageActionMenuProps) {
  if (!hasImage) {
    return (
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? (
          <Loader2 className="animate-spin" data-icon="inline-start" />
        ) : (
          <Camera data-icon="inline-start" />
        )}
        Add {displayName}
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={busy}
        render={<Button variant="secondary" size="sm" />}
      >
        {busy ? (
          <Loader2 className="animate-spin" data-icon="inline-start" />
        ) : (
          <Camera data-icon="inline-start" />
        )}
        Change {displayName}
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled={busy} onClick={onPickFile}>
          <Upload />
          Upload new {displayName}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          disabled={busy}
          onClick={onRemove}
        >
          <Trash2 />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ProfileImagesEditor({
  username,
  name,
  sources,
}: ProfileImagesEditorProps) {
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const bannerInputRef = useRef<HTMLInputElement>(null)
  const { avatarUrl, bannerUrl, error, upload, remove, isBusy } =
    useProfileImages({ sources })
  const initials = getUserInitials(name)

  function pickFile(inputRef: RefObject<HTMLInputElement | null>) {
    inputRef.current?.click()
  }

  return (
    <FieldSet className="mb-8">
      <FieldLegend>Photos</FieldLegend>
      <FieldDescription>
        Add a profile photo and cover image to personalize your profile.
      </FieldDescription>

      <div className="relative overflow-hidden rounded-xl border">
        <ProfileBanner bannerImage={bannerUrl} username={username} />

        <div className="absolute right-3 top-3">
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => {
              void upload('banner', event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <ImageActionMenu
            displayName="cover"
            hasImage={Boolean(bannerUrl)}
            busy={isBusy('banner')}
            inputRef={bannerInputRef}
            onPickFile={() => pickFile(bannerInputRef)}
            onRemove={() => void remove('banner')}
          />
        </div>

        <div className="flex flex-col items-center gap-3 pb-6">
          <div className="-mt-12">
            <Avatar
              key={avatarUrl ?? 'fallback'}
              className="size-24 ring-4 ring-background"
            >
              {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
              <AvatarFallback className="text-xl font-semibold">
                {initials ? initials : <User className="size-10" aria-hidden />}
              </AvatarFallback>
            </Avatar>
          </div>

          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => {
              void upload('avatar', event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <ImageActionMenu
            displayName="photo"
            hasImage={Boolean(avatarUrl)}
            busy={isBusy('avatar')}
            inputRef={avatarInputRef}
            onPickFile={() => pickFile(avatarInputRef)}
            onRemove={() => void remove('avatar')}
          />
        </div>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </FieldSet>
  )
}
