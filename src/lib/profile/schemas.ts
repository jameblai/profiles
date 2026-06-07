import * as z from 'zod'

import { parseSocialUrl } from '#/lib/social-url'

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters.')
  .max(30, 'Username must be at most 30 characters.')
  .regex(
    /^[a-z0-9_-]+$/,
    'Username can only contain lowercase letters, numbers, underscores, and hyphens.',
  )

export const profileSocialFormSchema = z.object({
  url: z.url('Enter a valid URL.'),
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
  { message: 'Enter a supported social profile URL.' },
)

export const profileLinkSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(100),
  url: z.url('Enter a valid URL.'),
})

export const profileFormSchema = z.object({
  description: z
    .string()
    .max(500, 'Description must be at most 500 characters.'),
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
