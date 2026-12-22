import { createI18n } from 'vue-i18n'
import ptLanding from './locales/pt-BR/landing'
import ptCommon from './locales/pt-BR/common'
import ptAuth from './locales/pt-BR/auth'
import ptShell from './locales/pt-BR/shell'
import ptDiscover from './locales/pt-BR/discover'

export type Locale = 'pt-BR' | 'en' | 'es'
export const locales: Locale[] = ['pt-BR', 'en', 'es']
export const localePaths: Record<Locale, string> = { 'pt-BR': '', en: '/en', es: '/es' }
export const localeLabels: Record<Locale, string> = { 'pt-BR': 'Português', en: 'English', es: 'Español' }
export const MessageSchema = { landing: ptLanding, common: ptCommon, auth: ptAuth, shell: ptShell, discover: ptDiscover }
export type MessageSchema = typeof MessageSchema

declare module 'vue-i18n' {
  interface DefineLocaleMessage extends MessageSchema {}
}

export const i18n = createI18n<[MessageSchema], Locale, false>({
  legacy: false,
  locale: 'pt-BR',
  fallbackLocale: 'pt-BR',
  messages: { 'pt-BR': { landing: ptLanding, common: ptCommon, auth: ptAuth, shell: ptShell, discover: ptDiscover } } as Record<Locale, MessageSchema>,
})

type LocaleMessages = MessageSchema
const loaders: Record<Locale, () => Promise<LocaleMessages>> = {
  'pt-BR': async () => ({ landing: (await import('./locales/pt-BR/landing')).default, common: (await import('./locales/pt-BR/common')).default, auth: (await import('./locales/pt-BR/auth')).default, shell: (await import('./locales/pt-BR/shell')).default, discover: (await import('./locales/pt-BR/discover')).default }),
  en: async () => ({ landing: (await import('./locales/en/landing')).default as typeof ptLanding, common: (await import('./locales/en/common')).default as typeof ptCommon, auth: (await import('./locales/en/auth')).default as typeof ptAuth, shell: (await import('./locales/en/shell')).default as typeof ptShell, discover: (await import('./locales/en/discover')).default as typeof ptDiscover }),
  es: async () => ({ landing: (await import('./locales/es/landing')).default as typeof ptLanding, common: (await import('./locales/es/common')).default as typeof ptCommon, auth: (await import('./locales/es/auth')).default as typeof ptAuth, shell: (await import('./locales/es/shell')).default as typeof ptShell, discover: (await import('./locales/es/discover')).default as typeof ptDiscover }),
}

export async function loadLocale(locale: Locale): Promise<void> {
  const composer = i18n.global
  if (composer.availableLocales.includes(locale)) return
  composer.setLocaleMessage(locale, await loaders[locale]())
}
