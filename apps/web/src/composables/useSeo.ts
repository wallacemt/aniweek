import type { RouteLocationNormalized } from 'vue-router'
import type { Locale } from '../i18n'
import { origin, routePaths, seoCopy as copy } from '../lib/seo-data'

function meta(selector:string, attr:'name'|'property', key:string, value:string) {
  let node = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${selector}"]`)
  if (!node) { node = document.createElement('meta'); node.setAttribute(attr, selector); document.head.append(node) }
  node.setAttribute(key, value)
}
function link(rel:string, href:string, hreflang?:string) {
  const query = `link[rel="${rel}"]${hreflang ? `[hreflang="${hreflang}"]` : ''}`
  let node = document.head.querySelector<HTMLLinkElement>(query)
  if (!node) { node = document.createElement('link'); node.rel=rel; if (hreflang) node.hreflang=hreflang; document.head.append(node) }
  node.href=href
}
export function updateSeo(route: RouteLocationNormalized, locale: Locale) {
  const key = String(route.name ?? 'not-found')
  const data = copy[locale]
  const seoKey = route.meta.seo?.title ?? key
  const title = seoKey === 'home' ? data.homeTitle : seoKey === 'privacy' ? data.privacyTitle : seoKey === 'login' ? data.loginTitle : seoKey === 'register' ? data.registerTitle : 'AnimeWeek'
  const description = seoKey === 'home' ? data.homeDescription : seoKey === 'privacy' ? data.privacyDescription : seoKey === 'login' ? data.loginTitle : seoKey === 'register' ? data.registerTitle : data.homeDescription
  const localized = routePaths[key]
  const path = localized?.[locale] ?? route.path
  const url = `${origin}${path}`
  const noindex = Boolean(route.meta.requiresAuth || route.meta.seo?.noindex) || ['forgot-password','reset-password','verify-email','oauth-callback','login','register','not-found'].includes(key)
  document.title=title
  meta('description','name','content',description)
  meta('robots','name','content',noindex ? 'noindex, nofollow' : (import.meta.env.VITE_ROBOTS_CONTENT || 'index, follow'))
  meta('og:title','property','content',title); meta('og:description','property','content',description); meta('og:url','property','content',url); meta('og:locale','property','content',locale.replace('-','_'))
  meta('og:type','property','content','website'); meta('og:site_name','property','content','AnimeWeek'); meta('og:image','property','content',`${origin}/og-image.jpg`)
  meta('twitter:card','name','content','summary_large_image'); meta('twitter:title','name','content',title); meta('twitter:description','name','content',description); meta('twitter:image','name','content',`${origin}/og-image.jpg`)
  link('canonical',url)
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(node => node.remove())
  if (localized && !noindex) {
    for (const [language, href] of Object.entries({'pt-BR':routePaths[key]['pt-BR'],en:routePaths[key].en,es:routePaths[key].es})) {
      const alternate = document.createElement('link'); alternate.rel='alternate'; alternate.hreflang=language; alternate.href=`${origin}${href}`; document.head.append(alternate)
    }
    const fallback=document.createElement('link'); fallback.rel='alternate'; fallback.hreflang='x-default'; fallback.href=`${origin}${routePaths[key]['pt-BR']}`; document.head.append(fallback)
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach(node => node.remove())
    for (const other of (['pt-BR','en','es'] as Locale[]).filter(value=>value!==locale)) {
      const alternate = document.createElement('meta'); alternate.setAttribute('property','og:locale:alternate'); alternate.content=other.replace('-','_'); document.head.append(alternate)
    }
  } else {
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach(node => node.remove())
  }
  const existingJsonLd = document.getElementById('animeweek-jsonld')
  if (key === 'home') {
    const root=existingJsonLd ?? document.createElement('script')
    root.id='animeweek-jsonld'; root.setAttribute('type','application/ld+json')
    root.textContent=JSON.stringify([{ '@context':'https://schema.org','@type':'WebApplication',name:'AnimeWeek',applicationCategory:'EntertainmentApplication',operatingSystem:'Web',inLanguage:locale,isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'BRL'},url },{'@context':'https://schema.org','@type':'WebSite',name:'AnimeWeek',url:origin}])
    document.head.append(root)
  } else existingJsonLd?.remove()
}
