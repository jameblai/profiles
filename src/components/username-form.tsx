import { useForm } from '@tanstack/react-form'
import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog'
import { FormAlert } from '#/components/form-alert'
import { FormTextField } from '#/components/form-text-field'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { authClient } from '#/lib/auth-client'
import { usernameFormSchema } from '#/lib/profile/schemas'

type UsernameFormProps = {
  currentUsername: string | null
  hideFieldLabel?: boolean
}

export function UsernameForm({
  currentUsername,
  hideFieldLabel = false,
}: UsernameFormProps) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingUsername, setPendingUsername] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm({
    defaultValues: {
      username: currentUsername ?? '',
    },
    validators: {
      onSubmit: usernameFormSchema,
    },
    onSubmit: async ({ value }) => {
      const nextUsername = value.username.trim()

      if (nextUsername === (currentUsername ?? '')) {
        return
      }

      if (currentUsername) {
        setPendingUsername(nextUsername)
        setConfirmOpen(true)
        return
      }

      await saveUsername(nextUsername)
    },
  })

  async function saveUsername(nextUsername: string) {
    setServerError(null)
    setIsSaving(true)

    const { error } = await authClient.updateUser({
      username: nextUsername,
      displayUsername: nextUsername,
    })

    if (error) {
      setServerError(error.message ?? "Couldn't save your username.")
      setIsSaving(false)
      return
    }

    setConfirmOpen(false)
    setPendingUsername(null)
    await authClient.getSession()
    await router.invalidate()
    setIsSaving(false)
  }

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="username">
            {(field) => (
              <FormTextField
                field={field}
                id="profile-username"
                label="Username"
                hideLabel={hideFieldLabel}
                autoComplete="username"
                placeholder="yourname"
                onChange={(value) => field.handleChange(value.toLowerCase())}
              />
            )}
          </form.Field>

          {serverError ? <FormAlert message={serverError} /> : null}

          <form.Subscribe
            selector={(state) => ({
              isSubmitting: state.isSubmitting,
              username: state.values.username,
            })}
          >
            {({ isSubmitting, username }) => (
              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  isSaving ||
                  username.trim() === (currentUsername ?? '')
                }
              >
                {currentUsername ? 'Save username' : 'Continue'}
              </Button>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open)
          if (!open) {
            setPendingUsername(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change your username?</AlertDialogTitle>
            <AlertDialogDescription>
              Links to @{currentUsername} will stop working. Update anywhere
              you&apos;ve shared your old link before continuing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              type="button"
              disabled={isSaving || !pendingUsername}
              onClick={() => {
                if (pendingUsername) {
                  void saveUsername(pendingUsername)
                }
              }}
            >
              {isSaving ? 'Saving...' : 'Change username'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
