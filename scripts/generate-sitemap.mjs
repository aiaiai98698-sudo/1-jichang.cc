#!/usr/bin/env node
/**
 * 生成真实 per-URL lastmod 的 sitemap.xml、rss.xml 以及人工审核队列 data/editorial/review-queue.json
 * 严格排除 404.html、/search/ 及任何标记 noindex 的页面。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'docs')
const DIST_DIR = path.join(ROOT, 'docs', '.vitepress', 'dist')
const ORIGIN = 'https://xn--1jichang-q55m.cc'
const INDEXABLE = process.env.INDEXABLE !== 'false'

function walkMd(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'public') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkMd(full, out)
    else if (entry.name.endsWith('.md')) out.push(full)
  }
  return out
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return {}
  const fm = {}
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':')
    if (idx <= 0) continue
    const k = line.slice(0, idx).trim()
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    fm[k] = v
  }
  return fm
}

function mdToUrlPath(absPath) {
  const rel = path.relative(DOCS_DIR, absPath).replace(/\\/g, '/')
  if (rel === 'index.md') return '/'
  if (rel === '404.md') return '/404.html'
  return '/' + rel.replace(/index\.md$/, '').replace(/\.md$/, '/')
}

const files = walkMd(DOCS_DIR).sort()
const sitemapEntries = []
const reviewQueue = []

for (const abs of files) {
  const raw = fs.readFileSync(abs, 'utf8')
  const fm = parseFrontmatter(raw)
  const urlPath = mdToUrlPath(abs)
  const isExcluded = urlPath === '/404.html' || urlPath === '/search/' || fm.noindex === 'true'
  const lastmod = fm.dateModified || fm.datePublished || '2026-12-19'

  reviewQueue.push({
    url: urlPath,
    title: fm.title || urlPath,
    schemaType: fm.schemaType || 'Article',
    evidenceType: fm.evidenceType || 'user_supplied',
    reviewStatus: fm.reviewStatus || 'pending_human_review',
    dateModified: lastmod,
    indexableInProduction: !isExcluded,
    reviewer: null,
    reviewedAt: null,
  })

  if (!isExcluded) {
    sitemapEntries.push({
      loc: `${ORIGIN}${urlPath}`,
      lastmod,
      title: fm.title || urlPath,
      description: fm.description || '',
    })
  }
}

// Write review queue
fs.mkdirSync(path.join(ROOT, 'data', 'editorial'), { recursive: true })
fs.writeFileSync(
  path.join(ROOT, 'data', 'editorial', 'review-queue.json'),
  JSON.stringify(
    {
      generatedAt: '2026-12-19',
      totalPages: reviewQueue.length,
      publicIndexablePages: sitemapEntries.length,
      pendingHumanReviewCount: reviewQueue.filter((r) => r.reviewStatus === 'pending_human_review').length,
      pages: reviewQueue,
    },
    null,
    2,
  ) + '\n',
  'utf8',
)

// Generate XML Sitemap
const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.map(
    (e) => `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`,
  ),
  '</urlset>',
  '',
]
const sitemapXml = xmlLines.join('\n')

// Generate RSS 2.0 feed
const escapeXml = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>1元机场（1元jichang.cc）— 低价机场价格调查与消费决策平台</title>
    <link>${ORIGIN}/</link>
    <description>拆开首付、折算和续费，读懂每一笔报价。</description>
    <language>zh-CN</language>
${sitemapEntries
  .slice(0, 30)
  .map(
    (e) => `    <item>
      <title>${escapeXml(e.title)}</title>
      <link>${e.loc}</link>
      <guid>${e.loc}</guid>
      <pubDate>${new Date(`${e.lastmod}T00:00:00+08:00`).toUTCString()}</pubDate>
      <description>${escapeXml(e.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`

if (fs.existsSync(DIST_DIR)) {
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf8')
}
fs.writeFileSync(path.join(DOCS_DIR, 'public', 'sitemap.xml'), sitemapXml, 'utf8')
fs.writeFileSync(path.join(DOCS_DIR, 'public', 'rss.xml'), rssXml, 'utf8')

console.log(`[sitemap] Generated ${sitemapEntries.length} canonical URLs (INDEXABLE=${INDEXABLE}) + RSS + review-queue.json`)
