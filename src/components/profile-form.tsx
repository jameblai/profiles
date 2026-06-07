import { useForm } from '@tanstack/react-form'
import { Link2, Plus } from 'lucide-react'
import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'

import { FormAlert } from '#/components/form-alert'
import { ProfileEditCard } from '#/components/profile-edit-card'
import { ReorderActions } from '#/components/reorder-actions'
import { SocialIcon } from '#/components/social-icon'
import { Button } from '#/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import { moveItem } from '#/lib/move-item'
import { saveProfile } from '#/lib/profile.functions'
import {
  createEmptyProfileLink,
  createEmptySocialLink,
  profileFormSchema,
} from '#/lib/profile/schemas'
import type { ProfileFormValues } from '#/lib/profile/schemas'
import { cleanSocialUrl, previewSocialPlatform } from '#/lib/social-url'

type ProfileFormProps = {
  initialValues: ProfileFormValues
  isNewProfile: boolean
}

export function ProfileForm({ initialValues, isNewProfile }: ProfileFormProps) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: initialValues,
    validators: {
      onSubmit: profileFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null)

      try {
        await saveProfile({ data: value })
        await router.invalidate()
      } catch (error) {
        setServerError(
          error instanceof Error
            ? error.message
            : "Couldn't save your changes.",
        )
      }
    },
  })

  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <ProfileEditCard title="About" description="Tell people about yourself.">
        <FieldGroup>
          <form.Field name="description">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid}>
                  <Textarea
                    id="profile-description"
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={isInvalid}
                    aria-label="About"
                    placeholder="Designer, developer, coffee enthusiast..."
                    rows={4}
                  />
                  {isInvalid ? (
                    <FieldError errors={field.state.meta.errors} />
                  ) : null}
                </Field>
              )
            }}
          </form.Field>
        </FieldGroup>
      </ProfileEditCard>

      <ProfileEditCard
        title="Social links"
        description="Paste a link to Instagram, GitHub, X, or anywhere else you're active."
      >
        <FieldGroup>
          <form.Field name="socials" mode="array">
            {(field) => (
              <div className="flex flex-col gap-2">
                {field.state.value.map((social, index) => (
                  <form.Field key={social.id} name={`socials[${index}].url`}>
                    {(urlField) => {
                      const isInvalid =
                        urlField.state.meta.isTouched &&
                        !urlField.state.meta.isValid
                      const platform = previewSocialPlatform(
                        urlField.state.value,
                      )

                      return (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <div className="flex size-8 shrink-0 items-center justify-center text-muted-foreground">
                              {platform ? (
                                <SocialIcon platform={platform} size={18} />
                              ) : (
                                <Link2 className="size-4 opacity-40" />
                              )}
                            </div>
                            <Input
                              type="url"
                              className="min-w-0 flex-1"
                              value={urlField.state.value}
                              onBlur={() => {
                                urlField.handleBlur()

                                try {
                                  const cleaned = cleanSocialUrl(
                                    urlField.state.value,
                                  )
                                  if (cleaned !== urlField.state.value) {
                                    urlField.handleChange(cleaned)
                                  }
                                } catch {
                                  // Keep raw input until it becomes valid.
                                }
                              }}
                              onChange={(event) =>
                                urlField.handleChange(event.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder="https://instagram.com/username"
                            />
                            <ReorderActions
                              index={index}
                              length={field.state.value.length}
                              removeLabel="Remove social"
                              onMoveUp={() =>
                                field.handleChange(
                                  moveItem(field.state.value, index, 'up'),
                                )
                              }
                              onMoveDown={() =>
                                field.handleChange(
                                  moveItem(field.state.value, index, 'down'),
                                )
                              }
                              onRemove={() => field.removeValue(index)}
                            />
                          </div>
                          {isInvalid ? (
                            <FieldError errors={urlField.state.meta.errors} />
                          ) : null}
                        </div>
                      )
                    }}
                  </form.Field>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => field.pushValue(createEmptySocialLink())}
                >
                  <Plus data-icon="inline-start" />
                  Add social link
                </Button>
              </div>
            )}
          </form.Field>
        </FieldGroup>
      </ProfileEditCard>

      <ProfileEditCard
        title="Links"
        description="Add buttons to anything you want people to visit."
      >
        <FieldGroup>
          <form.Field name="links" mode="array">
            {(field) => (
              <div className="flex flex-col gap-4">
                {field.state.value.map((link, index) => (
                  <div
                    key={link.id}
                    className="flex flex-col gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0"
                  >
                    <form.Field name={`links[${index}].title`}>
                      {(titleField) => {
                        const isInvalid =
                          titleField.state.meta.isTouched &&
                          !titleField.state.meta.isValid

                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Title</FieldLabel>
                            <Input
                              value={titleField.state.value}
                              onBlur={titleField.handleBlur}
                              onChange={(event) =>
                                titleField.handleChange(event.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder="My portfolio"
                            />
                            {isInvalid ? (
                              <FieldError
                                errors={titleField.state.meta.errors}
                              />
                            ) : null}
                          </Field>
                        )
                      }}
                    </form.Field>

                    <form.Field name={`links[${index}].url`}>
                      {(urlField) => {
                        const isInvalid =
                          urlField.state.meta.isTouched &&
                          !urlField.state.meta.isValid

                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Link</FieldLabel>
                            <Input
                              type="url"
                              value={urlField.state.value}
                              onBlur={urlField.handleBlur}
                              onChange={(event) =>
                                urlField.handleChange(event.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder="https://example.com"
                            />
                            {isInvalid ? (
                              <FieldError errors={urlField.state.meta.errors} />
                            ) : null}
                          </Field>
                        )
                      }}
                    </form.Field>

                    <div className="flex justify-end gap-1">
                      <ReorderActions
                        index={index}
                        length={field.state.value.length}
                        removeLabel="Remove link"
                        onMoveUp={() =>
                          field.handleChange(
                            moveItem(field.state.value, index, 'up'),
                          )
                        }
                        onMoveDown={() =>
                          field.handleChange(
                            moveItem(field.state.value, index, 'down'),
                          )
                        }
                        onRemove={() => field.removeValue(index)}
                      />
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => field.pushValue(createEmptyProfileLink())}
                >
                  <Plus data-icon="inline-start" />
                  Add link
                </Button>
              </div>
            )}
          </form.Field>
        </FieldGroup>
      </ProfileEditCard>

      <div className="flex flex-col gap-3">
        {serverError ? <FormAlert message={serverError} /> : null}

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isNewProfile
                  ? 'Publish profile'
                  : 'Save changes'}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}
