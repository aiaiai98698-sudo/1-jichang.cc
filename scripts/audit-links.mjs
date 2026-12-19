#!/usr/bin/env node
/**
 * 内部链接、锚点、孤立页面与外链 rel 属性审计脚本 (npm run audit:links)
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')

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
const pageSet = new Set()
const pageIds = new Map()
const inboundCounts = new Map()

for (const f of files) {
  const rel = path.relative(DIST, f).replace(/\\/g, '/')
  const urlPath = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '')
  pageSet.add(urlPath)
  inboundCounts.set(urlPath, 0)
  const html = fs.readFileSync(f, 'utf8')
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
  pageIds.set(urlPath, ids)
}

const errors = []
let checkedInternal = 0
let checkedExternal = 0

for (const f of files) {
  const rel = path.relative(DIST, f).replace(/\\/g, '/')
  const curUrl = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '')
  const html = fs.readFileSync(f, 'utf8')

  for (const m of html.matchAll(/<a\b([^>]*)>/g)) {
    const attrs = m[1]
    const hrefM = attrs.match(/\bhref="([^"]+)"/)
    if (!hrefM) continue
    const href = hrefM[1]

    if (href.startsWith('http://') || href.startsWith('https://')) {
      checkedExternal++
      if (!href.startsWith('https://xn--1jichang-q55m.cc')) {
        const relM = attrs.match(/\brel="([^"]+)"/)
        const relVal = relM ? relM[1] : ''
        if (attrs.includes('data-affiliate="true"')) {
          if (!relVal.includes('nofollow') || !relVal.includes('sponsored') || !relVal.includes('noopener')) {
            errors.push(`${curUrl}: affiliate link missing rel="nofollow sponsored noopener": ${href}`)
          }
        } else if (!relVal.includes('noopener')) {
          errors.push(`${curUrl}: external link missing rel="noopener": ${href}`)
        }
      }
      continue
    }

    if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue
    checkedInternal++

    const [pathWithQuery, hashPart] = href.split('#')
    const pathPart = pathWithQuery.split('?')[0]
    let targetPath = pathPart || curUrl
    if (targetPath && !targetPath.endsWith('/') && !targetPath.includes('.')) targetPath += '/'
    if (!targetPath.startsWith('/')) continue

    if (!pageSet.has(targetPath)) {
      errors.push(`${curUrl}: broken internal link -> ${href} (resolved ${targetPath})`)
      continue
    }
    if (targetPath !== curUrl) {
      inboundCounts.set(targetPath, (inboundCounts.get(targetPath) || 0) + 1)
    }
    if (hashPart && !['main-content', 'home-calculator'].includes(hashPart)) {
      const targetIds = pageIds.get(targetPath)
      if (targetIds && !targetIds.has(decodeURIComponent(hashPart))) {
        errors.push(`${curUrl}: broken anchor -> ${href} (id '#${hashPart}' not found on ${targetPath})`)
      }
    }
  }
}

const orphans = [...inboundCounts.entries()]
  .filter(([u, cnt]) => u !== '/' && u !== '/404.html' && cnt === 0)
  .map(([u]) => u)

if (orphans.length > 0) {
  errors.push(`Orphan pages (0 inbound internal links): ${orphans.join(', ')}`)
}

if (errors.length > 0) {
  console.error(`[audit:links] FAILED (${errors.length} issues):\n - ` + errors.slice(0, 30).join('\n - '))
  process.exit(1)
}
console.log(`[audit:links] PASS — Checked ${checkedInternal} internal links & ${checkedExternal} external links across ${pageSet.size} pages: 0 broken links, 0 broken anchors, 0 orphan pages.`)
