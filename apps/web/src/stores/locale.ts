import { defineStore } from 'pinia'
import { i18n, loadLocale, locales, type Locale } from '../i18n'

function detectLocale(): Locale {
  const saved = localStorage.getItem('aw:locale')
  if (saved && locales.includes(saved as Locale)) return saved as Locale
  for (const candidate of navigator.languages) {
    const language = candidate.toLowerCase()
    if (language.startsWith('pt')) return 'pt-BR'
    if (language.startsWith('es')) return 'es'
    if (language.startsWith('en')) return 'en'
  }
  return 'pt-BR'
}

export const useLocaleStore = defineStore('locale', {
  state: () => ({ current: detectLocale() as Locale }),
  actions: {
    async initialize() { await this.setLocale(this.current, false) },
    async setLocale(locale: Locale, persist = true) {
      await loadLocale(locale)
      this.current = locale
      i18n.global.locale.value = locale
      document.documentElement.lang = locale
      const ogLocale = document.querySelector<HTMLMetaElement>('meta[property="og:locale"]')
      if (ogLocale) ogLocale.content = locale.replace('-', '_')
      if (persist) localStorage.setItem('aw:locale', locale)
    },
  },
})
