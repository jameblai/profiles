import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import * as z from 'zod'

import { FormAlert } from '#/components/form-alert'
import { FormTextField } from '#/components/form-text-field'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { authClient } from '#/lib/auth-client'
import { usernameSchema } from '#/lib/profile/schemas'

const signupSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  username: usernameSchema,
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

export function SignupForm() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      name: '',
      username: '',
      email: '',
      password: '',
    },
    validators: {
      onSubmit: signupSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null)

      await authClient.signUp.email(
        {
          email: value.email,
          password: value.password,
          name: value.name,
          username: value.username,
        },
        {
          onSuccess: () => {
            void navigate({ to: '/profile/edit' })
          },
          onError: (ctx) => {
            setServerError(ctx.error.message)
          },
        },
      )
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
        <form.Field name="name">
          {(field) => (
            <FormTextField
              field={field}
              id="signup-name"
              label="Name"
              autoComplete="name"
            />
          )}
        </form.Field>

        <form.Field name="username">
          {(field) => (
            <FormTextField
              field={field}
              id="signup-username"
              label="Username"
              autoComplete="username"
              placeholder="yourname"
              onChange={(value) => field.handleChange(value.toLowerCase())}
            />
          )}
        </form.Field>

        <form.Field name="email">
          {(field) => (
            <FormTextField
              field={field}
              id="signup-email"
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
              id="signup-password"
              label="Password"
              type="password"
              autoComplete="new-password"
            />
          )}
        </form.Field>

        {serverError ? <FormAlert message={serverError} /> : null}

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Getting started...' : 'Get started'}
            </Button>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  )
}
