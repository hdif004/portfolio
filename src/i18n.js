// src/i18n.js
import { createI18n } from 'vue-i18n'
import fr from './locales/fr.json'
import en from './locales/en.json'

export const SUPPORTED_LOCALES = ['fr', 'en']
export const DEFAULT_LOCALE = 'fr'

// Une URL par langue : `/` en français, `/en` en anglais. Chaque URL est pré-rendue dans sa
// langue ; le client lit donc la langue dans l'URL pour hydrater exactement le même contenu.
export const LOCALE_PATHS = { fr: '/', en: '/en' }

export function localeFromPath(pathname) {
  return /^\/en(\/|$)/.test(pathname) ? 'en' : DEFAULT_LOCALE
}

export function detectLocale() {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  return localeFromPath(window.location.pathname)
}

export function createAppI18n(locale = DEFAULT_LOCALE) {
  return createI18n({
    legacy: false,
    locale,
    fallbackLocale: DEFAULT_LOCALE,
    messages: { fr, en },
  })
}
