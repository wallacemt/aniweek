import { createI18n } from 'vue-i18n'
import ptLanding from './locales/pt-BR/landing'
import ptCommon from './locales/pt-BR/common'
import ptAuth from './locales/pt-BR/auth'
import ptShell from './locales/pt-BR/shell'
import ptDiscover from './locales/pt-BR/discover'
import ptCalendar from './locales/pt-BR/calendar'
import ptMuseum from './locales/pt-BR/museum'
import ptProfile from './locales/pt-BR/profile'
import ptSocial from './locales/pt-BR/social'
import ptTheme from './locales/pt-BR/theme'
import ptHelp from './locales/pt-BR/help'
import ptLegal from './locales/pt-BR/legal'

export type Locale = 'pt-BR' | 'en' | 'es'
export const locales: Locale[] = ['pt-BR', 'en', 'es']
export const localePaths: Record<Locale, string> = { 'pt-BR': '', en: '/en', es: '/es' }
export const localeLabels: Record<Locale, string> = { 'pt-BR': 'Português', en: 'English', es: 'Español' }
export const MessageSchema = { landing: ptLanding, common: ptCommon, auth: ptAuth, shell: ptShell, discover: ptDiscover, calendar: ptCalendar, museum: ptMuseum, profile: ptProfile, social: ptSocial, theme: ptTheme, help: ptHelp, legal: ptLegal }
export type MessageSchema = typeof MessageSchema

declare module 'vue-i18n' {
  interface DefineLocaleMessage extends MessageSchema {}
}

export const i18n = createI18n<[MessageSchema], Locale, false>({
  legacy: false,
  locale: 'pt-BR',
  fallbackLocale: 'pt-BR',
  messages: { 'pt-BR': { landing: ptLanding, common: ptCommon, auth: ptAuth, shell: ptShell, discover: ptDiscover, calendar: ptCalendar, museum: ptMuseum, profile: ptProfile, social: ptSocial, theme: ptTheme, help: ptHelp, legal: ptLegal } } as Record<Locale, MessageSchema>,
})

type LocaleMessages = MessageSchema
const loaders: Record<Locale, () => Promise<LocaleMessages>> = {
  'pt-BR': async () => ({ landing: (await import('./locales/pt-BR/landing')).default, common: (await import('./locales/pt-BR/common')).default, auth: (await import('./locales/pt-BR/auth')).default, shell: (await import('./locales/pt-BR/shell')).default, discover: (await import('./locales/pt-BR/discover')).default, calendar: (await import('./locales/pt-BR/calendar')).default, museum: (await import('./locales/pt-BR/museum')).default, profile: (await import('./locales/pt-BR/profile')).default, social: (await import('./locales/pt-BR/social')).default, theme: (await import('./locales/pt-BR/theme')).default, help: (await import('./locales/pt-BR/help')).default, legal: (await import('./locales/pt-BR/legal')).default }),
  en: async () => ({ landing: (await import('./locales/en/landing')).default as typeof ptLanding, common: (await import('./locales/en/common')).default as typeof ptCommon, auth: (await import('./locales/en/auth')).default as typeof ptAuth, shell: (await import('./locales/en/shell')).default as typeof ptShell, discover: (await import('./locales/en/discover')).default as typeof ptDiscover, calendar: (await import('./locales/en/calendar')).default as typeof ptCalendar, museum: (await import('./locales/en/museum')).default as typeof ptMuseum, profile: (await import('./locales/en/profile')).default as typeof ptProfile, social: (await import('./locales/en/social')).default as typeof ptSocial, theme: (await import('./locales/en/theme')).default as typeof ptTheme, help: (await import('./locales/en/help')).default as typeof ptHelp, legal: (await import('./locales/en/legal')).default as typeof ptLegal }),
  es: async () => ({ landing: (await import('./locales/es/landing')).default as typeof ptLanding, common: (await import('./locales/es/common')).default as typeof ptCommon, auth: (await import('./locales/es/auth')).default as typeof ptAuth, shell: (await import('./locales/es/shell')).default as typeof ptShell, discover: (await import('./locales/es/discover')).default as typeof ptDiscover, calendar: (await import('./locales/es/calendar')).default as typeof ptCalendar, museum: (await import('./locales/es/museum')).default as typeof ptMuseum, profile: (await import('./locales/es/profile')).default as typeof ptProfile, social: (await import('./locales/es/social')).default as typeof ptSocial, theme: (await import('./locales/es/theme')).default as typeof ptTheme, help: (await import('./locales/es/help')).default as typeof ptHelp, legal: (await import('./locales/es/legal')).default as typeof ptLegal }),
}

export async function loadLocale(locale: Locale): Promise<void> {
  const composer = i18n.global
  if (composer.availableLocales.includes(locale)) return
  composer.setLocaleMessage(locale, await loaders[locale]())
}
