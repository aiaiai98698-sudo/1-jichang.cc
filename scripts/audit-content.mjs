#!/usr/bin/env node
/**
 * 内容与中文排版质量审计脚本 (npm run content:audit)
 * 强制断言：
 * 1. 0 未解析的 ** 粗体残留（在构建 HTML 正文中）
 * 2. 0 同页重复 <h2> 标题
 * 3. 0 裸 URL 紧贴中文标点
 * 4. 0 本机绝对路径 (/Users/) 泄露进仓库源码、文档或构建产物
 * 5. 0 原始 ISO 时间戳 (T00:00:00.000Z) 或未汉化内部枚举词泄露至可见读者 HTML
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS = path.join(ROOT, 'docs')
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')

function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'cache' || e.name === 'pagefind' || e.name === 'assets') continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, ext, out)
    else if (e.name.endsWith(ext)) out.push(full)
  }
  return out
}

const issues = []

const LOCAL_PATH_RE = new RegExp('/' + 'Users/[A-Za-z0-9_.-]+')

// 1. Check Markdown files
for (const md of walk(DOCS, '.md')) {
  const rel = path.relative(ROOT, md)
  const raw = fs.readFileSync(md, 'utf8')
  const body = raw.replace(/^---[\s\S]*?---/, '')

  // Bare URL next to CJK punctuation (excluding markdown links ](https://...) and inline code)
  const noCode = body.replace(/`[^`]*`/g, '').replace(/\]\(https?:\/\/[^)]+\)/g, '')
  const bareUrlCjk = noCode.match(/https?:\/\/[^\s<>)]+[。，、；：！？）】》]/g)
  if (bareUrlCjk) {
    issues.push(`[bare-url-cjk] ${rel}: ${bareUrlCjk.join(', ')}`)
  }
  if (LOCAL_PATH_RE.test(raw)) {
    issues.push(`[local-path-leak] ${rel} contains machine-local user path`)
  }
}

// 2. Check built HTML files
const htmlFiles = walk(DIST, '.html')
if (htmlFiles.length === 0) {
  issues.push('[build-missing] docs/.vitepress/dist has no HTML files. Run npm run build first.')
}

const LEAKED_ENUMS = ['user_supplied', 'vendor_reported', 'pending_human_review', 'editor_calculated', 'pending_verification']

for (const hf of htmlFiles) {
  const rel = path.relative(DIST, hf)
  const html = fs.readFileSync(hf, 'utf8')
  const mainMatch = html.match(/<main[\s\S]*?<\/main>/)
  const mainHtml = mainMatch ? mainMatch[0] : html
  // Strip script/style/code tags for visible text checks
  const visible = mainHtml
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<code[\s\S]*?<\/code>/g, '')
    .replace(/<[^>]+>/g, ' ')

  if (/\*\*/.test(visible)) {
    issues.push(`[unparsed-bold] ${rel} contains literal '**' in visible HTML`)
  }
  if (/T\d{2}:\d{2}:\d{2}\.\d{3}Z/.test(visible)) {
    issues.push(`[raw-iso-date] ${rel} leaks raw ISO timestamp to visible HTML`)
  }
  for (const en of LEAKED_ENUMS) {
    if (visible.includes(en)) {
      issues.push(`[enum-leak] ${rel} leaks raw English internal enum '${en}' to visible HTML`)
    }
  }
  if (LOCAL_PATH_RE.test(html)) {
    issues.push(`[dist-local-path-leak] ${rel} leaks machine-local user path`)
  }

  // Duplicate <h2> inside <article> / <main>
  const h2s = [...mainHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').replace(/&#8203;/g, '').trim(),
  )
  const seen = new Set()
  for (const h of h2s) {
    if (seen.has(h)) {
      issues.push(`[dup-h2] ${rel} has duplicate <h2>: "${h}"`)
    }
    seen.add(h)
  }
}

// 3. Check scripts, data, reports, deployment, README for machine-local paths
for (const dir of ['data', 'scripts', 'reports', 'deployment', 'tests']) {
  for (const ext of ['.json', '.md', '.ts', '.mjs']) {
    for (const f of walk(path.join(ROOT, dir), ext)) {
      const txt = fs.readFileSync(f, 'utf8')
      if (LOCAL_PATH_RE.test(txt)) {
        issues.push(`[repo-local-path-leak] ${path.relative(ROOT, f)} contains machine-local user path`)
      }
    }
  }
}

if (issues.length > 0) {
  console.error(`[content:audit] FAILED (${issues.length} issues):\n - ` + issues.slice(0, 30).join('\n - '))
  process.exit(1)
}

console.log(`[content:audit] PASS — Checked ${htmlFiles.length} built HTML pages: 0 unparsed '**', 0 duplicate <h2>, 0 bare CJK URLs, 0 raw enums, 0 local path leaks.`)
