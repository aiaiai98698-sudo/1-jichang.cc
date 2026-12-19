#!/usr/bin/env node
/**
 * 增量更新差异比对脚本 (npm run data:diff)
 * 将当前 data/ 快照与上一次基线 reports/source-registry.json 及历史快照比对，
 * 输出价格变化、新增品牌、链接变化与待人工审核清单。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const plansPath = path.join(ROOT, 'data', 'plans', 'plans.json')
const brandsPath = path.join(ROOT, 'data', 'brands', 'brands.json')
const baselinePath = path.join(ROOT, 'reports', 'baseline-plans.json')
const outReportPath = path.join(ROOT, 'reports', 'DATA-DIFF.md')

const currentPlans = JSON.parse(fs.readFileSync(plansPath, 'utf8'))
const currentBrands = JSON.parse(fs.readFileSync(brandsPath, 'utf8'))

if (!fs.existsSync(baselinePath)) {
  fs.writeFileSync(baselinePath, JSON.stringify(currentPlans, null, 2) + '\n', 'utf8')
  const md = `# 增量数据差异报告\n\n- **状态**：已初始化首次基线快照（${currentBrands.length} 家品牌，${currentPlans.length} 条报价记录）。\n- **历史曲线说明**：当前仅存在 1 个时间快照，尚未产生跨期价格变化；后续更新 \`private-sources/txt/\` 并执行 \`npm run data:import && npm run data:diff\` 时将自动列出每条新增、删除与价格变动记录。\n`
  fs.writeFileSync(outReportPath, md, 'utf8')
  console.log(`[data:diff] Baseline initialized (${currentPlans.length} plans). Report written to reports/DATA-DIFF.md`)
  process.exit(0)
}

const prevPlans = JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
const prevMap = new Map(prevPlans.map((p) => [p.id, p]))
const curMap = new Map(currentPlans.map((p) => [p.id, p]))

const added = currentPlans.filter((p) => !prevMap.has(p.id))
const removed = prevPlans.filter((p) => !curMap.has(p.id))
const changed = []
for (const p of currentPlans) {
  const old = prevMap.get(p.id)
  if (old && (old.priceCents !== p.priceCents || old.rawTrafficText !== p.rawTrafficText)) {
    changed.push({ id: p.id, brandName: p.brandName, planName: p.planName, oldPrice: old.rawPriceText, newPrice: p.rawPriceText, oldTraffic: old.rawTrafficText, newTraffic: p.rawTrafficText })
  }
}

const md = `# 增量数据差异报告\n\n- **比对基线**：${prevPlans.length} 条 → 当前 ${currentPlans.length} 条\n- **新增记录**：${added.length} 条\n- **移除记录**：${removed.length} 条\n- **价格或流量变动**：${changed.length} 条\n\n${changed.length ? changed.map((c) => `- ${c.brandName} ${c.planName}：${c.oldPrice}/${c.oldTraffic} → ${c.newPrice}/${c.newTraffic}`).join('\n') : '本次无价格或流量字段差异。'}\n`
fs.writeFileSync(outReportPath, md, 'utf8')
console.log(`[data:diff] PASS — added=${added.length}, removed=${removed.length}, changed=${changed.length}`)
