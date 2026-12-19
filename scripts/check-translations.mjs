import fs from 'node:fs'
import { collectSources } from './localization-source.mjs'

const sources = collectSources()
const catalogs = ['de', 'ar'].map((language) => [
  language,
  JSON.parse(fs.readFileSync(`src/i18n/locales/${language}.content.json`, 'utf8')),
])
let failures = 0
// Inspect decoded strings. A literal backslash-u, a question mark inside a
// word or a missing band symbol can survive a valid UTF-8/JSON round trip.
function checkText(language, value) {
  const damaged =
    /[⁇�]|\\u[0-9a-f]{3}|\?{2,}|[\p{L}\d]\?[\p{L}\d]|\([?؟]\)|\?V\b|&(?:apos|quot|#39|#x27);/iu
  if (damaged.test(value)) {
    console.error(language + ' damaged text: ' + value)
    failures++
  }
}

for (const language of ['en', 'de', 'ar']) {
  JSON.parse(fs.readFileSync('src/i18n/locales/' + language + '.json', 'utf8'), (_, value) => {
    if (typeof value === 'string') checkText(language, value)
    return value
  })
}
const catalogKeys = catalogs.flatMap(([, catalog]) => Object.keys(catalog))
for (const source of new Set([...sources, ...catalogKeys])) {
  checkText('en', source)
}
for (const [language, catalog] of catalogs) {
  for (const source of sources) {
    if (!(source in catalog)) {
      console.error(`${language}: missing ${source}`)
      failures++
    }
  }
  for (const [source, target] of Object.entries(catalog)) {
    const parameters = (text) => (text.match(/\{\d+\}/g) || []).sort().join(',')
    checkText(language, target)
    if (parameters(source) !== parameters(target)) {
      console.error(`${language}: invalid translation: ${source}`)
      failures++
    }
  }
}
if (failures) process.exitCode = 1
else
  console.log(
    `German and Arabic: ${sources.length} source strings covered; template parameters match.`,
  )
