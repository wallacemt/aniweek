import { readdirSync } from 'node:fs'
import { createI18n } from 'vue-i18n'

const locales = ['pt-BR', 'en', 'es'] as const
const localeRoot = new URL('../src/i18n/locales/', import.meta.url)
const localizedValues = new Map<string, string>()
const domains = readdirSync(new URL('pt-BR/', localeRoot))
  .filter((file) => file.endsWith('.ts'))
  .map((file) => file.slice(0, -3))

function flatten(value: unknown, prefix = ''): Map<string, string[]> {
  const result = new Map<string, string[]>()
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const path = prefix ? `${prefix}.${key}` : key
      for (const [childPath, placeholders] of flatten(child, path)) result.set(childPath, placeholders)
    }
  } else {
    const placeholders = typeof value === 'string' ? [...value.matchAll(/\{([^{}]+)\}/g)].map((match) => match[1]).sort() : []
    result.set(prefix, placeholders)
  }
  return result
}

async function messagesFor(locale: string): Promise<Map<string, string[]>> {
  const messages = new Map<string, string[]>()
  for (const domain of domains) {
    const moduleUrl = new URL(`${locale}/${domain}.ts`, localeRoot)
    const module = await import(moduleUrl.href) as { default: unknown }
    for (const [key, placeholders] of flatten(module.default, domain)) messages.set(key, placeholders)
    const collect = (value: unknown, prefix = domain) => {
      if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) collect(child, `${prefix}.${key}`)
      else if (typeof value === 'string') localizedValues.set(`${locale}.${prefix}`, value)
    }
    collect(module.default)
  }
  return messages
}

const reference = await messagesFor('pt-BR')
const ptText = new Map<string, string>()
for (const domain of domains) {
  const module = await import(new URL(`pt-BR/${domain}.ts`, localeRoot).href) as { default: unknown }
  const walk = (value: unknown, prefix = '') => {
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) walk(child, prefix ? `${prefix}.${key}` : key)
    } else if (typeof value === 'string') ptText.set(prefix, value)
  }
  walk(module.default, domain)
}
const identicalAllowlist = new Set(['common.appName', 'profile.connectedProviders.google', 'profile.connectedProviders.github'])
let failures = 0
for (const locale of locales.filter((value) => value !== 'pt-BR')) {
  const messages = await messagesFor(locale)
  for (const key of reference.keys()) if (!messages.has(key)) { console.error(`${locale}: chave ausente ${key}`); failures++ }
  for (const key of messages.keys()) if (!reference.has(key)) { console.error(`${locale}: chave extra ${key}`); failures++ }
  for (const [key, placeholders] of reference) {
    if (messages.has(key) && placeholders.join('|') !== messages.get(key)?.join('|')) {
      console.error(`${locale}: placeholders divergentes em ${key}`)
      failures++
    }
    const localizedText = localizedValues.get(`${locale}.${key}`)
    const sourceText = ptText.get(key)
    if (localizedText && sourceText && localizedText.length > 12 && localizedText === sourceText && !identicalAllowlist.has(key)) {
      console.error(`${locale}: texto longo idêntico ao pt-BR em ${key}`)
      failures++
    }
  }
}
// Compila cada mensagem: sintaxe inválida (ex.: "@" cru, que o vue-i18n lê como
// link para outra chave) só estoura no render e derruba a tela inteira.
for (const [path, value] of localizedValues) {
  const compiler = createI18n({ legacy: false, locale: 'x', messages: { x: { message: value } } })
  try {
    compiler.global.t('message')
  } catch (error) {
    console.error(`${path}: mensagem inválida (${(error as Error).message.split('\n')[0]})`)
    failures++
  }
}
if (failures) process.exitCode = 1
else console.log(`i18n: ${locales.length} locales × ${domains.length} domínios, chaves, placeholders e sintaxe conferidos.`)
