#!/usr/bin/env node
/**
 * 基于统一数据底座生成其余 33 家品牌独立消费研究页面（跳过手写的旗舰光速云页）。
 * 严格避免机械换词模板：每家品牌根据真实套餐结构、付款周期组合、资料冲突、
 * 历史归档属性与实测截图数量生成差异化分析与可复算成本表格。
 */
import fs from 'node:fs'
import path from 'node:path'
import { PRIORITY_BRAND_STUDIES } from './priority-brand-studies.mjs'

const ROOT = process.cwd()
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/brands/brands.json'), 'utf8'))
const plans = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/plans/plans.json'), 'utf8'))
const evidence = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/evidence/evidence-assets.json'), 'utf8'))

const CYCLE_ZH = {
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  annual: '年付',
  biennial: '两年付',
  triennial: '三年付',
  one_time: '一次性付费',
  unknown: '周期未明',
}

function fmtYuan(cents) {
  if (cents === null || cents === undefined) return '资料缺失'
  const v = cents / 100
  return Number.isInteger(v) ? `¥${v}` : `¥${v.toFixed(2)}`
}

function buildQuoteDeepLink(p) {
  if (p.priceCents === null || p.priceCents === undefined) return '—'
  const qs = new URLSearchParams()
  qs.set('price', (p.priceCents / 100).toFixed(2))
  if (p.billingCycle && p.billingCycle !== 'unknown') qs.set('cycle', p.billingCycle)
  const reset = p.isOneTimeTotal ? 'one_time_total' : p.isAnnualTotalTraffic ? 'annual_total' : 'monthly_reset'
  qs.set('reset', reset)
  if (p.trafficGb !== null && p.trafficGb !== undefined) qs.set('traffic', String(p.trafficGb))
  qs.set('usage', String(p.trafficGb && p.trafficGb < 50 ? Math.max(10, Math.round(p.trafficGb * 0.7)) : 50))
  qs.set('renewal', 'unknown')
  qs.set('name', `${p.brandName} · ${p.planName}`)
  return `[代入核算](/tools/quote-checker/?${qs.toString()})`
}

