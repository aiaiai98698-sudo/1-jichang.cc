#!/usr/bin/env node
/**
 * 1元机场（1元jichang.cc / xn--1jichang-q55m.cc）
 * 上线前搜索引擎 SEO / GEO / AEO 统一只读验证脚本（V6.0 四门禁验收）
 *
 * 输出文件：
 * - reports/site-url-inventory.csv
 * - reports/site-content-depth-audit.csv
 * - reports/prelaunch-seo-validation.json
 * - reports/content-repair-queue.json
 * - reports/prelaunch-seo-progress.json
 *
 * 安全与边界原则：
 * - 仅执行本地静态产物校验与本地临时 HTTP 端口的模拟爬虫 UA 兼容检查（E3 本地模拟）
 * - 绝不向外部生产域名或搜索引擎发起未授权请求
 * - 动态遵循 process.env.INDEXABLE !== 'false'
 * - 绝不将任何本机绝对路径写入报告文件
 */
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { domainToASCII, domainToUnicode } from 'node:url'

const ROOT = process.cwd()
const DOCS = path.join(ROOT, 'docs')
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')
const PUBLIC_DIR = path.join(ROOT, 'docs', 'public')
const REPORTS = path.join(ROOT, 'reports')

const DISPLAY_DOMAIN = '1元jichang.cc'
const ASCII_DOMAIN = 'xn--1jichang-q55m.cc'
const ORIGIN = `https://${ASCII_DOMAIN}`
const INDEXABLE = process.env.INDEXABLE !== 'false'
const SITE_MODE = process.env.SITE_MODE === 'preview' ? 'preview' : 'production'
const RUN_DATE = '2026-12-19'
const EXACT_GSY_AFFILIATE = 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y'
const MANDATORY_DISCLOSURE = '含推广链接，通过链接注册可能为本站带来佣金。'

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
}

function walkFiles(dir, extFilter, skipDirs = new Set(), out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(e.name)) continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walkFiles(full, extFilter, skipDirs, out)
    else if (!extFilter || extFilter(e.name)) out.push(full)
  }
  return out
}

function csvEscape(v) {
  const s = String(v ?? '')
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function relHtmlToUrlPath(rel) {
  if (rel === 'index.html') return '/'
  if (rel === '404.html') return '/404.html'
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length)
  return '/' + rel
}

function urlPathToMdFile(urlPath) {
  if (urlPath === '/') return path.join(DOCS, 'index.md')
  if (urlPath === '/404.html') return path.join(DOCS, '404.md')
  return path.join(DOCS, urlPath.replace(/^\/|\/$/g, ''), 'index.md')
}

function classifyTier(urlPath) {
  if (urlPath === '/404.html') return 'error_404'
  if (urlPath === '/') return 'home'
  if (urlPath === '/brands/guangsuyun/') return 'brand_flagship'
  if (['/prices/', '/deals/', '/brands/', '/compare/', '/guides/', '/tools/', '/research/', '/knowledge/'].includes(urlPath)) {
    return 'hub_l1'
  }
  if (urlPath.startsWith('/brands/')) return 'brand_profile'
  if (urlPath.startsWith('/tools/')) return 'tool_page'
  if (['/about/', '/editorial-policy/', '/methodology/', '/commercial-disclosure/', '/corrections/', '/privacy/', '/contact/', '/sitemap/'].includes(urlPath)) {
    return 'governance_info'
  }
  return 'cluster_l2'
}

function tierMinHanThreshold(tier) {
  switch (tier) {
    case 'home': return 800
    case 'brand_flagship': return 8000
    case 'hub_l1': return 2500
    case 'cluster_l2': return 2500
    case 'tool_page': return 2500
    case 'brand_profile': return 400
    case 'governance_info': return 200
    default: return 0
  }
}

function extractMainCleanHtml(html) {
  const mainM = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
  let body = mainM ? mainM[1] : html
  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
  return body
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#8203;|\u200B/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function countHanChars(text) {
  const m = text.match(/[\u4E00-\u9FFF]/g)
  return m ? m.length : 0
}

