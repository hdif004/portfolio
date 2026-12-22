/**
 * Pré-rendu statique, une page par langue.
 *
 * Le portfolio est une SPA d'une seule page : sans cette étape, `dist/index.html` ne contient
 * qu'une div vide et tous les robots qui n'exécutent pas JavaScript (Bing, DuckDuckGo, LinkedIn,
 * WhatsApp, GPTBot, ClaudeBot, PerplexityBot…) reçoivent une page blanche.
 *
 * On produit deux fichiers à partir du même gabarit `dist/index.html` :
 *   - `dist/index.html`    → https://devay.dev/    (français, langue par défaut)
 *   - `dist/en.html`       → https://devay.dev/en  (anglais, servi sans .html grâce à `cleanUrls`)
 * Chacun reçoit le HTML de l'application rendu dans sa langue, son `lang`, ses métadonnées et ses
 * balises `hreflang`. Le JavaScript client lit la langue dans l'URL et hydrate ce markup.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import { renderHead, renderNoscript } from './seo.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const templatePath = resolve(root, 'dist/index.html')

const OUTPUTS = {
  fr: templatePath,
  en: resolve(root, 'dist/en.html'),
}

const { render } = await import(pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href)
let template = await readFile(templatePath, 'utf8')

// Une seule page, une seule feuille de style : on l'intègre au HTML pour ne pas retarder l'affichage.
const stylesheet = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/)
if (!stylesheet) throw new Error('Feuille de style introuvable dans dist/index.html')
const css = await readFile(resolve(root, `dist${stylesheet[1]}`), 'utf8')
template = template.replace(stylesheet[0], () => `<style>${css}</style>`)

const replaceOnce = (html, pattern, replacement, label) => {
  if (!pattern.test(html)) throw new Error(`Point d’injection introuvable : ${label}`)
  return html.replace(pattern, () => replacement)
}

for (const [locale, outPath] of Object.entries(OUTPUTS)) {
  const appHtml = await render(locale)

  let html = template
  html = replaceOnce(html, /<html lang="[^"]*"/, `<html lang="${locale}"`, '<html lang>')
  html = replaceOnce(
    html,
    /<!-- seo:start[\s\S]*?<!-- seo:end -->/,
    renderHead(locale),
    'bloc seo:start / seo:end',
  )
  html = replaceOnce(html, /<!-- noscript -->/, renderNoscript(locale), '<!-- noscript -->')
  html = replaceOnce(html, /<div id="app"><\/div>/, `<div id="app">${appHtml}</div>`, '#app')

  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, html)

  console.log(`Pré-rendu ${locale} : ${(appHtml.length / 1024).toFixed(1)} Ko → ${outPath}`)
}