// Brand-specific editorial consumer insights (distinct angle per brand profile!)
const BRAND_DEEP_ANGLES = {
  'xiaoming-cloud': {
    h1Suffix: '5元月付600GB真实成本与365天年总流量口径拆解',
    focusAnalysis:
      '小明 Cloud 是当前 93 条月付资料中唯一出现 10 元以下月付报价的品牌（5 元/月 600GB 与 7.9 元/月 1500GB）。但消费者极易陷入两个误区：第一，5 元 600GB 满额标称仅 0.0083 元/GB（约 0.83 分/GB），若您每月实际只用 50GB，实际有效成本立刻跃升至 0.1000 元/GB（10 分/GB），高出满额标称价 12 倍；第二，资料中另有 365 天 600GB 与 2000GB 年付档，按附录 A 核对属于“全年总流量”而非“每月重置 600GB”，下单前必须核对周期重置口径，且本品牌暂无实测原图，在售与速度稳定性仍待核实。',
  },
  weitu: {
    h1Suffix: '14.9元节假日限时、19.9元常规月付与限量年付边界核查',
    focusAnalysis:
      '唯兔云在 15 元以下月付核查中常被提及，但仔细拆解原表可见：14.9 元/月（100GB）与 79.90 元年付均属于节假日限时或限量活动档位，并不能当作随时可买、长期不变的常规价。真正具备日常参考价值的常规月付起点为 19.9 元档位。对低预算用户而言，若奔着 14.9 元限时价而来，务必提前评估活动结束后次月恢复 19.9 元或更高档位时的全年总支出。',
  },
  kuaili: {
    h1Suffix: '15元50GB常规低价月付与第三方订阅仅限一次性包限制',
    focusAnalysis:
      '快狸是 15 元以内剔除历史与限时记录后仅存的 2 个常规月付品牌之一（15 元/月 50GB，标称 0.3000 元/GB）。但消费决策不能只看标价：母档案附录 A 明确指出，快狸第三方通用客户端订阅（如 Clash / Shadowrocket）仅限一次性流量包使用，普通月付可能受客户端形态限制；此外原资料中曾出现重复前缀的错误 URL，本站已按附录 A 采用修正链接并留存原文追溯。',
  },
  breezenet: {
    h1Suffix: '137元年付详细价表核对与2026-07-19 VLESS实测切片分析',
    focusAnalysis:
      '微风网络的核心消费核查点在于“新旧摘要口径冲突”：按母档案附录 A 治理规则，应优先采信详细价格表中的 137 元/年（100GB/月，折合 11.42 元/月）与 27 元/月（200GB/月），而将旧摘要低价仅作历史留痕。同时，微风网络归档有 2026-07-19 珠海联通 9Gbps 50 节点 VLESS 测速原图，香港节点该次测试平均速度处于 468–546 MB 区间，但台湾 02（0.00B）与日本 05（8.00KB）同时存在低速异常，完整呈现单次实测的真实分化。',
  },
  twilight: {
    h1Suffix: '20元月付、109元年付与不限时流量包九档体系账单对比',
    focusAnalysis:
      '暮光加速在商业推荐位列第 02，产品线覆盖 20 元/月（120GB）起步的常规月付、109 元/年（70GB/月，折合 9.08 元/月）的年付轻量版以及 219 元 150GB / 529 元 400GB 不限时流量包。与光速云相比，其月付入门现金门槛低 5 元（20 元 vs 25 元），但年付实付门槛高 10 元（109 元 vs 99 元），且一次性流量包标称每 GB 单价（219÷150=1.46 元/GB）明显高于常规周期档位，仅适合极低频备用场景。',
  },
  flycat: {
    h1Suffix: '84元学生年付门槛、专属客户端便利性与第三方订阅权衡',
    focusAnalysis:
      '飞猫云主打新手友好与专属客户端体验，84 元/年学生版（折合 7.00 元/月）是年付低预算用户高频关注的档位。消费决策核心在于看清“一次性实付 84 元 + 专属客户端适配范围”：如果您的设备涵盖 Linux、软路由或习惯使用 Clash Verge Rev 统一管理多条订阅，下单前必须核实目标套餐是否开放标准第三方订阅，以免低价购入后无法融入现有工作流。',
  },
  roxi: {
    h1Suffix: '免费套餐边界、VIP/SVIP设备权益与邀请码待核实记录',
    focusAnalysis:
      'Roxi 档案中同时涉及免费档与 VIP/SVIP 付费档位，且原档案在注册地址与缺失项列表中存在前后记录不一致（本站已按附录 A 如实保留）。消费者面对含免费档的品牌时，需要重点区分“免费档日限额/节点限制”与“付费年付原价/折扣规则”，切忌在缺乏官方明细时自行反推年付折扣，邀请码 leon 的实际折扣与适用条款亦须于结算页复核。',
  },
  worryfree: {
    h1Suffix: '79元MINI年付、专属客户端冲突与2026-07-18双原图实测',
    focusAnalysis:
      '无忧链接包含 79 元 MINI 与 19 元月付等低预算关注档位，但母档案附录 A 指出其“第三方订阅旧汇总与专属客户端正文存在冲突”，因此本站不自动确认通用订阅兼容。优势在于其拥有 2026-07-18 珠海联通 9Gbps 测速原图与御三家流媒体检测原图（2 份），清晰展示了多数节点解锁同时香港 HKG-01 YouTube 出现“送中(CN)”的真实细节。',
  },
  yuzoucloud: {
    h1Suffix: '历史归档档案核查：96元年付记录与2026-08-11 VLESS测速切片',
    focusAnalysis:
      '宇宙云在授权母档案中明确标记为历史档案，本站已将其排除出现行在售月付/年付排行榜并暂停历史入口直跳。需要注意的是，历史档案停更既不构成“已跑路”的定性结论，也绝不能作为当前正常可购的依据；其 2026-08-11 VLESS 节点测速原图仅作为历史时间点证据留存。',
  },
  lingdongcloud: {
    h1Suffix: '历史归档档案与原表缺失流量列数据清洗说明',
    focusAnalysis:
      '灵动云为 2026 年 8 月历史资料归档，不参与现行比价。在数据清洗过程中，本站发现原表个别行存在流量列缺失且列数不齐（“每月”重置字样偏移至流量列），已按附录 A 规范将该缺失字段置为“资料缺失（null）”而非填 0 或误作流量，确保数据底座绝对严谨。',
  },
  wavenet: {
    h1Suffix: '历史商业2000G档案与多周期缺失流量字段追溯',
    focusAnalysis:
      '浪网为历史归档品牌，留存了商业 2000G 与多周期历史报价记录。与灵动云类似，其原表存在部分行流量数据缺失，程序导入时严格保持缺失值置空并拒绝估算单价，同时不纳入现行低价推荐榜。',
  },
  edgenova: {
    h1Suffix: '历史限时15元72G月付为什么必须从现行低价榜排除？',
    focusAnalysis:
      '边缘节点因包含“限时月付 15 元 72G”记录，常常在粗糙的关键词抓取中被算进“15 元以下机场”。但在本站 93 条月付核查中，边缘节点属于明确标注的历史档案，必须从现行常规低价口径中剔除（剔除边缘节点与唯兔云节假日限时后，≤15 元月付仅余 3 条记录/2 个品牌），这是还原低价真相的典型样本。',
  },
}

