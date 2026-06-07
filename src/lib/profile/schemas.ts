import * as z from 'zod'

import { generateId } from '#/lib/generate-id'
import {
  isHttpUrl,
  normalizeHttpUrl,
  parseSocialUrl,
  SOCIAL_PLATFORMS,
} from '#/lib/social-url'
import {
  RESERVED_USERNAMES,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from '#/lib/username'

export const usernameSchema = z
  .string()
  .min(USERNAME_MIN_LENGTH, 'Username must be at least 3 characters.')
  .max(USERNAME_MAX_LENGTH, 'Username must be at most 30 characters.')
  .regex(
    USERNAME_PATTERN,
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
  id: z.string(),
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
  id: z.string(),
  title: z.string().min(1, 'Title is required.').max(100),
  url: z
    .url('Enter a valid link.')
    .refine(isHttpUrl, 'Enter an HTTP or HTTPS link.'),
})

export const profileFormSchema = z.object({
  description: z.string().max(500, 'Keep it under 500 characters.'),
  socials: z.array(profileSocialSchema),
  links: z.array(profileLinkSchema),
})

export const saveProfileSchema = profileFormSchema.transform((data) => ({
  description: data.description.trim() || undefined,
  socials: data.socials.map((social) => parseSocialUrl(social.url)),
  links: data.links.map(({ title, url }) => ({
    title: title.trim(),
    url: normalizeHttpUrl(url),
  })),
}))

export const socialPlatformSchema = z.enum(SOCIAL_PLATFORMS)

export type ProfileFormValues = z.infer<typeof profileFormSchema>
export type ProfileSocialFormValues = z.infer<typeof profileSocialFormSchema>
export type ProfileLinkValues = z.infer<typeof profileLinkSchema>

export function createEmptySocialLink(): ProfileSocialFormValues {
  return { id: generateId(), url: '' }
}

export function createEmptyProfileLink(): ProfileLinkValues {
  return { id: generateId(), title: '', url: '' }
}
