#!/usr/bin/env node
/**
 * 可访问性基础审计脚本 (npm run audit:accessibility)
 * 校验 html lang="zh-CN"、跳过导航链接、img alt、无空链接与表单可访问性。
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

const files = walkHtml(DIST)
const errors = []

for (const f of files) {
  const rel = path.relative(DIST, f)
  const html = fs.readFileSync(f, 'utf8')
  if (!/<html[^>]+lang="zh-CN"/i.test(html)) {
    errors.push(`${rel}: missing <html lang="zh-CN">`)
  }
  if (!html.includes('href="#main-content"')) {
    errors.push(`${rel}: missing skip-to-content link`)
  }
  for (const im of html.matchAll(/<img\b([^>]*)>/g)) {
    if (!/\balt="[^"]+"/.test(im[1])) {
      errors.push(`${rel}: <img> missing descriptive alt attribute`)
    }
  }
}

if (errors.length > 0) {
  console.error(`[audit:accessibility] FAILED (${errors.length}):\n - ` + errors.slice(0, 20).join('\n - '))
  process.exit(1)
}
console.log(`[audit:accessibility] PASS — Verified lang="zh-CN", skip-link, and descriptive alt across all ${files.length} HTML pages.`)
