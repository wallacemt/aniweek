import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import { origin, routePaths, seoCopy, type SeoLocale } from '../src/lib/seo-data.ts'

const locales: SeoLocale[] = ['pt-BR', 'en', 'es']
const pages = [
  { key: 'home', title: 'homeTitle', description: 'homeDescription' },
  { key: 'privacy', title: 'privacyTitle', description: 'privacyDescription' },
] as const

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Troca exatamente um trecho; quebra o build se o index.html mudar de forma. */
function swap(html: string, pattern: RegExp, value: string): string {
  if (!pattern.test(html)) throw new Error(`prerender-head: ${pattern} não encontrado no index.html`)
  return html.replace(pattern, (_match, before: string, after: string) => before + value + after)
}

const metaTag = (attr: 'name' | 'property', name: string) =>
  new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`)

export function renderHead(template: string, page: (typeof pages)[number], locale: SeoLocale): string {
  const title = escape(seoCopy[locale][page.title])
  const description = escape(seoCopy[locale][page.description])
  const paths = routePaths[page.key]!
  const url = origin + paths[locale]

  let html = swap(template, /(<html lang=")[^"]*(")/, locale)
  html = swap(html, /(<title>)[^<]*(<\/title>)/, title)
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url)
  html = swap(html, metaTag('name', 'description'), description)
  html = swap(html, metaTag('property', 'og:locale'), locale.replace('-', '_'))
  html = swap(html, metaTag('property', 'og:url'), url)
  for (const [attr, prefix] of [['property', 'og'], ['name', 'twitter']] as const) {
    html = swap(html, metaTag(attr, `${prefix}:title`), title)
    html = swap(html, metaTag(attr, `${prefix}:description`), description)
  }

  const alternates = [
    ...locales.map((item) => `<link rel="alternate" hreflang="${item}" href="${origin}${paths[item]}" />`),
    `<link rel="alternate" hreflang="x-default" href="${origin}${paths['pt-BR']}" />`,
    ...locales.filter((item) => item !== locale)
      .map((item) => `<meta property="og:locale:alternate" content="${item.replace('-', '_')}" />`),
  ]
  return html.replace('</head>', `  ${alternates.join('\n    ')}\n  </head>`)
}

/**
 * Pré-renderiza só o <head> das rotas públicas. Crawlers sem JS (WhatsApp,
 * Discord, X...) leem o HTML cru, e um SPA entrega o mesmo para toda URL.
 * O corpo continua renderizado no cliente.
 */
export function prerenderHead(): Plugin {
  let outDir = 'dist'
  return {
    name: 'prerender-head',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    // writeBundle, e não closeBundle: este roda até em build que falhou e
    // mascararia o erro original com um ENOENT.
    writeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf8')
      for (const page of pages) {
        for (const locale of locales) {
          const path = routePaths[page.key]![locale]
          const file = join(outDir, path.endsWith('/') ? `${path}index.html` : `${path}.html`)
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, renderHead(template, page, locale))
        }
      }
    },
  }
}
