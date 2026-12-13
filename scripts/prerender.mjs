import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const dist = join(process.cwd(), 'dist')
const template = await readFile(join(dist, 'index.html'), 'utf8')
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])

const meta = (name, content, property = false) =>
  `<meta ${property ? 'property' : 'name'}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const { seoOrigin, shareImage, seoPages, seoSchema } = await vite.ssrLoadModule('/src/config/seo.ts')

  const locations = Object.keys(seoPages).filter(key=>seoPages[key].index)
  const sitemap = await readFile(join(dist,'sitemap.xml'),'utf8')
  if (locations.some(key=>!sitemap.includes('<loc>'+seoOrigin+key+'</loc>')) || sitemap.split('<loc>').length!==locations.length+1) throw Error('Update public/sitemap.xml')
  for (const [path, page] of Object.entries(seoPages)) {
    const url = `${seoOrigin}${path}`
    const schema = seoSchema(path)
    const head = [
      meta('description', page.description),
      meta('robots', page.index ? 'index, follow' : 'noindex, follow'),
      `<link rel="canonical" href="${escapeHtml(url)}" />`,
      meta('og:type', 'website', true),
      meta('og:site_name', 'Zeno Finance', true),
      meta('og:title', page.title, true),
      meta('og:description', page.description, true),
      meta('og:url', url, true),
      meta('og:image', shareImage(path), true),
      meta('og:image:alt', 'Zeno Finance app expense tracking screen', true),
      meta('twitter:card', 'summary_large_image'),
      meta('twitter:title', page.title),
      meta('twitter:description', page.description),
      meta('twitter:image', shareImage(path)),
      schema ? `<script id="seo-schema" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : '',
    ].filter(Boolean).join('\n    ')

    const content = renderToString(createElement(App, { initialPath: path }))
    const html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
      .replace('</head>', `    ${head}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${content}</div>`)

    if (!html.includes(`<div id="root">${content}</div>`)) {
      throw new Error(`Could not prerender ${path}: root element missing`)
    }

    const output = path === '/' ? join(dist, 'index.html') : join(dist, path.slice(1), 'index.html')
    await mkdir(join(output, '..'), { recursive: true })
    await writeFile(output, html)
    // Vite preview and extension-aware static hosts resolve /privacy via privacy.html,
    // while directory-index hosts resolve /privacy/ via privacy/index.html.
    if (path !== '/') await writeFile(join(dist, `${path.slice(1)}.html`), html)
    process.stdout.write(`Prerendered ${path}\n`)
  }
} finally {
  await vite.close()
}
