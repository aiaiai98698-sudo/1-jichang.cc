#!/usr/bin/env node
/**
 * 构建 Pagefind 中文全文检索索引（仅索引 docs/.vitepress/dist 中公开正文区域）
 */
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')

if (!fs.existsSync(DIST)) {
  console.error('[search:index] Dist directory missing. Run vitepress build first.')
  process.exit(1)
}

execSync(`npx pagefind --site "${DIST}" --force-language zh`, {
  stdio: 'inherit',
  cwd: ROOT,
})

const pfJs = path.join(DIST, 'pagefind', 'pagefind.js')
if (!fs.existsSync(pfJs)) {
  console.error('[search:index] Failed: pagefind.js not found in dist/pagefind/')
  process.exit(1)
}
console.log('[search:index] Pagefind Chinese index verified at docs/.vitepress/dist/pagefind/')