function buildBrandMarkdown(brand) {
  const bPlans = plans.filter((p) => p.brandId === brand.id)
  const bEvidence = evidence.filter((e) => e.brandId === brand.id)
  const monthly = bPlans.filter((p) => p.billingCycle === 'monthly' && p.priceCents !== null).sort((a, c) => a.priceCents - c.priceCents)
  const annual = bPlans.filter((p) => p.billingCycle === 'annual' && p.priceCents !== null).sort((a, c) => a.priceCents - c.priceCents)
  const onetime = bPlans.filter((p) => p.billingCycle === 'one_time' && p.priceCents !== null).sort((a, c) => a.priceCents - c.priceCents)

  const custom = PRIORITY_BRAND_STUDIES[brand.slug] || BRAND_DEEP_ANGLES[brand.slug]
  const priorityStudy = PRIORITY_BRAND_STUDIES[brand.slug] || null
  const h1Title = custom
    ? `${brand.name}价格与消费调查：${custom.h1Suffix}`
    : `${brand.name}价格核查与消费档案：${brand.researchAngle}`

  const minMonthlyStr = monthly[0]
    ? `最低真正月付记录为 ${fmtYuan(monthly[0].priceCents)}/月（${monthly[0].planName}，${monthly[0].rawTrafficText}）`
    : '原始价格表中未单独列出月付档位'
  const minAnnualStr = annual[0]
    ? `最低年付记录为一次性实付 ${fmtYuan(annual[0].priceCents)}/年（折合 ${fmtYuan(annual[0].monthlyEquivalentCents)}/月，${annual[0].rawTrafficText}）`
    : '原始价格表中未单独列出年付档位'
  const minOneTimeStr = onetime[0]
    ? `另收录一次性总量套餐 ${fmtYuan(onetime[0].priceCents)}（${onetime[0].rawTrafficText}，非每月重置）`
    : '原始价格表未收录一次性总量套餐'

  // Build effective cost simulation for the brand's lowest active periodic plan (unique per brand!)
  const samplePlan = monthly[0] || annual[0] || bPlans[0] || null
  let costAnalysisBlock = ''
  if (samplePlan && samplePlan.priceCents !== null && samplePlan.trafficGb && samplePlan.trafficGb > 0) {
    const monthlyFeeYuan = (samplePlan.monthlyEquivalentCents ?? samplePlan.priceCents) / 100
    const capGb = samplePlan.isAnnualTotalTraffic ? Number((samplePlan.trafficGb / 12).toFixed(1)) : samplePlan.trafficGb
    const testUsages = [20, 50, 100].filter((u) => u <= capGb)
    if (!testUsages.includes(Math.round(capGb))) testUsages.push(Math.round(capGb))
    const rows = testUsages
      .map((u) => {
        const eff = (monthlyFeeYuan / u).toFixed(4)
        const util = Math.min(100, (u / capGb) * 100).toFixed(1)
        return `| ${u} GB / 月 | ${util}% | ${eff} 元/GB | ¥${monthlyFeeYuan.toFixed(2)} |`
      })
      .join('\n')
    costAnalysisBlock = `## 三、真实使用成本复算（以「${samplePlan.planName}」为例）

仅看标称流量单价容易低估真实开支。以本品牌代表档位 **${samplePlan.planName}**（实付 ${fmtYuan(samplePlan.priceCents)} / ${CYCLE_ZH[samplePlan.billingCycle] || samplePlan.rawCycleText}，额度 ${samplePlan.rawTrafficText}）为例，在 1× 倍率假设下，不同月度实际用量对应的每 GB 有效成本如下（本站复算）：

| 预计每月实际用量 | 月额度利用率 | 有效每 GB 成本 | 对应月均分摊支出 |
|---:|---:|---:|---:|
${rows}

> 若实际常用节点存在 1.5× 或 2× 流量倍率，真实计费消耗将同步放大，建议通过 [报价核算器](/tools/quote-checker/) 代入您的实际倍率复算。`
  } else {
    costAnalysisBlock = `## 三、成本口径与数据缺口说明

由于本品牌原始价格表中存在部分流量缺失或仅含近似年付折算描述，本站严格遵循「未知字段置空、不以 0 或猜估值补齐」的原则，不生成未经原始数值支撑的单价推算表。下单前请务必在官方结算页核实准确总价、周期与每月重置流量后，再使用 [报价核算器](/tools/quote-checker/) 本地核算。`
  }

  // Static Markdown pricing table (100% readable with JS disabled + one-click QuoteCalculator deep link!)
  const planRowsMd = bPlans.length
    ? bPlans
        .map((p) => {
          const cyc = CYCLE_ZH[p.billingCycle] || p.rawCycleText
          const eq = p.billingCycle === 'one_time' ? '一次性总量' : `${fmtYuan(p.monthlyEquivalentCents)}/月`
          const perGb = p.nominalYuanPerGb !== null ? `${p.nominalYuanPerGb.toFixed(4)} 元/GB` : '资料缺失'
          const flag = p.isHistorical ? '历史归档' : p.isLimitedTime ? '限时活动' : '待核实在售'
          const calcLink = buildQuoteDeepLink(p)
          return `| ${p.planName} | ${cyc} | **${fmtYuan(p.priceCents)}** | ${eq} | ${p.rawTrafficText}（${p.resetRuleRaw}） | ${perGb} | ${flag} | ${calcLink} |`
        })
        .join('\n')
    : '| 暂无原始表格行 | 未知 | 资料缺失 | 未知 | 资料缺失 | 资料缺失 | 待补充 | — |'

  const conflictsBlock = brand.conflicts.length
    ? brand.conflicts.map((c) => `- ${c}`).join('\n')
    : '- 当前资料快照未登记跨文件硬冲突，但实时在售状态、续费单价与退款条款均尚未执行现场下单核验。'

  const combinedFaqs = [...brand.qaItems.slice(0, 6), ...(priorityStudy?.extraFaqs || [])]
  const faqBlock = combinedFaqs
    .map((qa) => `### ${qa.question}\n\n${qa.answer}`)
    .join('\n\n')

  const focusPara = priorityStudy
    ? priorityStudy.deepEssay
    : custom
      ? custom.focusAnalysis
      : `${brand.name}在授权品牌档案中的核心观察方向为「${brand.researchAngle}」。${brand.isHistoricalArchive ? '该品牌已归入历史资料区，保留其全部原始报价仅供价格史追溯，不作为现行在售推荐。' : `对比同类低预算方案时，建议重点拆解其「今日首付现金流」与「${brand.clientSummary}」所对应的隐性切换成本，并结合官方结算页核实续费是否与首期保持一致。`}`

  const csScriptsBlock = priorityStudy?.csScripts?.length
    ? `\n### 购前可直接复制给 ${brand.name} 客服的核查话术\n\n${priorityStudy.csScripts.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}\n`
    : ''

  const descClean = `${brand.name}价格调查与消费档案：${minMonthlyStr}；${minAnnualStr}。核对付款周期、客户端条件、实测证据与待核实限制，不虚构在售与评分。`
    .replace(/"/g, '')
    .slice(0, 155)

  return `---
title: ${h1Title}
seoTitle: ${brand.name}价格核查与评测档案：套餐首付、月均折算、限制与证据
description: "${descClean}"
breadcrumbTitle: ${brand.name}
schemaType: Article
evidenceType: ${brand.isHistoricalArchive ? 'historical' : bEvidence.length > 0 ? 'measured' : 'user_supplied'}
reviewStatus: pending_human_review
datePublished: 2026-12-19
dateModified: 2026-12-19
sourceNote: 源自《推广机场品牌清单 V2.2》（第 ${brand.sourceLineRange} 行，资料日期 ${brand.sourceDate}）${bEvidence.length ? `及 ${bEvidence.length} 份原始测试截图` : ''}。
---

# ${h1Title}

<div class="answer-box">
  <div class="answer-box-eyebrow">Answer-First 价格与状态速览（${brand.isHistoricalArchive ? '历史归档品牌' : brand.tierLabel}）</div>
  <p><strong>${brand.name}</strong>共收录 <strong>${bPlans.length} 条</strong>原始报价记录：${minMonthlyStr}；${minAnnualStr}；${minOneTimeStr}。${brand.isHistoricalArchive ? '<strong>本品牌属于历史归档资料，不纳入现行低价排行，亦无法由历史停更直接推断当前运营状态。</strong>' : '全部价格均源于 2026-12-09 授权资料快照，当前实时在售状态与续费条款仍需在结算页核验。'}</p>
</div>

${brand.commercialRank ? '<CommercialDisclosure />' : ''}

## 一、品牌独立消费分析与核心特征

${focusPara}

${brand.summary}

### 核心事实与边界核查表 {#network}

| 核查项目 | 授权资料记载 | 事实状态说明 |
|---|---|---|
| 商业分类与顺序 | ${brand.isHistoricalArchive ? '历史归档（非推荐）' : brand.commercialRank ? `商业推荐第 ${String(brand.commercialRank).padStart(2, '0')} 位` : '其他收录品牌（非商业推荐位）'} | 商业排序与客观价格排序严格分离 |
| 资料记载运营时间 | ${brand.foundedYearNote || '资料未注明成立年份'} | 品牌资料自述 |
| 线路与协议记载 | ${brand.networkSummary} | 品牌资料自述（不等同于本站物理拓扑实测） |
| 客户端与订阅条件 | ${brand.clientSummary} | 具体套餐兼容需购前核实 |
| 优惠码与支付方式 | 优惠码：${brand.couponCodes.length ? brand.couponCodes.map((c) => `\`${c}\``).join('、') : '资料未记载'}；支付：${brand.paymentMethods.length ? brand.paymentMethods.join(' / ') : '资料未列明'} | 折扣幅度与有效性均需结算页确认 |
| 退款政策资料 | ${brand.refundPolicyNote} | 无明确白纸黑字条款时按未知处理 |
| 历史文字性能记录 | ${brand.historicalPerformanceNote || '无历史文字测速摘要'} | 历史文字记录非本站独立实测 |
| AI 与流媒体资料 | ${brand.aiStreamingNote || '资料未提供完整 AI/流媒体列表'} | 视节点与平台风控动态变化 |

