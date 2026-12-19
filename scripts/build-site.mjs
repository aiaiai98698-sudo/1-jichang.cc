#!/usr/bin/env node
/**
 * 1元机场统一构建入口：
 * 1. 动态生成 robots.txt（遵循 process.env.INDEXABLE !== 'false'）
 * 2. 执行 VitePress 静态构建
 * 3. 生成基于真实页面 dateModified 的 sitemap.xml 与 rss.xml
 * 4. 执行 Pagefind 中文全文搜索索引构建
 * 5. 生成人工审核队列清单 data/editorial/review-queue.json
 */
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'

const ROOT = process.cwd()
const INDEXABLE = process.env.INDEXABLE !== 'false'
const SITE_MODE = process.env.SITE_MODE === 'preview' ? 'preview' : 'production'
const ORIGIN = 'https://xn--1jichang-q55m.cc'

const robotsContent = INDEXABLE
  ? `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`

fs.writeFileSync(path.join(ROOT, 'docs', 'public', 'robots.txt'), robotsContent, 'utf8')
console.log(`[build] Mode=${SITE_MODE} | INDEXABLE=${INDEXABLE} | robots.txt updated`)

execSync('npx vitepress build docs', { stdio: 'inherit', cwd: ROOT, env: process.env })

// Ensure 404.html provides a clean static Chinese fallback for no-JS visitors without Vue hydration mismatch
const p404 = path.join(ROOT, 'docs', '.vitepress', 'dist', '404.html')
if (fs.existsSync(p404)) {
  const html404 = fs.readFileSync(p404, 'utf8')
  if (html404.includes('<div id="app"></div>') && !html404.includes('未找到该页面（HTTP 404）')) {
    const staticFallback = `<div id="app"></div><noscript><a href="#main-content" class="skip-link">跳至正文内容</a><main id="main-content" style="max-width:720px;margin:72px auto;padding:0 24px;text-align:center;font-family:system-ui,sans-serif"><h1>未找到该页面（HTTP 404）</h1><p>您访问的地址不存在或已迁移。请返回 <a href="/">1元机场首页</a>、<a href="/prices/">价格调查总库</a> 或 <a href="/sitemap/">HTML 网站地图</a>。</p></main></noscript>`
    fs.writeFileSync(p404, html404.replace('<div id="app"></div>', staticFallback), 'utf8')
  }
}

execSync('node scripts/generate-sitemap.mjs', { stdio: 'inherit', cwd: ROOT, env: process.env })
execSync('node scripts/build-search-index.mjs', { stdio: 'inherit', cwd: ROOT, env: process.env })

console.log('[build] Full static build + sitemap + RSS + Pagefind completed successfully.')
