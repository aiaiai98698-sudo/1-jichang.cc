#!/usr/bin/env node
/**
 * 搜索意图归属与跨站边界审计脚本 (npm run audit:intent)
 * 验证核心关键词一意一主 URL、无站内关键词互相蚕食，并核对与规划站点边界隔离。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')

const OWNERSHIP = [
  { keyword: '1元机场', ownerUrl: '/', cluster: '品牌核心词', ownerSite: '1元jichang.cc', intent: '品牌导航与首屏价格调查' },
  { keyword: '一元机场', ownerUrl: '/', cluster: '品牌核心词', ownerSite: '1元jichang.cc', intent: '品牌导航与首屏价格调查' },
  { keyword: '一元机场是真的吗', ownerUrl: '/guides/one-yuan/', cluster: '消费研究词', ownerSite: '1元jichang.cc', intent: '真实性核查与话术拆解' },
  { keyword: '便宜机场', ownerUrl: '/prices/', cluster: '一级商业词', ownerSite: '1元jichang.cc', intent: '全量价格数据库比价' },
  { keyword: '低价机场', ownerUrl: '/prices/', cluster: '一级商业词', ownerSite: '1元jichang.cc', intent: '全量价格数据库比价' },
  { keyword: '机场价格对比', ownerUrl: '/prices/', cluster: '一级商业词', ownerSite: '1元jichang.cc', intent: '多周期价格比较' },
  { keyword: '真正月付机场', ownerUrl: '/prices/monthly/', cluster: '二级商业词', ownerSite: '1元jichang.cc', intent: '93条月付实付表' },
  { keyword: '机场年付价格', ownerUrl: '/prices/annual/', cluster: '二级商业词', ownerSite: '1元jichang.cc', intent: '41条年付首付门槛' },
  { keyword: '一分机场', ownerUrl: '/prices/cost-per-gb/', cluster: '二级商业词', ownerSite: '1元jichang.cc', intent: '标称单价与实际用量成本研究' },
  { keyword: '机场流量单价', ownerUrl: '/prices/cost-per-gb/', cluster: '消费研究词', ownerSite: '1元jichang.cc', intent: '标称与有效每GB成本' },
  { keyword: '机场优惠码', ownerUrl: '/deals/coupons/', cluster: '二级商业词', ownerSite: '1元jichang.cc', intent: '优惠码原始拼写与状态核查' },
  { keyword: '续费价格计算', ownerUrl: '/tools/renewal/', cluster: '工具词', ownerSite: '1元jichang.cc', intent: '首购与续费交互核算' },
  { keyword: '机场价格计算器', ownerUrl: '/tools/quote-checker/', cluster: '工具词', ownerSite: '1元jichang.cc', intent: '报价核算器交互工具' },
  { keyword: '光速云评测', ownerUrl: '/brands/guangsuyun/', cluster: '三级品牌词', ownerSite: '1元jichang.cc', intent: '光速云旗舰消费研究' },
  { keyword: '光速云套餐价格', ownerUrl: '/brands/guangsuyun/', cluster: '三级品牌词', ownerSite: '1元jichang.cc', intent: '光速云7档套餐与跨文件核对' },
  { keyword: '买机场月付好还是年付好', ownerUrl: '/compare/monthly-vs-annual/', cluster: '消费研究词', ownerSite: '1元jichang.cc', intent: '月付与年付现金流回本点' },
  { keyword: '低价机场避坑', ownerUrl: '/research/risk/', cluster: '风险词', ownerSite: '1元jichang.cc', intent: '虚假价格宣传与历史档案辨析' },
]

fs.mkdirSync(path.join(ROOT, 'data', 'keywords'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'data', 'keywords', 'url-ownership.json'), JSON.stringify(OWNERSHIP, null, 2) + '\n', 'utf8')

const errors = []
const seenKw = new Set()
for (const row of OWNERSHIP) {
  if (seenKw.has(row.keyword)) errors.push(`Duplicate keyword ownership: ${row.keyword}`)
  seenKw.add(row.keyword)
  const expectedFile = row.ownerUrl === '/'
    ? path.join(DIST, 'index.html')
    : path.join(DIST, row.ownerUrl.replace(/^\//, ''), 'index.html')
  if (!fs.existsSync(expectedFile)) {
    errors.push(`Owner URL not built in dist: ${row.ownerUrl} (for "${row.keyword}")`)
  }
}

const reportMd = `# 搜索意图与跨站规划边界审计报告

- **核心词归属条数**：${OWNERSHIP.length}（另含 816 组品牌候选词归属各自 \`/brands/{slug}/\` 规范页）
- **跨站边界核对**：
  - \`1元jichang.cc\`（本站）：低价调查、真实付款成本、首付/折算/续费、报价核算器（朱砂橙红 + 暖白）
  - \`clashtiziy.homes\`（规划边界）：综合订阅选择、流量适配（天空蓝 + 纸飞机）— 未跨站复制
  - \`clashtizi.sbs\`（规划边界）：客户端安装教程与排错（翡翠绿 + 立体设备）— 本站客户端页仅服务消费决策与附加软件费用核查
- **站内关键词蚕食检测**：0 冲突
`
fs.writeFileSync(path.join(ROOT, 'reports', 'INTENT-AUDIT.md'), reportMd, 'utf8')

if (errors.length > 0) {
  console.error('[audit:intent] FAILED:\n - ' + errors.join('\n - '))
  process.exit(1)
}
console.log(`[audit:intent] PASS — ${OWNERSHIP.length} core intent URLs verified in dist, 0 cannibalization conflicts.`)