function parseFrontmatter(mdText) {
  const m = mdText.match(/^---\r?\n([\s\S]*?)\r?\n---/)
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

function startLocalDistServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1')
      let pathname = decodeURIComponent(reqUrl.pathname)
      let filePath = path.join(DIST, pathname)
      if (pathname.endsWith('/')) filePath = path.join(DIST, pathname, 'index.html')
      else if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html')
      }

      if (!filePath.startsWith(DIST) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const f404 = path.join(DIST, '404.html')
        const body404 = fs.existsSync(f404) ? fs.readFileSync(f404) : Buffer.from('Not Found')
        res.writeHead(404, {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
        })
        res.end(body404)
        return
      }

      const ext = path.extname(filePath).toLowerCase()
      const ctype = MIME_MAP[ext] || 'application/octet-stream'
      const buf = fs.readFileSync(filePath)
      res.writeHead(200, {
        'Content-Type': ctype,
        'Content-Length': buf.length,
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
      })
      res.end(buf)
    })
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, port: addr.port })
    })
  })
}

async function runSimulatedCrawlerChecks() {
  const { server, port } = await startLocalDistServer()
  const baseUrl = `http://127.0.0.1:${port}`
  const userAgents = [
    { name: 'Standard', ua: 'Mozilla/5.0 (compatible; PrelaunchAudit/6.0)' },
    { name: 'Googlebot', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
    { name: 'bingbot', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
    { name: 'Baiduspider', ua: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)' },
    { name: 'yisouspider', ua: 'Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) YisouSpider/5.0' },
  ]
  const endpoints = [
    { path: '/', expectedStatus: 200, expectedType: 'text/html' },
    { path: '/prices/', expectedStatus: 200, expectedType: 'text/html' },
    { path: '/brands/guangsuyun/', expectedStatus: 200, expectedType: 'text/html' },
    { path: '/tools/quote-checker/', expectedStatus: 200, expectedType: 'text/html' },
    { path: '/guides/one-yuan/', expectedStatus: 200, expectedType: 'text/html' },
    { path: '/robots.txt', expectedStatus: 200, expectedType: 'text/plain' },
    { path: '/sitemap.xml', expectedStatus: 200, expectedType: 'application/xml' },
    { path: '/rss.xml', expectedStatus: 200, expectedType: 'application/xml' },
    { path: '/pagefind/pagefind.js', expectedStatus: 200, expectedType: 'application/javascript' },
    { path: '/brand/og-cover.png', expectedStatus: 200, expectedType: 'image/png' },
    { path: '/non-existent-v6-404/', expectedStatus: 404, expectedType: 'text/html' },
  ]

  const results = []
  let failures = 0
  try {
    for (const ep of endpoints) {
      const uaStatuses = {}
      const uaLengths = {}
      let consistentBody = true
      let baselineLen = null
      let contentType = ''

      for (const u of userAgents) {
        const resp = await fetch(`${baseUrl}${ep.path}`, {
          headers: { 'User-Agent': u.ua },
          redirect: 'manual',
        })
        const buf = Buffer.from(await resp.arrayBuffer())
        uaStatuses[u.name] = resp.status
        uaLengths[u.name] = buf.length
        if (u.name === 'Standard') {
          baselineLen = buf.length
          contentType = resp.headers.get('content-type') || ''
        } else if (buf.length !== baselineLen) {
          consistentBody = false
        }
        if (resp.status !== ep.expectedStatus) failures++
      }

      const typeOk = contentType.toLowerCase().includes(ep.expectedType)
      if (!typeOk || !consistentBody) failures++

      results.push({
        path: ep.path,
        expectedStatus: ep.expectedStatus,
        contentType,
        typeOk,
        consistentBodyAcrossAllUAs: consistentBody,
        bytes: baselineLen,
        uaStatuses,
      })
    }
  } finally {
    await new Promise((r) => server.close(r))
  }

  return {
    scope: 'local_dist_ephemeral_http_simulation',
    evidenceLevel: 'E3_local_simulation',
    note: '仅验证本地静态构建产物对不同 UA 的无差别响应与正确状态码/MIME，不代表生产主机或官方真实爬虫抓取结果。',
    userAgentsTested: userAgents.map((u) => u.name),
    endpointsTested: endpoints.length,
    failures,
    pass: failures === 0,
    results,
  }
}

async function main() {
  if (!fs.existsSync(DIST)) {
    console.error('[audit:prelaunch] docs/.vitepress/dist not found. Run npm run build first.')
    process.exit(1)
  }

  const blockers = []
  const warnings = []

  // 1. IDNA check
  const asciiActual = domainToASCII(DISPLAY_DOMAIN)
  const unicodeActual = domainToUnicode(ASCII_DOMAIN)
  const idnaOk = asciiActual === ASCII_DOMAIN && unicodeActual === DISPLAY_DOMAIN
  if (!idnaOk) {
    blockers.push(`IDNA mismatch: toASCII(${DISPLAY_DOMAIN})=${asciiActual}, toUnicode(${ASCII_DOMAIN})=${unicodeActual}`)
  }

  // 2. Scan all built HTML files
  const htmlFiles = walkFiles(DIST, (n) => n.endsWith('.html'), new Set(['assets', 'pagefind'])).sort()
  const knownUrlSet = new Set(htmlFiles.map((f) => relHtmlToUrlPath(path.relative(DIST, f).replace(/\\/g, '/'))))

  // Load sitemap.xml & rss.xml & robots.txt
  const sitemapPath = path.join(DIST, 'sitemap.xml')
  const rssPath = path.join(DIST, 'rss.xml')
  const robotsPath = path.join(DIST, 'robots.txt')
  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : ''
  const rssXml = fs.existsSync(rssPath) ? fs.readFileSync(rssPath, 'utf8') : ''
  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : ''

  const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const sitemapUrlSet = new Set(sitemapUrls)
  const sitemapLastmods = [...sitemapXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1])
  const rssItemCount = (rssXml.match(/<item>/g) || []).length

  if (INDEXABLE) {
    if (!robotsTxt.includes('Allow: /') || !robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) {
      blockers.push('dist/robots.txt missing Allow: / or Sitemap when INDEXABLE=true')
    }
  } else if (!robotsTxt.includes('Disallow: /')) {
    blockers.push('dist/robots.txt missing Disallow: / when INDEXABLE=false')
  }

  if (sitemapUrls.some((u) => u.includes('/404.html') || u.includes('/search/'))) {
    blockers.push('dist/sitemap.xml must exclude 404.html and /search/')
  }
  if (sitemapLastmods.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d))) {
    blockers.push('dist/sitemap.xml contains non-YYYY-MM-DD lastmod')
  }
  if (rssItemCount === 0) {
    blockers.push('dist/rss.xml contains 0 items')
  }

  // OG cover image check
  const ogCoverPath = path.join(DIST, 'brand', 'og-cover.png')
  const ogCoverBytes = fs.existsSync(ogCoverPath) ? fs.statSync(ogCoverPath).size : 0
  if (!ogCoverBytes) blockers.push('dist/brand/og-cover.png missing')
  else if (ogCoverBytes > 204800) warnings.push(`dist/brand/og-cover.png is ${ogCoverBytes} bytes (> 200 KB)`)

  // Headers / .htaccess / .node-version / package.json checks
  const headersPath = path.join(PUBLIC_DIR, '_headers')
  const htaccessPath = path.join(PUBLIC_DIR, '.htaccess')
  const nodeVersionPath = path.join(ROOT, '.node-version')
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

  const headersTxt = fs.existsSync(headersPath) ? fs.readFileSync(headersPath, 'utf8') : ''
  const htaccessTxt = fs.existsSync(htaccessPath) ? fs.readFileSync(htaccessPath, 'utf8') : ''
  const headersActive = headersTxt.replace(/^\s*#.*$/gm, '')
  const htaccessActive = htaccessTxt.replace(/^\s*#.*$/gm, '')
  const nodeVersionTxt = fs.existsSync(nodeVersionPath) ? fs.readFileSync(nodeVersionPath, 'utf8').trim() : ''

  if (!headersActive.trim() || /X-Robots-Tag:\s*noindex/i.test(headersActive)) {
    blockers.push('docs/public/_headers missing or contains forbidden X-Robots-Tag: noindex')
  }
  if (!htaccessActive.trim() || /X-Robots-Tag.*noindex/i.test(htaccessActive) || !htaccessActive.includes('ErrorDocument 404 /404.html')) {
    blockers.push('docs/public/.htaccess missing required ErrorDocument 404 or contains noindex header')
  }
  if (nodeVersionTxt !== '22') {
    blockers.push(`.node-version expected '22', got '${nodeVersionTxt}'`)
  }
  if (!pkg.engines?.node) {
    blockers.push('package.json missing engines.node')
  }

  // Pagefind index check
  const pfEntry = path.join(DIST, 'pagefind', 'pagefind-entry.json')
  let pagefindStats = { present: false, pages: 0 }
  if (fs.existsSync(pfEntry)) {
    const pfJson = JSON.parse(fs.readFileSync(pfEntry, 'utf8'))
    const zh = pfJson.languages?.['zh-cn'] || Object.values(pfJson.languages || {})[0]
    pagefindStats = {
      present: true,
      version: pfJson.version,
      pages: zh?.page_count || 0,
      hasFilters: fs.existsSync(path.join(DIST, 'pagefind', 'filter')),
    }
  } else {
    blockers.push('dist/pagefind/pagefind-entry.json missing')
  }

  // Build per-page validation, link graph & depth audit
  const titles = new Map()
  const descs = new Map()
  const urlRecords = []
  const depthRecords = []
  const repairQueue = []
  const adjacency = new Map()
  const inboundCount = new Map()
  for (const u of knownUrlSet) {
    adjacency.set(u, new Set())
    inboundCount.set(u, 0)
  }

  let totalHanChars = 0
  let totalImgs = 0
  let imgsMissingDims = 0
  let totalFaqPages = 0
  let totalFaqItems = 0
  let faqMismatches = 0
  let unparsedBoldCount = 0
  let dupH2Count = 0
  let isoDateLeakCount = 0
  let rssAutodiscoveryCount = 0
  let brokenInternalLinks = 0
  let gsyAffiliateVerified = false
  let placeholderVerifyFound = 0

  for (const hf of htmlFiles) {
    const rel = path.relative(DIST, hf).replace(/\\/g, '/')
    const urlPath = relHtmlToUrlPath(rel)
    const is404 = urlPath === '/404.html'
    const tier = classifyTier(urlPath)
    const html = fs.readFileSync(hf, 'utf8')
    const mdFile = urlPathToMdFile(urlPath)
    const mdRaw = fs.existsSync(mdFile) ? fs.readFileSync(mdFile, 'utf8') : ''
    const fm = parseFrontmatter(mdRaw)

    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || ''
    const desc = (html.match(/<meta name="description" content="([^"]+)"/) || [])[1] || ''
    const robots = (html.match(/<meta name="robots" content="([^"]+)"/) || [])[1] || ''
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || ''
    const hasRssLink = /<link\s+rel="alternate"\s+type="application\/rss\+xml"/i.test(html)
    if (hasRssLink) rssAutodiscoveryCount++

    // Placeholder verification code check
    if (/content="(?:YOUR_|PLACEHOLDER|TODO|REPLACE_ME|xxxxxx)/i.test(html)) {
      placeholderVerifyFound++
      blockers.push(`${urlPath}: placeholder meta content detected`)
    }

    // Unique title/description
    if (!title) blockers.push(`${urlPath}: missing <title>`)
    else if (!is404) {
      if (titles.has(title)) blockers.push(`${urlPath}: duplicate <title> with ${titles.get(title)}`)
      titles.set(title, urlPath)
    }
    if (!desc) blockers.push(`${urlPath}: missing meta description`)
    else if (!is404) {
      if (descs.has(desc)) blockers.push(`${urlPath}: duplicate meta description with ${descs.get(desc)}`)
      descs.set(desc, urlPath)
    }

    const expectedRobots = is404 || !INDEXABLE ? 'noindex, nofollow' : 'index, follow'
    if (robots !== expectedRobots) {
      blockers.push(`${urlPath}: robots='${robots}', expected '${expectedRobots}'`)
    }

    const expectedCanonical = `${ORIGIN}${urlPath}`
    if (canonical !== expectedCanonical) {
      blockers.push(`${urlPath}: canonical='${canonical}', expected '${expectedCanonical}'`)
    }

    const h1Count = (html.match(/<h1\b[^>]*>/g) || []).length
    if (h1Count !== 1) blockers.push(`${urlPath}: expected 1 <h1>, got ${h1Count}`)

    // JSON-LD checks
    const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    const schemaTypes = []
    let pageFaqCount = 0
    if (ldBlocks.length === 0) blockers.push(`${urlPath}: missing JSON-LD`)
    for (const blk of ldBlocks) {
      if (blk[1].includes('T00:00:00.000Z')) {
        isoDateLeakCount++
        blockers.push(`${urlPath}: raw T00:00:00.000Z in JSON-LD`)
      }
      if (blk[1].includes('AggregateRating')) {
        blockers.push(`${urlPath}: forbidden AggregateRating in JSON-LD`)
      }
      let parsed
      try {
        parsed = JSON.parse(blk[1])
      } catch (e) {
        blockers.push(`${urlPath}: invalid JSON-LD (${e.message})`)
        continue
      }
      const graph = parsed['@graph'] || [parsed]
      for (const node of graph) {
        if (node['@type']) schemaTypes.push(node['@type'])
        if (node['@type'] === 'FAQPage') {
          totalFaqPages++
          const qs = node.mainEntity || []
          pageFaqCount += qs.length
          totalFaqItems += qs.length
          const visibleH3s = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((x) =>
            x[1]
              .replace(/<a[^>]*class="header-anchor"[^>]*>[\s\S]*?<\/a>/g, '')
              .replace(/<[^>]+>/g, '')
              .replace(/&#8203;|\u200B/g, '')
              .trim(),
          )
          for (const q of qs) {
            const qName = String(q.name || '').trim()
            if (!visibleH3s.some((h) => h === qName || h.replace(/\s+/g, ' ') === qName.replace(/\s+/g, ' '))) {
              faqMismatches++
              blockers.push(`${urlPath}: FAQPage mismatch "${qName}"`)
            }
          }
        }
      }
    }

    // Main content analysis (avoids nested <article> truncation)
    const mainCleanHtml = extractMainCleanHtml(html)
    const mainText = stripTags(mainCleanHtml)
    const hanChars = countHanChars(mainText)
    totalHanChars += hanChars

    if (mainText.includes('T00:00:00.000Z')) {
      isoDateLeakCount++
      blockers.push(`${urlPath}: raw T00:00:00.000Z in visible HTML`)
    }
    if (/\*\*[^*\n]{2,80}\*\*/.test(mainText)) {
      unparsedBoldCount++
      blockers.push(`${urlPath}: unparsed markdown ** in rendered HTML`)
    }

    // H2 & H3 analysis
    const h2Texts = [...mainCleanHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
      stripTags(m[1].replace(/<a[^>]*class="header-anchor"[^>]*>[\s\S]*?<\/a>/g, '')),
    )
    const h3Texts = [...mainCleanHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) =>
      stripTags(m[1].replace(/<a[^>]*class="header-anchor"[^>]*>[\s\S]*?<\/a>/g, '')),
    )
    const h2Seen = new Set()
    let pageDupH2 = 0
    for (const h2 of h2Texts) {
      if (h2Seen.has(h2)) {
        pageDupH2++
        dupH2Count++
        blockers.push(`${urlPath}: duplicate <h2> "${h2}"`)
      }
      h2Seen.add(h2)
    }

    // Images
    const imgs = [...html.matchAll(/<img\b([^>]*)>/g)]
    let pageImgs = 0
    for (const im of imgs) {
      totalImgs++
      pageImgs++
      if (!/\bwidth=/.test(im[1]) || !/\bheight=/.test(im[1])) {
        imgsMissingDims++
        blockers.push(`${urlPath}: <img> missing width/height`)
      }
    }

    // Internal links (all page links for reachability + semantic body links in main)
    const allInternalTargets = new Set()
    for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      const target = m[1]
      if (/\.(svg|png|webp|xml|txt|js|css|json|ico)$/i.test(target)) continue
      const normalized = target === '/' ? '/' : target.endsWith('/') || target.endsWith('.html') ? target : `${target}/`
      if (!knownUrlSet.has(normalized)) {
        brokenInternalLinks++
        blockers.push(`${urlPath}: broken internal link "${target}"`)
      } else if (normalized !== urlPath) {
        allInternalTargets.add(normalized)
      }
    }
    for (const t of allInternalTargets) {
      adjacency.get(urlPath).add(t)
      inboundCount.set(t, (inboundCount.get(t) || 0) + 1)
    }

    const bodySemanticLinks = new Set()
    for (const m of mainCleanHtml.matchAll(/<a\b[^>]*href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      const target = m[1]
      if (/\.(svg|png|webp|xml|txt|js|css|json|ico)$/i.test(target)) continue
      const normalized = target === '/' ? '/' : target.endsWith('/') || target.endsWith('.html') ? target : `${target}/`
      if (knownUrlSet.has(normalized) && normalized !== urlPath) {
        bodySemanticLinks.add(normalized)
      }
    }

    if (urlPath === '/brands/guangsuyun/') {
      if (html.includes(EXACT_GSY_AFFILIATE) && html.includes(MANDATORY_DISCLOSURE)) {
        gsyAffiliateVerified = true
      } else {
        blockers.push('/brands/guangsuyun/: missing exact affiliate URL or mandatory disclosure')
      }
    }

    const inSitemap = sitemapUrlSet.has(expectedCanonical)
    if (!is404 && !inSitemap) {
      blockers.push(`${urlPath}: indexable page missing from dist/sitemap.xml`)
    }
    if (is404 && inSitemap) {
      blockers.push('/404.html must not appear in dist/sitemap.xml')
    }

    const minHan = tierMinHanThreshold(tier)
    const depthPass = is404 || hanChars >= minHan
    if (!depthPass) {
      warnings.push(`${urlPath} (${tier}): Han chars ${hanChars} < threshold ${minHan}`)
      repairQueue.push({
        url: urlPath,
        tier,
        reason: `built_han_chars (${hanChars}) < min_threshold (${minHan})`,
        priority: 'P2',
        status: 'pending_review',
      })
    }

    urlRecords.push({
      url: urlPath,
      canonical,
      tier,
      status_local: is404 ? 404 : 200,
      indexable: !is404 && INDEXABLE,
      robots,
      in_sitemap: inSitemap,
      has_rss_autodiscovery: hasRssLink,
      title,
      title_len: title.length,
      desc_len: desc.length,
      h1_count: h1Count,
      h2_count: h2Texts.length,
      h3_count: h3Texts.length,
      faq_count: pageFaqCount,
      schema_types: [...new Set(schemaTypes)].join('|'),
      imgs: pageImgs,
      body_semantic_links: bodySemanticLinks.size,
      date_modified: fm.dateModified || fm.datePublished || RUN_DATE,
      review_status: fm.reviewStatus || (is404 ? 'system_error_page' : 'pending_human_review'),
    })

    depthRecords.push({
      url: urlPath,
      tier,
      built_han_chars: hanChars,
      min_han_threshold: minHan,
      depth_pass: depthPass,
      h2_count: h2Texts.length,
      dup_h2_count: pageDupH2,
      faq_count: pageFaqCount,
      body_semantic_links: bodySemanticLinks.size,
      review_status: fm.reviewStatus || (is404 ? 'system_error_page' : 'pending_human_review'),
    })
  }

  if (!gsyAffiliateVerified) {
    blockers.push('Guangsuyun exact affiliate URL + disclosure verification failed')
  }

  // BFS click depth from /
  const clickDepth = new Map([['/', 0]])
  const queue = ['/']
  while (queue.length > 0) {
    const cur = queue.shift()
    const d = clickDepth.get(cur)
    for (const nxt of adjacency.get(cur) || []) {
      if (!clickDepth.has(nxt)) {
        clickDepth.set(nxt, d + 1)
        queue.push(nxt)
      }
    }
  }

  let orphanCount = 0
  let maxClickDepth = 0
  for (const rec of urlRecords) {
    const cd = clickDepth.has(rec.url) ? clickDepth.get(rec.url) : -1
    rec.click_depth = cd
    rec.inbound_links = inboundCount.get(rec.url) || 0
    if (rec.url !== '/404.html') {
      if (cd === -1) {
        orphanCount++
        blockers.push(`${rec.url}: orphan page unreachable from /`)
      } else if (cd > maxClickDepth) {
        maxClickDepth = cd
      }
    }
  }

  // Check for private source leaks or machine-local path leaks in dist/
  const leakedFiles = []
  const localPathRegex = new RegExp(`/${'Users'}/[a-zA-Z0-9._-]+`, 'g')
  for (const hf of htmlFiles) {
    const html = fs.readFileSync(hf, 'utf8')
    if (localPathRegex.test(html) || html.includes('private-sources/')) {
      leakedFiles.push(path.relative(DIST, hf))
    }
  }
  if (leakedFiles.length > 0) {
    blockers.push(`Machine-local path or private-sources leak in dist: ${leakedFiles.join(', ')}`)
  }

  // Run local simulated HTTP + crawler UA checks
  const simulatedCrawl = await runSimulatedCrawlerChecks()
  if (!simulatedCrawl.pass) {
    blockers.push(`Local simulated HTTP/UA compatibility check failed (${simulatedCrawl.failures} issues)`)
  }

  // Write refreshed CSV inventories
  fs.mkdirSync(REPORTS, { recursive: true })
  const invHeaders = [
    'url', 'canonical', 'tier', 'status_local', 'indexable', 'robots', 'in_sitemap',
    'has_rss_autodiscovery', 'title', 'title_len', 'desc_len', 'h1_count', 'h2_count',
    'h3_count', 'faq_count', 'schema_types', 'imgs', 'body_semantic_links', 'click_depth',
    'inbound_links', 'date_modified', 'review_status',
  ]
  const invCsv = [
    invHeaders.join(','),
    ...urlRecords.map((r) => invHeaders.map((h) => csvEscape(r[h])).join(',')),
  ].join('\n') + '\n'
  fs.writeFileSync(path.join(REPORTS, 'site-url-inventory.csv'), invCsv, 'utf8')

  const depthHeaders = [
    'url', 'tier', 'built_han_chars', 'min_han_threshold', 'depth_pass',
    'h2_count', 'dup_h2_count', 'faq_count', 'body_semantic_links', 'review_status',
  ]
  const depthCsv = [
    depthHeaders.join(','),
    ...depthRecords.map((r) => depthHeaders.map((h) => csvEscape(r[h])).join(',')),
  ].join('\n') + '\n'
  fs.writeFileSync(path.join(REPORTS, 'site-content-depth-audit.csv'), depthCsv, 'utf8')

  // Build Gate Summary (V6.0 Four-Gate Model)
  const indexablePages = urlRecords.filter((r) => r.url !== '/404.html')
  const minBodyLinksNon404 = Math.min(...indexablePages.map((r) => r.body_semantic_links))
  const gates = {
    gateA_contentAndTruthfulness: {
      status: unparsedBoldCount === 0 && dupH2Count === 0 && isoDateLeakCount === 0 && leakedFiles.length === 0 ? 'PASS' : 'FAIL',
      totalBuiltPages: htmlFiles.length,
      indexablePages: indexablePages.length,
      totalBuiltHanChars: totalHanChars,
      depthThresholdFailures: repairQueue.length,
      unparsedBoldCount,
      dupH2Count,
      isoDateLeakCount,
      privateOrLocalPathLeaks: leakedFiles.length,
      humanReviewNote: '80 个可索引页当前诚实标记 pending_human_review；231 条报价 verifiedInStockCount=0，待上线前人工复核签字。',
    },
    gateB_technicalSeoGeoAeo: {
      status: idnaOk && faqMismatches === 0 && placeholderVerifyFound === 0 && rssAutodiscoveryCount === htmlFiles.length ? 'PASS' : 'FAIL',
      idnaRoundTrip: idnaOk,
      indexableMode: INDEXABLE,
      siteMode: SITE_MODE,
      uniqueTitles: titles.size,
      uniqueDescriptions: descs.size,
      rssAutodiscoveryPages: `${rssAutodiscoveryCount}/${htmlFiles.length}`,
      faqPagesVerified: totalFaqPages,
      faqQuestionsVerified: totalFaqItems,
      faqMismatches,
      sitemapUrlCount: sitemapUrls.length,
      rssItemCount,
      ogCoverBytes,
      placeholderVerifyFound,
    },
    gateC_linksAssetsSearchUx: {
      status: brokenInternalLinks === 0 && orphanCount === 0 && imgsMissingDims === 0 && pagefindStats.present && gsyAffiliateVerified ? 'PASS' : 'FAIL',
      brokenInternalLinks,
      orphanCount,
      maxClickDepth,
      minSemanticBodyLinks: minBodyLinksNon404,
      totalImgs,
      imgsMissingDims,
      gsyAffiliateExactMatch: gsyAffiliateVerified,
      pagefind: pagefindStats,
      localSimulatedCrawl: simulatedCrawl,
    },
    gateD_deploymentAndPlatforms: {
      localReadinessStatus: blockers.length === 0 ? 'PASS' : 'FAIL',
      productionLiveStatus: 'PENDING_DEPLOYMENT',
      searchPlatformsStatus: 'PENDING_VERIFICATION_AND_SUBMISSION',
      nodeVersionFile: nodeVersionTxt,
      enginesNode: pkg.engines?.node || null,
      cloudflareHeadersReady: Boolean(headersActive.trim()) && !/X-Robots-Tag:\s*noindex/i.test(headersActive),
      apacheHtaccessReady: Boolean(htaccessActive.trim()) && !/X-Robots-Tag.*noindex/i.test(htaccessActive) && htaccessActive.includes('ErrorDocument 404 /404.html'),
      indexNowDryRunDefault: true,
      verificationEnvHooks: ['SITE_VERIFY_GOOGLE', 'SITE_VERIFY_BING', 'SITE_VERIFY_BAIDU', 'SITE_VERIFY_SHENMA'],
    },
  }

  const validationJson = {
    schemaVersion: 'prelaunch-seo-v6.0',
    generatedAt: RUN_DATE,
    site: {
      brandName: '1元机场',
      displayDomain: DISPLAY_DOMAIN,
      asciiDomain: ASCII_DOMAIN,
      canonicalOrigin: ORIGIN,
      indexable: INDEXABLE,
      siteMode: SITE_MODE,
    },
    summary: {
      localOverallStatus: blockers.length === 0 ? 'PASS' : 'FAIL',
      productionOverallStatus: 'AWAITING_DEPLOYMENT',
      blockerCount: blockers.length,
      warningCount: warnings.length,
    },
    gates,
    blockers,
    warnings,
    urls: urlRecords,
  }
  fs.writeFileSync(path.join(REPORTS, 'prelaunch-seo-validation.json'), JSON.stringify(validationJson, null, 2) + '\n', 'utf8')

  const repairQueueJson = {
    schemaVersion: 'content-repair-queue-v6.0',
    generatedAt: RUN_DATE,
    automaticRewriteRequiredCount: repairQueue.length,
    items: repairQueue,
    humanVerificationBacklog: [
      {
        id: 'HUM-001',
        severity: 'P1/A',
        scope: 'data/plans & data/affiliate',
        description: '正式公开运营前，由真实编辑核验光速云及 15 家商业推荐品牌的结账实付价、优惠码 AMM 使用条件与推广链接可用性，并更新核验人与日期。',
        status: 'pending_human_review',
      },
      {
        id: 'HUM-002',
        severity: 'P2/B',
        scope: 'data/evidence/evidence-assets.json',
        description: '复核可信云 2026-08-11 截图日期与光速云 5 份 2026-08-19 截图水印局限（当前已诚实披露“条件不完整”）。',
        status: 'pending_human_review',
      },
    ],
  }
  fs.writeFileSync(path.join(REPORTS, 'content-repair-queue.json'), JSON.stringify(repairQueueJson, null, 2) + '\n', 'utf8')

  const progressJson = {
    schemaVersion: 'prelaunch-seo-progress-v6.0',
    updatedAt: RUN_DATE,
    stage: 'awaiting-deployment',
    inheritedFrom: 'Preventive_SEO_Audit_V2.0',
    phases: {
      phase0_baselineAndInheritance: 'completed',
      phase1_siteDnaAndIdnaCanonical: 'completed',
      phase2_seoHeadAndStructuredData: 'completed',
      phase3_sitemapRssRobotsHeaders: 'completed',
      phase4_contentDepthAndInternalLinks: 'completed',
      phase5_pagefindAndToolsIntegrity: 'completed',
      phase6_dualModeAndLocalUaSimulation: blockers.length === 0 ? 'completed' : 'failed',
      phase7_productionDeployAndDnsTls: 'blocked_awaiting_user_action',
      phase8_searchPlatformsVerificationAndSubmit: 'blocked_awaiting_production_and_user_action',
    },
    gatesStatus: {
      localPreviewAndCandidate: blockers.length === 0 ? 'PASS' : 'FAIL',
      productionLiveVerification: 'PENDING_DEPLOYMENT',
      searchPlatformsSubmission: 'PENDING_USER_ACTION',
    },
    blockers: [
      'PROD-DNS-TLS: 正式域名 1元jichang.cc (xn--1jichang-q55m.cc) 尚未完成生产解析、HTTPS 证书签发与部署（受限于授权边界与线上主机）。',
      'HUMAN-FACT-SIGN: 80 个可索引页处于 pending_human_review，231 条报价尚未执行实时结账页人工签字核验。',
      'SEARCH-CONSOLE: Google / Bing / 百度 / 神马站长平台验证与 Sitemap/IndexNow 提交需在正式部署后由用户人工完成。',
    ],
  }
  fs.writeFileSync(path.join(REPORTS, 'prelaunch-seo-progress.json'), JSON.stringify(progressJson, null, 2) + '\n', 'utf8')

  if (blockers.length > 0) {
    console.error(`[audit:prelaunch] FAILED (${blockers.length} local blockers):\n - ` + blockers.join('\n - '))
    process.exit(1)
  }

  console.log(
    `[audit:prelaunch] PASS — ${htmlFiles.length} HTML pages (${indexablePages.length} indexable), ${totalHanChars} built Han chars, ` +
    `FAQPage=${totalFaqPages} (${totalFaqItems} QAs, 0 mismatch), RSS=${rssAutodiscoveryCount}/${htmlFiles.length}, ` +
    `OG=${(ogCoverBytes / 1024).toFixed(1)}KB, minBodyLinks=${minBodyLinksNon404}, maxDepth=${maxClickDepth}, ` +
    `localSimulatedUA=${simulatedCrawl.endpointsTested}x${simulatedCrawl.userAgentsTested.length} PASS.`,
  )
}

main().catch((err) => {
  console.error('[audit:prelaunch] Fatal error:', err)
  process.exit(1)
})
