#!/usr/bin/env node
/**
 * 实测证据完整性与反虚构审计脚本 (npm run audit:evidence)
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')
const evidence = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/evidence/evidence-assets.json'), 'utf8'))

const errors = []
for (const ev of evidence) {
  const distFile = path.join(DIST, ev.publicPath.replace(/^\//, ''))
  if (!fs.existsSync(distFile)) {
    errors.push(`Missing built evidence image in dist: ${ev.publicPath}`)
  }
  if (!ev.originalSha256 || ev.originalSha256.length !== 64) {
    errors.push(`Evidence ${ev.id} missing valid original SHA-256`)
  }
  if (!ev.limitations || ev.limitations.length === 0) {
    errors.push(`Evidence ${ev.id} missing limitations declaration`)
  }
}

const brandCoverage = new Set(evidence.map((e) => e.brandId)).size
if (errors.length > 0) {
  console.error('[audit:evidence] FAILED:\n - ' + errors.join('\n - '))
  process.exit(1)
}
console.log(`[audit:evidence] PASS — All ${evidence.length} measured WebP evidence files present in dist covering ${brandCoverage} brands with SHA-256 & limitations.`)
