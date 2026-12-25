/**
 * Runs after `vite build` (see vite.config.js). Writes into dist/:
 *   - app-shell.html          empty shell, used for routes with no static file
 *   - <route>/index.html      real HTML + metadata + JSON-LD for each page
 *   - robots.txt, sitemap.xml, llms.txt, llms-full.txt
 * Blog posts are fetched from the Blog API when it is configured. If the API is
 * unreachable the build continues and those pages use the app shell.
 */
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile, readdir, rm, copyFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { apiRoot, decode, getJson, listPosts, normalizePost, summarise } from '../api/_blog.js'

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c')

/** CMS HTML -> escaped headings, paragraphs and list items only (no attributes, no scripts). */
function safeArticleHtml(html = '') {
  const clean = html.replace(/<(script|style|iframe|svg)\b[\s\S]*?<\/\1>/gi, '')
  const out = []
  for (const m of clean.matchAll(/<(h[1-6]|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = decode(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    if (!text) continue
    const tag = m[1].toLowerCase()
    out.push(/^h[1-3]$/.test(tag) ? `<h2>${esc(text)}</h2>` : tag[0] === 'h' ? `<h3>${esc(text)}</h3>` : `<p>${esc(text)}</p>`)
  }
  return out.join('\n')
}

function withHead(template, page, { type = 'website', ldId = 'site-json-ld', extra = '' } = {}) {
  const tags = `
    <title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}" />
    <link rel="canonical" href="${esc(page.canonical)}" />
    <meta property="og:site_name" content="Nunnarivu.ai" />
    <meta property="og:type" content="${type}" />
    <meta property="og:title" content="${esc(page.title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:url" content="${esc(page.canonical)}" />
    <meta property="og:image" content="${esc(page.ogImage)}" />
    <meta property="og:image:alt" content="${esc(page.title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(page.title)}" />
    <meta name="twitter:description" content="${esc(page.description)}" />
    <meta name="twitter:image" content="${esc(page.ogImage)}" />
    <script type="application/ld+json" id="${ldId}">${json(page.jsonLd)}</script>${extra}
  </head>`
  return stripHead(template).replace('</head>', () => tags)
}

const stripHead = (html) =>
  html
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')

const ROOT = '<div id="root"></div>'

async function fetchPosts(env) {
  const root = apiRoot(env)
  if (!root) return []
  try {
    const posts = []
    for (const item of await listPosts(env)) {
      try {
        const d = await getJson(`${root}/${item.slug}`)
        const post = normalizePost({ ...item, ...(d.blog ?? d.post ?? d.data ?? d) }, env)
        posts.push({ ...post, excerpt: post.excerpt || summarise(post.content) })
      } catch (err) {
        console.warn(`[prerender] skipped blog "${item.slug}": ${err.message}`)
      }
    }
    return posts
  } catch (err) {
    console.warn(`[prerender] Blog API unavailable, blog pages use the app shell: ${err.message}`)
    return []
  }
}

const sitemapUrl = ({ loc, lastmod, images = [], video: v }) =>
  [
    `  <url><loc>${esc(loc)}</loc>`,
    lastmod && `<lastmod>${lastmod}</lastmod>`,
    ...images.map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`),
    v &&
      `<video:video><video:thumbnail_loc>${esc(v.thumbnail)}</video:thumbnail_loc><video:title>${esc(v.title)}</video:title><video:description>${esc(v.description)}</video:description><video:content_loc>${esc(v.url)}</video:content_loc><video:duration>${v.seconds}</video:duration><video:publication_date>${v.published}</video:publication_date></video:video>`,
    '</url>',
  ]
    .filter(Boolean)
    .join('')

const blogFrame = (inner) =>
  `<div id="root"><main style="min-height:100vh;box-sizing:border-box;padding:48px clamp(20px,2vw,40px);background:#171122;color:#efe9fb;font:17px/1.65 Inter,system-ui,sans-serif"><div style="max-width:960px;margin:0 auto">${inner}</div></main></div>`

export async function prerender({ root, outDir, env }) {
  const dist = join(root, outDir)
  const ssrDir = join(root, 'node_modules/.cache/nunnarivu-prerender')
  const template = await readFile(join(dist, 'index.html'), 'utf8')
  if (!template.includes(ROOT)) throw new Error('[prerender] root element not found in index.html')

  await writeFile(join(dist, 'app-shell.html'), stripHead(template).replace('</head>', '  <title>Nunnarivu.ai</title>\n  </head>'))

  await build({
    root,
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    plugins: [react()],
    ssr: { noExternal: ['react-router-dom', 'gsap', 'lucide-react'] },
    build: {
      ssr: 'src/seo/entry-prerender.jsx',
      outDir: ssrDir,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: 'entry.mjs' } },
    },
  })
  const app = await import(`${pathToFileURL(join(ssrDir, 'entry.mjs')).href}?t=${Date.now()}`)

  const write = async (path, html) => {
    const file = join(dist, path, 'index.html')
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html)
  }

  // Main-site pages: same component tree and stylesheet as the live app.
  const css = (await readdir(join(dist, 'assets'))).filter((f) => /^NewSiteApp-.*\.css$/.test(f))
  const extra = css.map((f) => `\n    <link rel="stylesheet" crossorigin href="/assets/${f}" />`).join('')
  const realError = console.error
  for (const page of app.PAGES) {
    console.error = (...a) => (String(a[0]).includes('useLayoutEffect') ? undefined : realError(...a))
    const body = app.renderPage(page.path)
    console.error = realError
    if (!body.includes('<h1')) throw new Error(`[prerender] ${page.path} rendered without an <h1>`)
    // The hero logo is the largest picture on the first screen of the home page.
    const preload =
      page.path === '/'
        ? '\n    <link rel="preload" as="image" href="/assets/new-site/enterprise/brand/nunnarivu-thirai-logo-dark-v2.webp" fetchpriority="high" />'
        : ''
    const html = withHead(template, page, { extra: extra + preload })
      .replace('<html lang="en">', '<html lang="en" class="new-site-active">')
      .replace('<body>', '<body class="new-site-active">')
      .replace(ROOT, () => `<div id="root" data-prerendered="main">${body}</div>`)
    await write(page.path, html)
  }

  // Real 404 page: the host serves it with a 404 status for unknown addresses.
  console.error = (...a) => (String(a[0]).includes('useLayoutEffect') ? undefined : realError(...a))
  const notFound = app.renderPage('/page-not-found')
  console.error = realError
  await writeFile(
    join(dist, '404.html'),
    stripHead(template)
      .replace(/\s*<meta name="robots"[^>]*>/, '')
      .replace('</head>', () => `  <title>${esc(app.NOT_FOUND_META.title)}</title>\n    <meta name="robots" content="noindex" />${extra}\n  </head>`)
      .replace('<html lang="en">', '<html lang="en" class="new-site-active">')
      .replace('<body>', '<body class="new-site-active">')
      .replace(ROOT, () => `<div id="root" data-prerendered="main">${notFound}</div>`)
  )

  // Blog pages.
  const posts = await fetchPosts(env)
  const list = posts
    .map((p) => `<article><h2><a style="color:#fff" href="/blogs/${p.slug}">${esc(p.title)}</a></h2><p>${esc(p.excerpt)}</p></article>`)
    .join('')
  await write(
    '/blogs',
    withHead(template, { ...app.BLOG_META, jsonLd: app.blogListJsonLd(posts) }).replace(ROOT, () =>
      blogFrame(`<p><a style="color:#b8a7ff" href="/">Nunnarivu.ai</a></p><h1>Nunnarivu Journal: Ideas. Innovation. Intelligence.</h1><p>${esc(app.BLOG_META.description)}</p>${list}`)
    )
  )
  for (const p of posts) {
    const page = {
      title: `${p.title} · Nunnarivu.ai`,
      description: p.excerpt || app.BLOG_META.description,
      canonical: `${app.SITE_URL}/blogs/${p.slug}`,
      ogImage: p.coverImage || app.BLOG_META.ogImage,
      jsonLd: app.blogPostJsonLd(p),
    }
    const date = p.publishedAt ? `<p><time datetime="${esc(p.publishedAt)}">${esc(String(p.publishedAt).slice(0, 10))}</time></p>` : ''
    await write(
      `/blogs/${p.slug}`,
      withHead(template, page, { type: 'article', ldId: 'page-json-ld' }).replace(ROOT, () =>
        blogFrame(`<p><a style="color:#b8a7ff" href="/blogs">Nunnarivu Journal</a></p><article><h1>${esc(p.title)}</h1>${date}<p>${esc(p.excerpt)}</p>${safeArticleHtml(p.content)}</article>`)
      )
    )
  }

  // Discovery files.
  const urls = [
    ...app.PAGES.map((p) => ({ loc: p.canonical, lastmod: p.lastmod, images: p.images, video: p.video })),
    { loc: app.BLOG_META.canonical },
  ]
  // Blog posts live in /sitemap-blogs.xml, which api/blog-feed.js builds on request,
  // so newly published posts are listed without a redeploy.
  await writeFile(
    join(dist, 'sitemap-pages.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls
      .map(sitemapUrl)
      .join('\n')}\n</urlset>\n`
  )
  await writeFile(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['sitemap-pages.xml', 'sitemap-blogs.xml']
      .map((f) => `  <sitemap><loc>${app.SITE_URL}/${f}</loc></sitemap>`)
      .join('\n')}\n</sitemapindex>\n`
  )
  const llms = app.buildLlms(posts)
  await writeFile(join(dist, 'llms.txt'), llms.short)
  await writeFile(join(dist, 'llms-full.txt'), llms.full)
  // robots.txt and the IndexNow key file
  for (const file of await readdir(join(root, 'public'))) {
    await copyFile(join(root, 'public', file), join(dist, file))
  }
  await rm(ssrDir, { recursive: true, force: true })
  console.log(`[prerender] ${app.PAGES.length} pages, ${posts.length} blog posts, ${urls.length} sitemap URLs`)
}
