import { i18n } from '../../i18n'
import ptLanding from '../../i18n/locales/pt-BR/landing'
import { formatNumber } from '../../lib/format'

function translated(path: PropertyKey[]): unknown {
  let value: unknown = i18n.global.getLocaleMessage(i18n.global.locale.value).landing
  let fallback: unknown = ptLanding
  for (const key of path) {
    value = value && typeof value === 'object' ? (value as Record<PropertyKey, unknown>)[key] : undefined
    fallback = fallback && typeof fallback === 'object' ? (fallback as Record<PropertyKey, unknown>)[key] : undefined
  }
  return value ?? fallback
}

function localizedMessage(path: PropertyKey[]): unknown {
  const key = path.join('.')
  if (key === 'week.count' || key === 'week.premieres' || key === 'week.episodes') {
    return (count: number | null) => {
      if (key === 'week.episodes' && count === null) return i18n.global.t('landing.week.episodesUnknown')
      const choice = count ?? 0
      return i18n.global.t(`landing.${key}`, { n: choice }, choice)
    }
  }
  if (key === 'week.carousel') return (day: string) => i18n.global.t('landing.week.carousel', { day })
  if (key === 'week.rating') return (rating: number | null) => rating === null
    ? i18n.global.t('landing.week.ratingUnknown')
    : i18n.global.t('landing.week.rating', { n: formatNumber(rating, { maximumFractionDigits: 1 }) })
  return translated(path)
}

function branch(path: PropertyKey[]): object {
  return new Proxy({}, {
    get(_target, key) {
      if (typeof key === 'symbol') return undefined
      const value = localizedMessage([...path, key])
      return value && typeof value === 'object' && !Array.isArray(value) ? branch([...path, key]) : value
    },
  })
}

type DynamicWeekKeys = 'count' | 'premieres' | 'episodes' | 'carousel' | 'rating'
type LandingCopy = Omit<typeof ptLanding, 'week'> & {
  week: Omit<typeof ptLanding.week, DynamicWeekKeys> & {
    count: (count: number) => string
    premieres: (count: number) => string
    episodes: (count: number | null) => string
    carousel: (day: string) => string
    rating: (rating: number | null) => string
  }
}

export const landingCopy = branch([]) as unknown as LandingCopy
