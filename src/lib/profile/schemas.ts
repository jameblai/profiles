import * as z from 'zod'

import { parseSocialUrl } from '#/lib/social-url'

const RESERVED_USERNAMES = new Set(['api', 'login', 'profile', 'signup', 'u'])

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters.')
  .max(30, 'Username must be at most 30 characters.')
  .regex(
    /^[a-z0-9_-]+$/,
    'Username can only contain lowercase letters, numbers, underscores, and hyphens.',
  )
  .refine(
    (value) => !RESERVED_USERNAMES.has(value),
    'This username is reserved.',
  )

export const usernameFormSchema = z.object({
  username: usernameSchema,
})

export const profileSocialFormSchema = z.object({
  url: z.url('Enter a valid link.'),
})

const profileSocialSchema = profileSocialFormSchema.refine(
  (social) => {
    try {
      parseSocialUrl(social.url)
      return true
    } catch {
      return false
    }
  },
  { message: "We don't recognize that social link yet." },
)

export const profileLinkSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(100),
  url: z.url('Enter a valid link.'),
})

export const profileFormSchema = z.object({
  description: z.string().max(500, 'Keep it under 500 characters.'),
  socials: z.array(profileSocialSchema),
  links: z.array(profileLinkSchema),
})

export const saveProfileSchema = profileFormSchema.transform((data) => ({
  description: data.description.trim() || undefined,
  socials: data.socials.map((social) => parseSocialUrl(social.url)),
  links: data.links,
}))

export type ProfileFormValues = z.infer<typeof profileFormSchema>
export type ProfileSocialFormValues = z.infer<typeof profileSocialFormSchema>
export type ProfileLinkValues = z.infer<typeof profileLinkSchema>