## 二、原始套餐价格与付款周期全表 {#pricing}

下表逐条还原母档案中收录的 ${brand.name} 全部原始价格记录（支持无 JavaScript 静态阅读，保留实际首付金额与折合月价双口径）：

| 套餐名称 | 付款周期 | 今日首次实付 | 折合月均 | 流量与重置规则 | 满额标称单价 | 核验口径 | 一键算账 |
|---|---|---:|---:|---|---:|---|---|
${planRowsMd}

${costAnalysisBlock}

## 四、实测截图与证据留痕 {#evidence}

${bEvidence.length > 0 ? `本品牌在授权实测资料包中共归档 **${bEvidence.length} 份原始测试截图**。以下完整保留原图与测试条件（包含低速、0B 或异常项，未做美化裁剪）：` : '本品牌在当前授权资料包中尚未收录原始测速或解锁截图，本站严禁生成模拟测速图替代真实证据。'}

<EvidencePanel brand-id="${brand.id}" />

## 五、资料冲突、核心限制与购前核查 {#conditions}

- **重点限制提示**：${brand.limitsNote}
${conflictsBlock}
${csScriptsBlock}

### 商业入口与同口径横向比较 {#registration}

${brand.comparableBrands.length ? `若需在下单前做多方案对比，建议与 **${brand.comparableBrands.join('、')}** 或主推品牌 [光速云](/brands/guangsuyun/) 放入 [2–4 家品牌横向对比工作台](/compare/) 同口径核查首付、周期与证据完整度。` : '建议下单前通过 [2–4 家品牌横向对比工作台](/compare/) 与同预算方案并排核对。'}

<AffiliateLink brand-id="${brand.id}" label="查看 ${brand.name} 注册入口与实时套餐" placement="brand_profile_bottom" />

## 六、${brand.name} 常见问题（核查问答）

${faqBlock}
`
}

let count = 0
for (const b of brands) {
  if (b.slug === 'guangsuyun') continue // Hand-authored flagship research page
  const dir = path.join(ROOT, 'docs', 'brands', b.slug)
  fs.mkdirSync(dir, { recursive: true })
  const md = buildBrandMarkdown(b)
  fs.writeFileSync(path.join(dir, 'index.md'), md, 'utf8')
  count++
}

console.log(`[generate-brand-pages] Generated ${count} distinct brand pages (+ 1 hand-authored flagship guangsuyun = ${count + 1} total).`)
