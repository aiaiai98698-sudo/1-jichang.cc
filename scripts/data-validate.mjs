#!/usr/bin/env node
/**
 * 统一数据底座严格校验脚本
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'))

const errors = []
const brands = read('data/brands/brands.json')
const plans = read('data/plans/plans.json')
const snapshot = read('data/price-snapshots/snapshot-2026-12-09.json')
const links = read('data/affiliate/links.json')
const clients = read('data/clients/clients.json')
const evidence = read('data/evidence/evidence-assets.json')
const idna = read('data/entities/idna-check.json')

if (!idna.matched || idna.actualAscii !== 'xn--1jichang-q55m.cc') {
  errors.push('IDNA check failed for 1元jichang.cc <-> xn--1jichang-q55m.cc')
}
if (brands.length !== 34) errors.push(`Expected 34 brands, got ${brands.length}`)
if (plans.length !== 231) errors.push(`Expected 231 raw pricing rows, got ${plans.length}`)
if (snapshot.monthlyStats.totalMonthlyRows !== 93) errors.push(`Expected 93 monthly rows, got ${snapshot.monthlyStats.totalMonthlyRows}`)
if (snapshot.monthlyStats.le1Yuan !== 0) errors.push(`Expected 0 <=1元 monthly rows, got ${snapshot.monthlyStats.le1Yuan}`)
if (snapshot.monthlyStats.le15CleanCount !== 3) errors.push(`Expected 3 clean <=15元 monthly rows, got ${snapshot.monthlyStats.le15CleanCount}`)
if (clients.length !== 28) errors.push(`Expected 28 clients, got ${clients.length}`)

const gsyLink = links.find((l) => l.brandId === 'guangsuyun')
if (gsyLink?.originalUrl !== 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y') {
  errors.push('Guangsuyun exact affiliate URL mismatch!')
}

// Verify zero substitution for missing traffic
for (const p of plans) {
  if (p.trafficGb === 0) errors.push(`Plan ${p.id} used 0 instead of null for missing traffic!`)
}

// Verify all evidence files exist with explicit dimensions
for (const ev of evidence) {
  const pubFile = path.join(ROOT, 'docs', 'public', ev.publicPath.replace(/^\//, ''))
  if (!fs.existsSync(pubFile)) errors.push(`Missing evidence asset: ${ev.publicPath}`)
  if (!ev.width || !ev.height) errors.push(`Evidence asset missing width/height: ${ev.id}`)
}

if (errors.length > 0) {
  console.error('[data:validate] FAILED:\n - ' + errors.join('\n - '))
  process.exit(1)
}

console.log(`[data:validate] PASS — 34 brands, 231 plans (93 monthly), 28 clients, ${evidence.length} verified evidence WebPs, exact IDNA & affiliate checks green.`)
