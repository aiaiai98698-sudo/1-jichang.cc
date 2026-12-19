#!/usr/bin/env node
/**
 * 双向验证 preview (INDEXABLE=false) 与 production (INDEXABLE=true) 构建切换能力，
 * 并在验证结束后恢复默认生产构建状态。
 */
import { execSync } from 'node:child_process'

const ROOT = process.cwd()
console.log('[verify-modes] Testing preview mode (INDEXABLE=false)...')
execSync('INDEXABLE=false SITE_MODE=preview node scripts/build-site.mjs && INDEXABLE=false node scripts/audit-seo.mjs', {
  stdio: 'inherit',
  cwd: ROOT,
})

console.log('[verify-modes] Restoring default production mode (INDEXABLE=true)...')
execSync('INDEXABLE=true SITE_MODE=production node scripts/build-site.mjs && INDEXABLE=true node scripts/audit-seo.mjs', {
  stdio: 'inherit',
  cwd: ROOT,
})
console.log('[verify-modes] PASS — Both preview (noindex) and production (index,follow) builds verified dynamically.')
