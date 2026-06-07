import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import * as z from 'zod'

import { FormAlert } from '#/components/form-alert'
import { FormTextField } from '#/components/form-text-field'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { authClient } from '#/lib/auth-client'

const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

export function LoginForm() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null)

      await authClient.signIn.email(value, {
        onSuccess: () => {
          void navigate({ to: '/profile/edit' })
        },
        onError: (ctx) => {
          setServerError(ctx.error.message)
        },
      })
    },
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="email">
          {(field) => (
            <FormTextField
              field={field}
              id="login-email"
              label="Email"
              type="email"
              autoComplete="email"
            />
          )}
        </form.Field>

        <form.Field name="password">
          {(field) => (
            <FormTextField
              field={field}
              id="login-password"
              label="Password"
              type="password"
              autoComplete="current-password"
            />
          )}
        </form.Field>

        {serverError ? <FormAlert message={serverError} /> : null}

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  )
}
