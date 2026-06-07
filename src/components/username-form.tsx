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
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authClient } from '#/lib/auth-client'
import { usernameFormSchema } from '#/lib/profile/schemas'

type UsernameFormProps = {
  currentUsername: string | null
}

export function UsernameForm({ currentUsername }: UsernameFormProps) {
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

    await authClient.updateUser(
      { username: nextUsername },
      {
        onSuccess: async () => {
          setConfirmOpen(false)
          setPendingUsername(null)
          await router.invalidate()
        },
        onError: (ctx) => {
          setServerError(ctx.error.message)
        },
      },
    )

    setIsSaving(false)
  }

  return (
    <>
      <form
        className="mb-8"
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field
            name="username"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="profile-username">Username</FieldLabel>
                  <Input
                    id="profile-username"
                    name={field.name}
                    type="text"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) =>
                      field.handleChange(event.target.value.toLowerCase())
                    }
                    aria-invalid={isInvalid}
                    autoComplete="username"
                    placeholder="yourname"
                  />
                  {isInvalid ? (
                    <FieldError errors={field.state.meta.errors} />
                  ) : null}
                </Field>
              )
            }}
          />

          {serverError ? (
            <p className="text-sm text-destructive" role="alert">
              {serverError}
            </p>
          ) : null}

          <form.Subscribe
            selector={(state) => ({
              isSubmitting: state.isSubmitting,
              username: state.values.username,
            })}
            children={({ isSubmitting, username }) => (
              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  isSaving ||
                  username.trim() === (currentUsername ?? '')
                }
              >
                {currentUsername ? 'Save' : 'Continue'}
              </Button>
            )}
          />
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
