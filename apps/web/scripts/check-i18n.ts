import { readdirSync } from 'node:fs'

const locales = ['pt-BR', 'en', 'es'] as const
const localeRoot = new URL('../src/i18n/locales/', import.meta.url)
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
  }
  return messages
}

const reference = await messagesFor('pt-BR')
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
  }
}
if (failures) process.exitCode = 1
else console.log(`i18n: ${locales.length} locales × ${domains.length} domínios, chaves e placeholders conferidos.`)
