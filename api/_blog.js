/* eslint-env node */
// Shared Blog API access for api/blog-feed.js and scripts/prerender.mjs.
// Files starting with "_" are not deployed as endpoints.

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/i

const apiBase = (env) => (env.VITE_BLOG_API_BASE_URL || '').replace(/\/$/, '')

export function apiRoot(env) {
  const base = apiBase(env)
  if (!base || base.includes('api.example.com')) return null
  return `${base}/api/v1/public/sites/${env.VITE_BLOG_SITE_KEY || 'nunnarivu'}/blogs`
}

export const decode = (s) =>
  s
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&rsquo;/g, "'")
    .replace(/&amp;/g, '&')

// A short "By Someone | 12 December 2026" opening is not part of the summary
const BYLINE_RE = /^by\s.{0,60}?\d{1,2}\s+[a-z]+\s+\d{4}\s*/i

/** Short plain-text summary from the article body, for posts published without one. */
export function summarise(html = '') {
  const text = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => decode(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(BYLINE_RE, '')

  return text.length <= 158 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`
}

export async function getJson(url) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}

export function normalizePost(p, env) {
  const image = (v) => {
    const s = v && typeof v === 'object' ? v.url ?? v.publicUrl ?? v.public_url ?? v.src ?? v.path : v
    if (!s || /^data:/.test(s)) return null
    return /^https?:/.test(s) ? s : `${apiBase(env)}/${String(s).replace(/^\//, '')}`
  }
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt ?? p.summary ?? p.description ?? '',
    coverImage: image(
      p.coverImage ?? p.cover_image ?? p.featuredImage ?? p.coverImageUrl ?? p.cover_image_url
    ),
    publishedAt: p.publishedAt ?? p.published_at ?? p.publishAt ?? null,
    updatedAt: p.updatedAt ?? p.updated_at ?? null,
    authorName: p.author?.name ?? p.authorName ?? (typeof p.author === 'string' ? p.author : ''),
    content: p.content ?? p.body ?? p.html ?? '',
  }
}

/** Every published post in list form (no guarantee that `content` is filled). */
export async function listPosts(env) {
  const root = apiRoot(env)
  if (!root) throw new Error('Blog API is not configured')
  const items = []
  for (let page = 1; page <= 20; page++) {
    const d = await getJson(`${root}?page=${page}&limit=50`)
    const batch = d.items ?? d.blogs ?? d.posts ?? d.data ?? []
    items.push(...batch)
    if (!batch.length || page >= (d.pagination?.totalPages ?? d.totalPages ?? 1)) break
  }
  return items.filter((p) => SLUG_RE.test(p?.slug ?? '')).map((p) => normalizePost(p, env))
}
