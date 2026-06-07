import { useEffect, useState } from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'

const THEME_STORAGE_KEY = 'profiles-theme'
const THEME_VALUES = new Set<ThemePreference>(['light', 'dark', 'system'])

function isThemePreference(value: string | null): value is ThemePreference {
  return value !== null && THEME_VALUES.has(value as ThemePreference)
}

export function getStoredThemePreference(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'system'
  }

  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
  return isThemePreference(storedTheme) ? storedTheme : 'system'
}

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function applyThemePreference(theme: ThemePreference) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return
  }

  const resolvedTheme = theme === 'system' ? getSystemTheme() : theme
  document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
  document.documentElement.style.colorScheme = resolvedTheme
}

export function useThemePreference() {
  const [theme, setTheme] = useState<ThemePreference>(getStoredThemePreference)

  useEffect(() => {
    applyThemePreference(theme)

    if (theme !== 'system') {
      return undefined
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemThemeChange = () => applyThemePreference('system')

    mediaQuery.addEventListener('change', handleSystemThemeChange)
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }
  }, [theme])

  useEffect(() => {
    function handleStorageChange(event: StorageEvent) {
      if (event.key !== THEME_STORAGE_KEY) {
        return
      }

      setTheme(isThemePreference(event.newValue) ? event.newValue : 'system')
    }

    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  function updateTheme(nextTheme: ThemePreference) {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    setTheme(nextTheme)
    applyThemePreference(nextTheme)
  }

  return { theme, setTheme: updateTheme }
}
