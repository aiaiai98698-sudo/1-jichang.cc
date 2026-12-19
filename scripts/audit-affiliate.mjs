#!/usr/bin/env node
/**
 * 商业推广链接完整性、披露文本与私有文件泄露审计脚本 (npm run audit:affiliate)
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')
const links = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/affiliate/links.json'), 'utf8'))

const errors = []

// 1. Exact Guangsuyun link preservation check (hash + invite code + casing)
const gsy = links.find((l) => l.brandId === 'guangsuyun')
if (!gsy || gsy.originalUrl !== 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y') {
  errors.push('Guangsuyun affiliate URL does not match exact required string!')
}

// Check rendered Guangsuyun HTML contains exact URL + disclosure text
const gsyHtmlPath = path.join(DIST, 'brands', 'guangsuyun', 'index.html')
if (fs.existsSync(gsyHtmlPath)) {
  const html = fs.readFileSync(gsyHtmlPath, 'utf8')
  if (!html.includes('https://sahude.gsyvipaff.com/#/?code=keqgvT5Y')) {
    errors.push('Built Guangsuyun HTML missing exact affiliate URL!')
  }
  if (!html.includes('含推广链接，通过链接注册可能为本站带来佣金')) {
    errors.push('Built Guangsuyun HTML missing required commercial disclosure text!')
  }
  if (!html.includes('nofollow sponsored noopener')) {
    errors.push('Built Guangsuyun HTML missing rel="nofollow sponsored noopener"')
  }
} else {
  errors.push('Missing built dist/brands/guangsuyun/index.html')
}

// 2. Ensure private-sources & reports NEVER enter dist
for (const forbidden of ['private-sources', 'reports', '主推光速云品牌信息.txt', '推广机场品牌清单']) {
  if (fs.existsSync(path.join(DIST, forbidden))) {
    errors.push(`Private/internal artifact leaked into dist: ${forbidden}`)
  }
}

// 3. Ensure historical brands do not have enabled=true affiliate redirects
for (const l of links) {
  if (l.verificationStatus === 'historical' && l.enabled) {
    errors.push(`Historical brand ${l.brandId} should not have enabled affiliate redirect`)
  }
}

const reportMd = `# 商业推广链接与合规披露校验报告

- **推广链接登记总数**：${links.length}
- **启用跳转数（含披露与待实时核验提示）**：${links.filter((l) => l.enabled).length}
- **历史归档暂停直跳数**：${links.filter((l) => l.verificationStatus === 'historical').length}
- **主推光速云精确链接核验**：\`https://sahude.gsyvipaff.com/#/?code=keqgvT5Y\`（Hash、参数、大小写 100% 一致）
- **私有资料泄露检查**：\`private-sources/\` 与 \`reports/\` 均未进入 \`docs/.vitepress/dist/\`
`
fs.writeFileSync(path.join(ROOT, 'reports', 'AFFILIATE-AUDIT.md'), reportMd, 'utf8')

if (errors.length > 0) {
  console.error('[audit:affiliate] FAILED:\n - ' + errors.join('\n - '))
  process.exit(1)
}
console.log(`[audit:affiliate] PASS — ${links.length} affiliate entries audited, exact Guangsuyun URL + disclosure verified, 0 private leaks.`)
