#!/usr/bin/env node
/**
 * IndexNow 安全推送工具（V6.0 增强版）
 * - 默认 --dry-run，绝不在未授权状态下对外发起网络请求
 * - 零占位符密钥：必须通过环境变量 INDEXNOW_KEY 提供真实密钥，且验证根目录存在对应 <key>.txt
 * - 支持 --urls=/prices/,/brands/guangsuyun/ 仅提交变更 URL，自动规范化与去重
 */
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const isSubmit = args.includes('--submit')
const isDryRun = !isSubmit
const urlsArg = args.find((a) => a.startsWith('--urls='))
const key = (process.env.INDEXNOW_KEY || '').trim()
const HOST = 'xn--1jichang-q55m.cc'
const ORIGIN = `https://${HOST}`
const ROOT = process.cwd()
const sitemapPath = path.join(ROOT, 'docs', 'public', 'sitemap.xml')

if (!fs.existsSync(sitemapPath)) {
  console.error('[indexnow] sitemap.xml not found. Run npm run sitemap first.')
  process.exit(1)
}

const xml = fs.readFileSync(sitemapPath, 'utf8')
const sitemapUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())

let candidateUrls = sitemapUrls
if (urlsArg) {
  const rawList = urlsArg
    .slice('--urls='.length)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  candidateUrls = rawList.map((u) => {
    if (u.startsWith('https://')) return u
    const normalized = u.startsWith('/') ? u : `/${u}`
    return `${ORIGIN}${normalized}`
  })
}

// Strictly validate canonical origin, exclude 404/search, and deduplicate
const urlSet = new Set()
const invalidUrls = []
for (const u of candidateUrls) {
  if (!u.startsWith(`${ORIGIN}/`) || u.includes('/404.html') || u.includes('/search/')) {
    invalidUrls.push(u)
    continue
  }
  urlSet.add(u)
}
const urls = [...urlSet]

if (invalidUrls.length > 0) {
  console.error(`[indexnow] Rejected ${invalidUrls.length} invalid/non-canonical URLs:`, invalidUrls.slice(0, 5))
  process.exit(1)
}

if (isDryRun) {
  console.log(`[indexnow] DRY-RUN PASS: ${urls.length} deduplicated canonical URLs ready for ${ORIGIN}.`)
  console.log(`[indexnow] Host=${HOST} | KeyConfigured=${Boolean(key)} | Endpoint=https://api.indexnow.org/indexnow`)
  console.log('[indexnow] No external network request sent. Pass --submit with INDEXNOW_KEY only after production deploy & approval.')
  process.exit(0)
}

if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error('[indexnow] Blocked: valid INDEXNOW_KEY environment variable (8-128 alnum/hyphen chars) is required for --submit.')
  process.exit(1)
}

const keyFilePath = path.join(ROOT, 'docs', 'public', `${key}.txt`)
if (!fs.existsSync(keyFilePath)) {
  console.error(`[indexnow] Blocked: verification key file docs/public/${key}.txt not found. Deploy the key file first.`)
  process.exit(1)
}

const payload = {
  host: HOST,
  key,
  keyLocation: `${ORIGIN}/${key}.txt`,
  urlList: urls,
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
})
console.log(`[indexnow] Submitted ${urls.length} URLs -> HTTP ${res.status}`)
if (!res.ok) process.exit(1)
