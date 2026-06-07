import { useForm } from '@tanstack/react-form'
import { ChevronDown, ChevronUp, Link2, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { SocialIcon } from '#/components/social-icon'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { moveItem } from '#/lib/move-item'
import { saveProfile } from '#/lib/profile.functions'
import { profileFormSchema } from '#/lib/profile/schemas'
import type { ProfileFormValues } from '#/lib/profile/schemas'
import { cleanSocialUrl, previewSocialPlatform } from '#/lib/social-url'

type ProfileFormProps = {
  initialValues: ProfileFormValues
  isNewProfile: boolean
  afterAbout?: ReactNode
}

export function ProfileForm({
  initialValues,
  isNewProfile,
  afterAbout,
}: ProfileFormProps) {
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
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field
          name="description"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="profile-description">About</FieldLabel>
                <Textarea
                  id="profile-description"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Designer, developer, coffee enthusiast..."
                  rows={4}
                />
                {isInvalid ? (
                  <FieldError errors={field.state.meta.errors} />
                ) : null}
              </Field>
            )
          }}
        />

        {afterAbout}

        <FieldSet>
          <FieldLegend>Social links</FieldLegend>
          <FieldDescription>
            Paste a link to Instagram, GitHub, X, or anywhere else you&apos;re
            active.
          </FieldDescription>

          <form.Field
            name="socials"
            mode="array"
            children={(field) => (
              <div className="flex flex-col gap-2">
                {field.state.value.map((_, index) => (
                  <form.Field
                    key={index}
                    name={`socials[${index}].url`}
                    children={(urlField) => {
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
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-sm"
                              disabled={index === 0}
                              onClick={() =>
                                field.handleChange(
                                  moveItem(field.state.value, index, 'up'),
                                )
                              }
                              aria-label="Move social up"
                            >
                              <ChevronUp />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-sm"
                              disabled={index === field.state.value.length - 1}
                              onClick={() =>
                                field.handleChange(
                                  moveItem(field.state.value, index, 'down'),
                                )
                              }
                              aria-label="Move social down"
                            >
                              <ChevronDown />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-sm"
                              onClick={() => field.removeValue(index)}
                              aria-label="Remove social"
                            >
                              <Trash2 />
                            </Button>
                          </div>
                          {isInvalid ? (
                            <FieldError errors={urlField.state.meta.errors} />
                          ) : null}
                        </div>
                      )
                    }}
                  />
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => field.pushValue({ url: '' })}
                >
                  <Plus data-icon="inline-start" />
                  Add social link
                </Button>
              </div>
            )}
          />
        </FieldSet>

        <FieldSet>
          <FieldLegend>Links</FieldLegend>
          <FieldDescription>
            Add buttons to anything you want people to visit.
          </FieldDescription>

          <form.Field
            name="links"
            mode="array"
            children={(field) => (
              <div className="flex flex-col gap-4">
                {field.state.value.map((_, index) => (
                  <Card key={index}>
                    <CardContent className="flex flex-col gap-3">
                      <form.Field
                        name={`links[${index}].title`}
                        children={(titleField) => {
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
                      />

                      <form.Field
                        name={`links[${index}].url`}
                        children={(urlField) => {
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
                                <FieldError
                                  errors={urlField.state.meta.errors}
                                />
                              ) : null}
                            </Field>
                          )
                        }}
                      />
                    </CardContent>

                    <CardFooter className="justify-end gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={index === 0}
                        onClick={() =>
                          field.handleChange(
                            moveItem(field.state.value, index, 'up'),
                          )
                        }
                        aria-label="Move link up"
                      >
                        <ChevronUp />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={index === field.state.value.length - 1}
                        onClick={() =>
                          field.handleChange(
                            moveItem(field.state.value, index, 'down'),
                          )
                        }
                        aria-label="Move link down"
                      >
                        <ChevronDown />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() => field.removeValue(index)}
                        aria-label="Remove link"
                      >
                        <Trash2 />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => field.pushValue({ title: '', url: '' })}
                >
                  <Plus data-icon="inline-start" />
                  Add link
                </Button>
              </div>
            )}
          />
        </FieldSet>

        {serverError ? <FieldError>{serverError}</FieldError> : null}

        <form.Subscribe
          selector={(state) => state.isSubmitting}
          children={(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isNewProfile
                  ? 'Publish profile'
                  : 'Save changes'}
            </Button>
          )}
        />
      </FieldGroup>
    </form>
  )
}
