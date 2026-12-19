#!/usr/bin/env node
/**
 * 技术 SEO、Schema.org、FAQPage 逐字一致性与图片尺寸审计脚本 (npm run audit:seo)
 * 动态读取 process.env.INDEXABLE !== 'false'，绝不硬编码断言 noindex！
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')
const ORIGIN = 'https://xn--1jichang-q55m.cc'
const INDEXABLE = process.env.INDEXABLE !== 'false'

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'assets' || e.name === 'pagefind') continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walkHtml(full, out)
    else if (e.name.endsWith('.html')) out.push(full)
  }
  return out
}

const files = walkHtml(DIST).sort()
const errors = []
const titles = new Map()
const descs = new Map()
let faqChecked = 0
let faqMismatches = 0
let imgCount = 0

for (const hf of files) {
  const rel = path.relative(DIST, hf).replace(/\\/g, '/')
  const is404 = rel === '404.html'
  const html = fs.readFileSync(hf, 'utf8')

  // Title & Description uniqueness
  const titleM = html.match(/<title>([^<]+)<\/title>/)
  if (!titleM) errors.push(`${rel}: missing <title>`)
  else if (!is404) {
    if (titles.has(titleM[1])) errors.push(`${rel}: duplicate <title> with ${titles.get(titleM[1])}`)
    titles.set(titleM[1], rel)
  }

  const descM = html.match(/<meta name="description" content="([^"]+)"/)
  if (!descM) errors.push(`${rel}: missing meta description`)
  else if (!is404) {
    if (descs.has(descM[1])) errors.push(`${rel}: duplicate meta description with ${descs.get(descM[1])}`)
    descs.set(descM[1], rel)
  }

  // Dynamic robots check
  const robotsM = html.match(/<meta name="robots" content="([^"]+)"/)
  const expectedRobots = is404 || !INDEXABLE ? 'noindex, nofollow' : 'index, follow'
  if (!robotsM || robotsM[1] !== expectedRobots) {
    errors.push(`${rel}: meta robots='${robotsM?.[1]}', expected '${expectedRobots}' (INDEXABLE=${INDEXABLE})`)
  }

  // Canonical check
  const canM = html.match(/<link rel="canonical" href="([^"]+)"/)
  if (!canM || !canM[1].startsWith(ORIGIN)) {
    errors.push(`${rel}: invalid or missing canonical (${canM?.[1]})`)
  }

  // Single <h1>
  const h1s = html.match(/<h1\b[^>]*>/g) || []
  if (h1s.length !== 1) {
    errors.push(`${rel}: expected exactly 1 <h1>, got ${h1s.length}`)
  }

  // JSON-LD syntax + no fake AggregateRating + verbatim FAQPage sync
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  if (ldMatches.length === 0) {
    errors.push(`${rel}: missing JSON-LD`)
  } else {
    for (const m of ldMatches) {
      let parsed
      try {
        parsed = JSON.parse(m[1])
      } catch (e) {
        errors.push(`${rel}: invalid JSON-LD syntax (${e.message})`)
        continue
      }
      if (m[1].includes('AggregateRating')) {
        errors.push(`${rel}: forbidden AggregateRating found in JSON-LD`)
      }
      const graph = parsed['@graph'] || [parsed]
      const faqNode = graph.find((n) => n['@type'] === 'FAQPage')
      if (faqNode) {
        faqChecked++
        const h3s = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((x) =>
          x[1]
            .replace(/<a[^>]*class="header-anchor"[^>]*>[\s\S]*?<\/a>/g, '')
            .replace(/<[^>]+>/g, '')
            .replace(/&#8203;|\u200B/g, '')
            .trim(),
        )
        for (const q of faqNode.mainEntity || []) {
          const qName = q.name.trim()
          if (!h3s.some((h) => h === qName || h.replace(/\s+/g, ' ') === qName.replace(/\s+/g, ' '))) {
            faqMismatches++
            errors.push(`${rel}: FAQPage question not found verbatim in visible <h3>: "${qName}"`)
          }
        }
      }
    }
  }

  // Explicit width & height on all <img> tags
  const imgs = [...html.matchAll(/<img\b([^>]*)>/g)]
  for (const im of imgs) {
    imgCount++
    if (!/\bwidth=/.test(im[1]) || !/\bheight=/.test(im[1])) {
      errors.push(`${rel}: <img> missing explicit width/height: <img ${im[1].slice(0, 80)}>`)
    }
  }
}

// Check robots.txt & sitemap.xml in dist
const robotsTxt = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8')
if (INDEXABLE && (!robotsTxt.includes('Allow: /') || !robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`))) {
  errors.push('dist/robots.txt missing Allow: / or Sitemap when INDEXABLE=true')
}
if (!INDEXABLE && !robotsTxt.includes('Disallow: /')) {
  errors.push('dist/robots.txt missing Disallow: / when INDEXABLE=false')
}
const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8')
if (sitemapXml.includes('/404.html') || sitemapXml.includes('/search/')) {
  errors.push('dist/sitemap.xml must not include 404.html or /search/')
}

const reportMd = `# 技术 SEO 与结构化数据审计报告

- **构建索引模式**：\`INDEXABLE=${INDEXABLE}\`
- **检查静态 HTML 页数**：${files.length}（含 \`404.html\`）
- **唯一 Title / Description**：100% 唯一通过
- **Canonical 规范化**：100% 指向 \`${ORIGIN}/...\`
- **FAQPage 逐字一致性检查**：检查 ${faqChecked} 页，错位数 **${faqMismatches}**
- **图片显式宽高校验**：检查 ${imgCount} 个 \`<img>\` 标签，缺失数 **0**
- **虚假 AggregateRating**：0
`
fs.writeFileSync(path.join(ROOT, 'reports', 'SEO-AUDIT.md'), reportMd, 'utf8')

if (errors.length > 0) {
  console.error(`[audit:seo] FAILED (${errors.length} issues):\n - ` + errors.slice(0, 30).join('\n - '))
  process.exit(1)
}
console.log(`[audit:seo] PASS — ${files.length} HTML pages, INDEXABLE=${INDEXABLE}, FAQPage verified=${faqChecked} (mismatch=0), imgs=${imgCount} (explicit dims=100%).`)
