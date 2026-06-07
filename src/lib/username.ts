export const USERNAME_MIN_LENGTH = 3
export const USERNAME_MAX_LENGTH = 30
export const USERNAME_PATTERN = /^[a-z0-9_-]+$/

export const RESERVED_USERNAMES = new Set([
  'api',
  'login',
  'profile',
  'signup',
  'u',
])

export function isValidUsername(value: string): boolean {
  return (
    value.length >= USERNAME_MIN_LENGTH &&
    value.length <= USERNAME_MAX_LENGTH &&
    USERNAME_PATTERN.test(value) &&
    !RESERVED_USERNAMES.has(value)
  )
}
