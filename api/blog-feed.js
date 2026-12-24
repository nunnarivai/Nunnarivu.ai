/* eslint-env node */
// GET /sitemap-blogs.xml and GET /rss.xml (see rewrites in vercel.json).
// Built from the Blog API on request, so new posts are listed without a redeploy.
import { apiRoot, getJson, listPosts, normalizePost, summarise } from './_blog.js'

const SITE = 'https://www.nunnarivu.ai'

const xml = (s) =>
  String(s ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const validDate = (v) => {
  const d = v ? new Date(v) : null
  return d && !Number.isNaN(d.getTime()) ? d : null
}

function sitemap(posts) {
  const rows = posts.map((p) => {
    const mod = validDate(p.updatedAt) ?? validDate(p.publishedAt)
    return `  <url><loc>${SITE}/blogs/${p.slug}</loc>${mod ? `<lastmod>${mod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
}

function rss(posts) {
  const rows = posts.map((p) => {
    const url = `${SITE}/blogs/${p.slug}`
    const date = validDate(p.publishedAt)
    return `  <item><title>${xml(p.title)}</title><link>${url}</link><guid>${url}</guid>${date ? `<pubDate>${date.toUTCString()}</pubDate>` : ''}<description>${xml(p.excerpt)}</description></item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n  <title>Nunnarivu Journal</title><link>${SITE}/blogs</link><description>AI, creative technology and digital innovation from Nunnarivu.ai</description><language>en</language><atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />\n${rows.join('\n')}\n</channel></rss>\n`
}

/** Posts published without a summary get one from their article text. */
async function withSummary(post) {
  if (post.excerpt) return post
  try {
    const d = await getJson(`${apiRoot(process.env)}/${post.slug}`)
    const full = normalizePost(d.blog ?? d.post ?? d.data ?? d, process.env)
    return { ...post, excerpt: summarise(full.content) }
  } catch {
    return post
  }
}

export default async function handler(req, res) {
  const type = new URL(req.url, SITE).searchParams.get('type') ?? req.query?.type
  try {
    const posts = await listPosts(process.env)
    res.statusCode = 200
    res.setHeader(
      'Content-Type',
      type === 'rss' ? 'application/rss+xml; charset=utf-8' : 'application/xml; charset=utf-8'
    )
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400')
    res.end(type === 'rss' ? rss(await Promise.all(posts.map(withSummary))) : sitemap(posts))
  } catch (err) {
    console.error('[blog-feed]', err.message)
    res.statusCode = 503
    res.setHeader('Retry-After', '600')
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('Feed temporarily unavailable')
  }
}
