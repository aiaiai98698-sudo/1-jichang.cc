#!/usr/bin/env node
/**
 * 1元机场 (1元jichang.cc) — 授权资料结构化导入脚本
 * 读取 private-sources/ 下的 9 份授权 TXT 资料与实测清单，
 * 生成 data/ 统一数据底座与 reports/DATA-AUDIT.md 审计报告。
 * 严格禁止向仓库任何文件写入本机绝对路径。
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const ROOT = process.cwd()
const PRIVATE_TXT_DIR = path.join(ROOT, 'private-sources', 'txt')
const SPEEDTEST_META_DIR = path.join(ROOT, 'private-sources', 'speedtest-meta')
const DATA_DIR = path.join(ROOT, 'data')
const REPORTS_DIR = path.join(ROOT, 'reports')

const SUBDIRS = [
  'brands',
  'plans',
  'price-snapshots',
  'promotions',
  'clients',
  'protocols',
  'regions',
  'performance',
  'availability',
  'risk-events',
  'evidence',
  'entities',
  'keywords',
  'editorial',
  'affiliate',
]
for (const d of SUBDIRS) {
  fs.mkdirSync(path.join(DATA_DIR, d), { recursive: true })
}
fs.mkdirSync(REPORTS_DIR, { recursive: true })

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath)
  return {
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    text: buf.toString('utf8'),
  }
}

function findSourceFile(keywords) {
  const files = fs.readdirSync(PRIVATE_TXT_DIR).filter((f) => f.endsWith('.txt'))
  for (const kw of keywords) {
    const found = files.find((f) => f.includes(kw))
    if (found) return found
  }
  return null
}

// 1. Verify IDNA bidirectional conversion using Node standard WHATWG URL / UTS#46
function verifyIdna() {
  const unicodeDomain = '1元jichang.cc'
  const expectedAscii = 'xn--1jichang-q55m.cc'
  const urlObj = new URL(`https://${unicodeDomain}`)
  const actualAscii = urlObj.hostname
  return {
    unicodeDomain,
    expectedAscii,
    actualAscii,
    canonicalOrigin: `https://${actualAscii}`,
    matched: actualAscii === expectedAscii,
    checkedAt: '2026-12-19',
  }
}

// 2. Parse Master Brand File (34 brands, 231 price rows, 816 keywords, 204 Q&As)
function parseMasterBrands(fileName, text) {
  const lines = text.split(/\r?\n/)

  // Parse index table first for canonical slug & tier & researchAngle
  const indexMap = new Map()
  for (let i = 38; i < 80; i++) {
    const l = (lines[i] || '').trim()
    if (!l.startsWith('|')) continue
    const cols = l.split('|').slice(1, -1).map((c) => c.trim())
    if (cols.length >= 6 && /^\d{2}$/.test(cols[0])) {
      const order = parseInt(cols[0], 10)
      const name = cols[1]
      const tier = cols[2]
      const slugMatch = cols[3].match(/\/brands\/([^/]+)\//)
      const slug = slugMatch ? slugMatch[1] : `brand-${order}`
      indexMap.set(order, { order, name, tier, slug, researchAngle: cols[5] })
    }
  }

  // Locate 34 brand sections
  const sectionStarts = []
  for (let i = 75; i < lines.length; i++) {
    const m = lines[i].trim().match(/^##\s+(\d{2})｜(.+)$/)
    if (m) {
      sectionStarts.push({ lineIdx: i, order: parseInt(m[1], 10), header: m[2] })
    }
    if (lines[i].startsWith('## 附录 A')) {
      sectionStarts.push({ lineIdx: i, order: -1, header: 'APPENDIX_A' })
      break
    }
  }

  const HISTORICAL_SLUGS = new Set(['yuzoucloud', 'lingdongcloud', 'wavenet', 'edgenova'])
  const brands = []
  const plans = []
  const allKeywords = []
  const affiliateLinks = []
  const promotions = []
  const conflicts = []
  let totalQas = 0

  for (let s = 0; s < sectionStarts.length - 1; s++) {
    const cur = sectionStarts[s]
    const next = sectionStarts[s + 1]
    if (cur.order === -1) break
    const slice = lines.slice(cur.lineIdx, next.lineIdx)
    const meta = indexMap.get(cur.order) || {
      order: cur.order,
      name: cur.header.split('·')[0].trim(),
      tier: cur.order === 1 ? '第一主推' : cur.order <= 15 ? '重点推荐' : '其他收录',
      slug: `brand-${cur.order}`,
      researchAngle: '',
    }

    const brandId = meta.slug
    const isHistoricalArchive = HISTORICAL_SLUGS.has(brandId)
    const commercialRank = cur.order <= 15 ? cur.order : null

    // Parse Section B (Answer-First summary)
    const bStart = slice.findIndex((l) => l.startsWith('### B.'))
    const cStart = slice.findIndex((l) => l.startsWith('### C.'))
    const dStart = slice.findIndex((l) => l.startsWith('### D.'))
    const fStart = slice.findIndex((l) => l.startsWith('### F.'))
    const gStart = slice.findIndex((l) => l.startsWith('### G.'))
    const hStart = slice.findIndex((l) => l.startsWith('### H.'))

    const summaryLines =
      bStart >= 0 && cStart > bStart
        ? slice
            .slice(bStart + 1, cStart)
            .map((l) => l.trim())
            .filter(Boolean)
        : []
    const summary = summaryLines.join('\n\n')

    // Parse Section C fact table
    const facts = {}
    if (cStart >= 0 && dStart > cStart) {
      for (const line of slice.slice(cStart, dStart)) {
        if (!line.trim().startsWith('|')) continue
        const cols = line.trim().split('|').slice(1, -1).map((c) => c.trim())
        if (cols.length >= 4 && cols[0].startsWith('`')) {
          const factKey = cols[0].replace(/`/g, '').replace(`${brandId}-`, '')
          facts[factKey] = { value: cols[2], status: cols[3] }
        }
      }
    }

    // Parse Section D keywords (24 per brand -> 816 total)
    let brandKwCount = 0
    if (dStart >= 0) {
      const dEnd = slice.findIndex((l, idx) => idx > dStart && l.startsWith('### '))
      const dLines = slice.slice(dStart, dEnd > dStart ? dEnd : slice.length)
      for (const line of dLines) {
        if (!line.trim().startsWith('|')) continue
        const cols = line.trim().split('|').slice(1, -1).map((c) => c.trim())
        if (cols.length >= 3 && cols[0] !== '搜索意图' && !cols[0].startsWith('---')) {
          const kws = cols[1]
            .split(/[、，,]/)
            .map((k) => k.trim())
            .filter(Boolean)
          for (const kw of kws) {
            brandKwCount++
            allKeywords.push({
              keyword: kw,
              normalizedKeyword: kw.toLowerCase().replace(/\s+/g, ''),
              primaryIntent: cols[0],
              topicCluster: '品牌词',
              entityIds: [brandId],
              ownerSite: '1元机场',
              ownerUrl: `/brands/${brandId}/`,
              targetAnchor: cols[2].replace(/`/g, ''),
              contentType: 'brand_profile',
              evidenceRequired: 'brand_master_archive',
              priority: commercialRank === 1 ? 'P0' : commercialRank ? 'P1' : 'P2',
              searchDemandSource: 'candidate_from_master_archive',
              searchDemandDate: '2026-12-09',
              reviewStatus: 'pending_human_review',
              lastUpdated: '2026-12-19',
            })
          }
        }
      }
    }

    // Parse Section F Q&A (6 per brand -> 204 total)
    const qaItems = []
    if (fStart >= 0) {
      const fEnd = gStart > fStart ? gStart : hStart > fStart ? hStart : slice.length
      const fLines = slice.slice(fStart + 1, fEnd)
      for (let i = 0; i < fLines.length; i++) {
        const qm = fLines[i].trim().match(/^\*\*Q\d+\.\s*(.+?)\*\*$/)
        if (qm) {
          const ansLines = []
          let j = i + 1
          while (j < fLines.length && !fLines[j].trim().startsWith('**Q')) {
            if (fLines[j].trim()) ansLines.push(fLines[j].trim())
            j++
          }
          qaItems.push({ question: qm[1].trim(), answer: ansLines.join(' ') })
          totalQas++
        }
      }
    }

    // Parse Section H (Raw Pricing Rows, Raw URLs, Coupons, Payment, Founded Year)
    const hLines = hStart >= 0 ? slice.slice(hStart) : []
    const hText = hLines.join('\n')

    // Extract URLs from Section C entry & Section H
    const entryText = facts.entry?.value || ''
    const urlRegex = /https?:\/\/[^\s`"'<>）)｜|，,。；;]+/g
    const foundUrls = []
    for (const src of [entryText, hText]) {
      const matches = src.match(urlRegex) || []
      for (const u of matches) {
        const cleaned = u.replace(/[).,;]+$/, '')
        if (!foundUrls.includes(cleaned)) foundUrls.push(cleaned)
      }
    }

    // Determine primary safe affiliate URL (respecting Appendix A conflicts!)
    let primaryAffiliateUrl = null
    let affiliateStatus = 'none'
    const brandConflicts = []

    if (brandId === 'guangsuyun') {
      primaryAffiliateUrl = 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y'
      affiliateStatus = 'enabled_pending_live_check'
    } else if (brandId === 'kuaili') {
      // Appendix A: corrected URL vs original duplicate HTTPS
      primaryAffiliateUrl = 'https://work.kuailicloud.cc/#/?code=AiqyM8oG'
      affiliateStatus = 'enabled_pending_live_check'
      brandConflicts.push('原始档案包含重复前缀链接 `https://https://...`（已按附录A采用修正版本并留存原文追溯）。')
    } else if (isHistoricalArchive) {
      primaryAffiliateUrl = foundUrls[0] || null
      affiliateStatus = primaryAffiliateUrl ? 'historical_disabled' : 'none'
    } else {
      // Pick first valid http/https URL not containing duplicate https://https://
      const validUrls = foundUrls.filter(
        (u) => !u.startsWith('https://https://') && !u.includes('t.me/') && !u.includes('developers.google.com'),
      )
      if (validUrls.length > 0) {
        primaryAffiliateUrl = validUrls[0]
        affiliateStatus = commercialRank ? 'enabled_pending_live_check' : 'enabled_pending_live_check'
      }
    }

    // Extract coupon codes
    const couponCodes = []
    const offerRaw = (facts.offer?.value || '') + '\n' + hText
    if (brandId === 'guangsuyun') {
      couponCodes.push('AMM')
    } else {
      const cm = offerRaw.matchAll(/(?:优惠码|邀请码|折扣码)[：:\s`]*([A-Za-z0-9_-]{2,24})/g)
      for (const m of cm) {
        const code = m[1].trim()
        if (!couponCodes.includes(code) && !/^(无|暂无|未知|待核实|需核对)$/.test(code)) {
          couponCodes.push(code)
        }
      }
    }

    // Extract founded year
    const yearMatch = (offerRaw + ' ' + summary).match(/(20\d{2})\s*年(?:开始|成立|运营|开业)/)
    const foundedYearNote = yearMatch ? `${yearMatch[1]}年（资料记载）` : null

    // Extract payment methods
    const paymentMethods = []
    for (const pm of ['支付宝', '微信', 'USDT', '银行卡', 'PayPal', 'Stripe', 'Apple Pay']) {
      if (hText.includes(pm) || summary.includes(pm)) paymentMethods.push(pm)
    }

    // Extract protocols
    const protocols = []
    const netAll = (facts.network?.value || '') + ' ' + hText
    for (const pr of ['VLESS', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'Hysteria2', 'AnyTLS', 'VMess', 'TUIC']) {
      if (new RegExp(pr.replace(' ', '\\s*'), 'i').test(netAll)) {
        const norm = pr === 'Hysteria2' ? 'Hysteria 2' : pr
        if (!protocols.includes(norm)) protocols.push(norm)
      }
    }

    // Extract comparable brands
    const compText = facts.compare?.value || ''
    const comparableBrands = compText
      .split(/[；;。]/)[0]
      .split(/[、，,]/)
      .map((x) => x.trim())
      .filter((x) => x && x.length <= 12)

    // Parse Section H raw price rows
    const brandPlanIds = []
    let planSeq = 0
    for (let idx = 0; idx < hLines.length; idx++) {
      const rawLine = hLines[idx].trim()
      if (!rawLine.startsWith('|')) continue
      if (/^\|\s*-+/.test(rawLine)) continue
      if (!/[¥￥$元]/.test(rawLine)) continue
      const cols = rawLine.split('|').slice(1, -1).map((c) => c.trim())
      if (cols.length < 3) continue
      const sourceLine = cur.lineIdx + hStart + idx + 1

      planSeq++
      const planId = `${brandId}-p${String(planSeq).padStart(2, '0')}`
      const planName = cols[0] || `${meta.name}套餐${planSeq}`
      const rawCycleText = cols[1] || ''
      const rawPriceText = cols[2] || ''
      let rawTrafficText = cols[3] || ''
      let resetRuleRaw = cols[4] || ''

      // Appendix A guard: 灵动云 & 浪网 sometimes have missing traffic column where "每月" shifted into col 3
      const notes = []
      if (/^(每月|每日|一次性|不限时|无)$/.test(rawTrafficText) && !resetRuleRaw) {
        resetRuleRaw = rawTrafficText
        rawTrafficText = ''
        notes.push('原表流量列缺失，已按附录A置空处理，未将重置周期误作流量值。')
      }

      const cycleInfo = normalizeCycle(rawCycleText)
      const priceInfo = parsePrice(rawPriceText)
      const trafficInfo = parseTraffic(rawTrafficText, resetRuleRaw, planName, brandId)

      const isLimitedTime = /限时|限量|节假日|特惠|特价/.test(planName + ' ' + rawCycleText + ' ' + resetRuleRaw)
      const isHistorical = isHistoricalArchive || /历史/.test(planName + ' ' + resetRuleRaw)
      const isDiscountExcluded = brandId === 'guangsuyun' && (/轻量版/.test(planName) || /147/.test(planName))

      // Exact integer-fen calculations
      let monthlyEquivalentCents = null
      if (priceInfo.cents !== null && cycleInfo.months !== null && cycleInfo.months > 0) {
        monthlyEquivalentCents = Math.round(priceInfo.cents / cycleInfo.months)
      }

      // Nominal yuan per GB (strictly matching cycle scope!)
      let nominalYuanPerGb = null
      if (priceInfo.cents !== null && trafficInfo.gb !== null && trafficInfo.gb > 0) {
        if (cycleInfo.key === 'one_time' || trafficInfo.isOneTimeTotal) {
          nominalYuanPerGb = Number((priceInfo.cents / 100 / trafficInfo.gb).toFixed(4))
        } else if (trafficInfo.isAnnualTotalTraffic) {
          // e.g. 小明 Cloud 365天 600GB / 2000GB total annual traffic
          nominalYuanPerGb = Number((priceInfo.cents / 100 / trafficInfo.gb).toFixed(4))
        } else if (cycleInfo.months !== null && trafficInfo.isResetMonthly) {
          const totalPeriodGb = trafficInfo.gb * cycleInfo.months
          nominalYuanPerGb = Number((priceInfo.cents / 100 / totalPeriodGb).toFixed(4))
        } else {
          nominalYuanPerGb = Number((priceInfo.cents / 100 / trafficInfo.gb).toFixed(4))
        }
      }

      if (isHistorical) notes.push('历史归档报价，不纳入现行在售月付统计。')
      if (isLimitedTime) notes.push('限时/限量活动记录，非长期常规报价。')
      if (brandId === 'xiaoming-cloud' && trafficInfo.isAnnualTotalTraffic) {
        notes.push('资料注明为365天全年总流量，并非每月重置额度。')
      }
      if (brandId === 'guangsuyun' && /147/.test(planName)) {
        notes.push('247GB为一次性总量，“永久”为品牌原始产品描述，不承诺服务永久存在，亦非每月247GB。')
      }
      if (brandId === 'guangsuyun' && /轻量版/.test(planName)) {
        notes.push('年付一次实付99元，折合8.25元/月，不是真正月付套餐；专档标注不打折。')
      }

      plans.push({
        id: planId,
        brandId,
        brandName: meta.name,
        brandSlug: brandId,
        planName,
        rawCycleText,
        billingCycle: cycleInfo.key,
        billingMonths: cycleInfo.months,
        currency: priceInfo.currency,
        rawPriceText,
        priceCents: priceInfo.cents,
        monthlyEquivalentCents,
        rawTrafficText: rawTrafficText || '资料缺失',
        trafficGb: trafficInfo.gb,
        resetRuleRaw: resetRuleRaw || '资料未注明',
        isResetMonthly: trafficInfo.isResetMonthly,
        isOneTimeTotal: cycleInfo.key === 'one_time' || trafficInfo.isOneTimeTotal,
        isAnnualTotalTraffic: trafficInfo.isAnnualTotalTraffic,
        nominalYuanPerGb,
        isHistorical,
        isLimitedTime,
        isDiscountExcluded,
        trafficMultiplierNote: brandId === 'guangsuyun' && /极速版/.test(planName) ? '全节点 1× 倍率（专档资料）' : null,
        evidenceType: isHistorical ? 'historical' : 'user_supplied',
        verificationStatus: isHistorical ? 'historical' : 'pending_verification',
        sourceFile: fileName,
        sourceLine,
        sourceDate: '2026-12-09',
        notes,
      })
      brandPlanIds.push(planId)
    }

    // Specific known conflicts from Appendix A & Guangsuyun cross-file check
    if (brandId === 'guangsuyun') {
      brandConflicts.push('专档列出4档套餐（轻量版99元/年、极速版25元/月、斯诺克147元一次性、定制版680元/月）；母档案另含流光版34元、量子版68元、无界版138元共7档。已全部保留并标注跨文件来源差异。')
      brandConflicts.push('优惠码 AMM 标注为新人优惠券，但具体折扣比例、有效期、适用套餐及续费是否适用均未提供明确数值，禁止虚构折扣。')
    }
    if (brandId === 'breezenet') {
      brandConflicts.push('详细价格表（137元/年100GB/月、27元/月200GB）与旧摘要存在口径差异，按附录A以详细价格表优先并保留旧记录追溯。')
    }
    if (brandId === 'invisible') {
      brandConflicts.push('详细月付24元144GB与旧100GB存在差异；两个优惠码候选已保留待核实。')
    }
    if (brandId === 'roxi') {
      brandConflicts.push('原档案开头已记载注册地址与2026运营记录，末尾缺失项仍标未获取；邀请码 leon 源自用户反馈，折扣与条款待核验。')
    }
    if (brandId === 'worryfree') {
      brandConflicts.push('第三方订阅旧汇总与专属客户端正文存在冲突，未自动确认兼容。')
    }
    if (brandId === 'firefly') {
      brandConflicts.push('原文括号“按月购买”与96元年付详细表存在冲突，按实际年付口径记录。')
    }
    if (['dalaoyun', 'shandianshu', 'yunjiexian', 'liulianyun', 'huanqiuti', 'shenxing', 'tiziyun'].includes(brandId)) {
      brandConflicts.push('部分低价年付仅给出近似月均折算说明时，严格以原表实际标价记录，不自行反推未列明付款总额。')
    }
    for (const c of brandConflicts) {
      conflicts.push({ brandId, brandName: meta.name, detail: c, status: 'open_pending_verification' })
    }

    // Add promotion record if coupon or discount mentioned
    if (couponCodes.length > 0 || (facts.offer?.value && !/无|未知/.test(facts.offer.value))) {
      promotions.push({
        id: `promo-${brandId}`,
        brandId,
        brandName: meta.name,
        brandSlug: brandId,
        codes: couponCodes,
        rawDescription: facts.offer?.value || '',
        discountType: brandId === 'guangsuyun' ? 'unknown_new_user_coupon' : 'vendor_reported_note',
        verifiedDiscountPercent: null,
        appliesToNewUsersOnly: /新人|首购|新客/.test(facts.offer?.value || '') ? true : null,
        renewalRule: '续费价格与折扣延续条件未知，需以结算页实付为准。',
        validUntil: null,
        status: isHistoricalArchive ? 'historical' : 'pending_verification',
        sourceFile: fileName,
        sourceLineRange: `${cur.lineIdx + 1}-${next.lineIdx}`,
        sourceDate: '2026-12-09',
      })
    }

    if (primaryAffiliateUrl) {
      affiliateLinks.push({
        brandId,
        brandName: meta.name,
        brandSlug: brandId,
        commercialRank,
        originalUrl: primaryAffiliateUrl,
        allRecordedUrls: foundUrls,
        linkType: commercialRank ? 'commercial_affiliate' : 'recorded_entry',
        sourceId: 'src-brand-master-v22',
        verificationStatus: isHistoricalArchive ? 'historical' : 'pending_verification',
        lastCheckedAt: null,
        enabled: !isHistoricalArchive && affiliateStatus === 'enabled_pending_live_check',
        disclosure: '含推广链接，通过链接注册可能为本站带来佣金。',
        placement: commercialRank === 1 ? 'flagship_primary' : commercialRank ? 'recommended_slot' : 'archive_entry',
      })
    }

    brands.push({
      id: brandId,
      slug: brandId,
      displayOrder: cur.order,
      commercialRank,
      tierLabel: meta.tier,
      name: meta.name,
      aliases: brandId === 'xiaoming-cloud' ? ['小明Cloud', '小明机场'] : brandId === 'guangsuyun' ? ['GSY', '光速云机场'] : [],
      isHistoricalArchive,
      foundedYearNote,
      researchAngle: meta.researchAngle,
      summary,
      limitsNote: facts.limits?.value || '当前在售价格、续费条款与可用性尚未现场核验。',
      networkSummary: facts.network?.value || '资料未提供完整线路说明。',
      protocols,
      regionsSummary: (facts.network?.value || '').includes('香港') ? facts.network.value : '以品牌档案实际记载为准',
      clientSummary: facts.client?.value || '资料未提供完整客户端兼容列表。',
      deviceLimitNote: /不限设备/.test(hText + summary) ? '资料记载部分套餐不限设备（不等同于允许账号共享）' : null,
      paymentMethods,
      couponCodes,
      couponNote: facts.offer?.value || null,
      refundPolicyNote: /退款/.test(hText) ? '原档案含退款相关提及，具体条件与时限购买前需在官方条款复核。' : '资料未提供明确退款条款（未知）。',
      historicalPerformanceNote: facts.performance?.value || null,
      aiStreamingNote: facts.availability?.value || null,
      comparableBrands,
      affiliateUrl: primaryAffiliateUrl,
      affiliateUrlsAll: foundUrls,
      affiliateStatus,
      planIds: brandPlanIds,
      evidenceImageIds: [],
      keywordsCount: brandKwCount,
      qaItems,
      conflicts: brandConflicts,
      sourceFile: fileName,
      sourceLineRange: `${cur.lineIdx + 1}-${next.lineIdx}`,
      sourceDate: '2026-12-09',
      verifiedAt: null,
      reviewStatus: 'pending_human_review',
    })
  }

  return { brands, plans, allKeywords, affiliateLinks, promotions, conflicts, totalQas }
}

function normalizeCycle(raw) {
  const s = (raw || '').trim()
  if (/月付/.test(s)) return { key: 'monthly', months: 1 }
  if (/季付/.test(s)) return { key: 'quarterly', months: 3 }
  if (/半年付/.test(s)) return { key: 'semiannual', months: 6 }
  if (/两年付|2年/.test(s)) return { key: 'biennial', months: 24 }
  if (/三年付|3年/.test(s)) return { key: 'triennial', months: 36 }
  if (/年付|1年/.test(s)) return { key: 'annual', months: 12 }
  if (/一次性|不限时|永久/.test(s)) return { key: 'one_time', months: null }
  return { key: 'unknown', months: null }
}

function parsePrice(raw) {
  const s = (raw || '').trim()
  const currency = /\$|USD/i.test(s) ? 'USD' : /[¥￥元]/.test(s) ? 'CNY' : 'UNKNOWN'
  const m = s.match(/(\d+(?:\.\d+)?)/)
  if (!m) return { currency, cents: null }
  return { currency, cents: Math.round(parseFloat(m[1]) * 100) }
}

function parseTraffic(raw, resetRule, planName, brandId) {
  const s = (raw || '').trim()
  const isResetMonthly = /每月/.test(resetRule)
  const isOneTimeTotal = /一次性|不限时|不过期|永久/.test(resetRule + ' ' + planName)
  const isAnnualTotalTraffic =
    (brandId === 'xiaoming-cloud' && /365|年/.test(planName + ' ' + resetRule) && !isResetMonthly) ||
    /全年总|365天/.test(resetRule + ' ' + planName)

  const tbMatch = s.match(/(\d+(?:\.\d+)?)\s*T(?:B)?/i)
  if (tbMatch) {
    return { gb: Math.round(parseFloat(tbMatch[1]) * 1024), isResetMonthly, isOneTimeTotal, isAnnualTotalTraffic }
  }
  const gbMatch = s.match(/(\d+(?:\.\d+)?)\s*G(?:B)?/i)
  if (gbMatch) {
    return { gb: parseFloat(gbMatch[1]), isResetMonthly, isOneTimeTotal, isAnnualTotalTraffic }
  }
  return { gb: null, isResetMonthly, isOneTimeTotal, isAnnualTotalTraffic }
}

// 3. Parse Clients Knowledge Base (28 clients)
function parseClients(fileName, text) {
  const lines = text.split(/\r?\n/)
  const starts = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].trim().match(/^04\.(\d{2})｜(.+)$/)
    if (m) starts.push({ idx: i, num: parseInt(m[1], 10), name: m[2].trim() })
  }
  const clients = []
  for (let s = 0; s < starts.length; s++) {
    const cur = starts[s]
    const endIdx = s + 1 < starts.length ? starts[s + 1].idx : lines.length
    const block = lines.slice(cur.idx, endIdx)
    const getField = (prefix) => {
      const line = block.find((l) => l.trim().startsWith(prefix))
      return line ? line.trim().slice(prefix.length).trim() : ''
    }
    const slug = getField('客户端ID：') || `client-${cur.num}`
    const platformsRaw = getField('平台范围：')
    const platforms = []
    for (const p of ['Windows', 'macOS', 'Android', 'iOS/iPadOS', 'Linux', 'OpenWrt']) {
      if (platformsRaw.includes(p) || (p === 'iOS/iPadOS' && platformsRaw.includes('iOS'))) platforms.push(p)
    }
    const qaItems = []
    for (let i = 0; i < block.length; i++) {
      const qm = block[i].trim().match(/^AEO问答[一二三四五六]：(.+)$/)
      if (qm) {
        const ansLine = block[i + 1]?.trim() || ''
        qaItems.push({ question: qm[1].trim(), answer: ansLine.replace(/^答：/, '').trim() })
      }
    }
    const urlMatch = getField('官方项目/产品入口：').match(/https?:\/\/[^\s；;，,）)]+/)
    const isPaidApp = /Shadowrocket|Stash|Quantumult X|Surge/i.test(cur.name)
    clients.push({
      id: slug,
      slug,
      name: cur.name,
      platforms: platforms.length ? platforms : ['待核实'],
      platformsRaw,
      officialUrl: urlMatch ? urlMatch[0] : null,
      coreSupport: getField('功能事实与更新：'),
      researchFocus: getField('独立研究方向：'),
      summary: getField('Answer-First介绍：'),
      priceModelNote: isPaidApp
        ? 'App Store 付费软件（具体地区商店售价与内购以官方商店实时页面为准，与机场套餐费用独立计费）'
        : '开源或免费分发客户端（具体版本与授权协议以官方项目页为准，软件本身不含机场节点流量）',
      sourceFile: fileName,
      sourceLineRange: `${cur.idx + 1}-${endIdx}`,
      sourceDate: '2026-12-09',
      qaItems,
    })
  }
  return clients
}

// 4. Parse AI Tools (45 tools)
function parseAiTools(fileName, text) {
  const lines = text.split(/\r?\n/)
  const starts = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].trim().match(/^=====\s*(AI-\d{3})｜(.+?)\s*=====$/)
    if (m) starts.push({ idx: i, id: m[1], name: m[2].trim() })
  }
  const items = []
  for (let s = 0; s < starts.length; s++) {
    const cur = starts[s]
    const endIdx = s + 1 < starts.length ? starts[s + 1].idx : lines.length
    const block = lines.slice(cur.idx, endIdx)
    const getField = (prefix) => {
      const line = block.find((l) => l.trim().startsWith(prefix))
      return line ? line.trim().slice(prefix.length).trim() : ''
    }
    const urlMatch = getField('入口：').match(/https?:\/\/[^\s；;，,]+/)
    items.push({
      id: getField('实体ID：') || cur.id.toLowerCase(),
      code: cur.id,
      name: cur.name,
      category: getField('分类：'),
      provider: getField('提供方：'),
      officialUrl: urlMatch ? urlMatch[0] : null,
      status: getField('状态：'),
      summary: getField('Description：') || getField('主要研究任务：'),
      costOrLimitNote: getField('实际限制：') || '具体免费额度、订阅档位与地区资格以官方计费页为准。',
      sourceFile: fileName,
      sourceLineRange: `${cur.idx + 1}-${endIdx}`,
    })
  }
  return items
}

// 5. Parse Free Resources (48 resources)
function parseFreeResources(fileName, text) {
  const lines = text.split(/\r?\n/)
  const starts = []
  let curCategory = '综合免费资源'
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim()
    if (l.startsWith('## ')) curCategory = l.replace(/^##\s+/, '').split('—')[0].trim()
    const m = l.match(/^###\s+(FR-\d{3})｜(.+)$/)
    if (m) starts.push({ idx: i, id: m[1], name: m[2].trim(), category: curCategory })
  }
  const items = []
  for (let s = 0; s < starts.length; s++) {
    const cur = starts[s]
    const endIdx = s + 1 < starts.length ? starts[s + 1].idx : lines.length
    const block = lines.slice(cur.idx, endIdx).join('\n')
    const urlMatch = block.match(/https?:\/\/[^\s`"<>）)｜|，,。；;]+/)
    const limitMatch = block.match(/(?:免费额度|使用限制|限制条件|主要限制)[：:\*\*]*\s*(.+)/)
    const summaryMatch = block.match(/(?:定位|简介|核心用途|一句话说明|定义)[：:\*\*]*\s*(.+)/)
    items.push({
      id: cur.id.toLowerCase(),
      code: cur.id,
      name: cur.name,
      category: cur.category,
      provider: null,
      officialUrl: urlMatch ? urlMatch[0] : null,
      status: 'user_supplied',
      summary: summaryMatch ? summaryMatch[1].replace(/\*\*/g, '').trim() : `${cur.name}（${cur.category}候选免费资源）`,
      costOrLimitNote: limitMatch
        ? limitMatch[1].replace(/\*\*/g, '').trim()
        : '免费不等于无限制、免水印、可商用或永久有效，需核对官方最新条款。',
      sourceFile: fileName,
      sourceLineRange: `${cur.idx + 1}-${endIdx}`,
    })
  }
  return items
}

// 6. Parse AI Short Drama Tools (40 tools)
function parseShortDramaTools(fileName, text) {
  const lines = text.split(/\r?\n/)
  const starts = []
  let curCat = 'AI短剧与漫剧制作'
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim()
    const m = l.match(/^(SD-\d{3})｜(.+)$/)
    if (m) starts.push({ idx: i, id: m[1], name: m[2].trim(), category: curCat })
  }
  const items = []
  for (let s = 0; s < starts.length; s++) {
    const cur = starts[s]
    const endIdx = s + 1 < starts.length ? starts[s + 1].idx : lines.length
    const block = lines.slice(cur.idx, endIdx)
    const getField = (prefix) => {
      const line = block.find((l) => l.trim().startsWith(prefix))
      return line ? line.trim().slice(prefix.length).trim() : ''
    }
    const urlMatch = block.join('\n').match(/https?:\/\/[^\s`"<>）)｜|，,。；;]+/)
    items.push({
      id: cur.id.toLowerCase(),
      code: cur.id,
      name: cur.name,
      category: getField('分类：') || getField('类别：') || 'AI短剧制作环节',
      provider: getField('提供方：') || null,
      officialUrl: urlMatch ? urlMatch[0] : null,
      status: getField('状态：') || 'user_supplied',
      summary: getField('核心作用：') || getField('定位：') || `${cur.name}（AI短剧/漫剧制作工具档案）`,
      costOrLimitNote: getField('限制与边界：') || getField('费用与限制：') || '需核对积分计费、重试消耗、商用版权与平台AI标识要求。',
      sourceFile: fileName,
      sourceLineRange: `${cur.idx + 1}-${endIdx}`,
    })
  }
  return items
}

// 7. Compute Price Investigation Statistics (Strict Reproducible Rules)
function computePriceStats(plans, brands) {
  const byCycle = {}
  for (const p of plans) {
    byCycle[p.rawCycleText] = (byCycle[p.rawCycleText] || 0) + 1
  }

  const monthlyAll = plans.filter((p) => p.billingCycle === 'monthly' && p.priceCents !== null)
  const monthlyRegularActive = monthlyAll.filter((p) => !p.isHistorical && !p.isLimitedTime)
  const annualAll = plans.filter((p) => p.billingCycle === 'annual' && p.priceCents !== null)
  const oneTimeAll = plans.filter((p) => p.billingCycle === 'one_time' && p.priceCents !== null)

  const countLe = (arr, yuan) => arr.filter((p) => p.priceCents <= yuan * 100).length
  const under15All = monthlyAll.filter((p) => p.priceCents <= 1500)
  const under15Clean = under15All.filter((p) => !p.isHistorical && !p.isLimitedTime)
  const under15CleanBrands = [...new Set(under15Clean.map((p) => p.brandId))]

  const monthlyPricesSorted = monthlyAll.map((p) => p.priceCents).sort((a, b) => a - b)
  const medianCents =
    monthlyPricesSorted.length % 2 === 1
      ? monthlyPricesSorted[Math.floor(monthlyPricesSorted.length / 2)]
      : Math.round(
          (monthlyPricesSorted[monthlyPricesSorted.length / 2 - 1] +
            monthlyPricesSorted[monthlyPricesSorted.length / 2]) /
            2,
        )

  // Histogram buckets for monthly prices
  const buckets = [
    { label: '≤1元', minCents: 0, maxCents: 100 },
    { label: '1.01-10元', minCents: 101, maxCents: 1000 },
    { label: '10.01-15元', minCents: 1001, maxCents: 1500 },
    { label: '15.01-20元', minCents: 1501, maxCents: 2000 },
    { label: '20.01-25元', minCents: 2001, maxCents: 2500 },
    { label: '25.01-40元', minCents: 2501, maxCents: 4000 },
    { label: '40.01-80元', minCents: 4001, maxCents: 8000 },
    { label: '80.01-150元', minCents: 8001, maxCents: 15000 },
    { label: '>150元', minCents: 15001, maxCents: Infinity },
  ].map((b) => {
    const items = monthlyAll.filter((p) => p.priceCents >= b.minCents && p.priceCents <= b.maxCents)
    return {
      label: b.label,
      count: items.length,
      nonHistoricalCount: items.filter((p) => !p.isHistorical).length,
    }
  })

  return {
    snapshotId: 'snapshot-2026-12-09-v22',
    snapshotDate: '2026-12-09',
    computedAt: '2026-12-19',
    totalBrands: brands.length,
    recommendedBrandsCount: brands.filter((b) => b.commercialRank !== null).length,
    otherBrandsCount: brands.filter((b) => b.commercialRank === null).length,
    historicalBrandsCount: brands.filter((b) => b.isHistoricalArchive).length,
    totalRawPriceRows: plans.length,
    verifiedInStockCount: plans.filter((p) => p.verificationStatus === 'verified').length,
    pendingVerificationCount: plans.filter((p) => p.verificationStatus === 'pending_verification').length,
    historicalPlanCount: plans.filter((p) => p.isHistorical).length,
    limitedTimePlanCount: plans.filter((p) => p.isLimitedTime).length,
    missingTrafficCount: plans.filter((p) => p.trafficGb === null).length,
    cycleDistributionRaw: byCycle,
    monthlyStats: {
      totalMonthlyRows: monthlyAll.length,
      regularNonHistoricalMonthlyRows: monthlyRegularActive.length,
      minMonthlyPriceCents: monthlyPricesSorted[0] ?? null,
      maxMonthlyPriceCents: monthlyPricesSorted[monthlyPricesSorted.length - 1] ?? null,
      medianMonthlyPriceCents: medianCents,
      le1Yuan: countLe(monthlyAll, 1),
      le5Yuan: countLe(monthlyAll, 5),
      le10Yuan: countLe(monthlyAll, 10),
      le15Yuan: countLe(monthlyAll, 15),
      le15CleanCount: under15Clean.length,
      le15CleanBrandCount: under15CleanBrands.length,
      le20Yuan: countLe(monthlyAll, 20),
      le25Yuan: countLe(monthlyAll, 25),
      histogram: buckets,
      lowestMonthlyPlan: monthlyAll.sort((a, b) => a.priceCents - b.priceCents)[0] || null,
    },
    annualStats: {
      totalAnnualRows: annualAll.length,
      minAnnualTotalCents: annualAll.length ? Math.min(...annualAll.map((p) => p.priceCents)) : null,
      minAnnualMonthlyEqCents: annualAll.length
        ? Math.min(...annualAll.map((p) => p.monthlyEquivalentCents ?? Infinity))
        : null,
    },
    oneTimeStats: {
      totalOneTimeRows: oneTimeAll.length,
      minOneTimeCents: oneTimeAll.length ? Math.min(...oneTimeAll.map((p) => p.priceCents)) : null,
    },
    heroDirectAnswer: `本次资料中的 ${monthlyAll.length} 条月付价格记录，尚未发现 1 元月付套餐（≤1 元记录为 ${countLe(monthlyAll, 1)} 条）。最低月付记录为 ${(monthlyPricesSorted[0] / 100).toFixed(0)} 元（小明 Cloud 600GB 档），实际在售状态仍需核实。`,
  }
}

// Execute full import
function main() {
  const idnaCheck = verifyIdna()
  if (!idnaCheck.matched) {
    throw new Error(`IDNA verification failed: expected ${idnaCheck.expectedAscii}, got ${idnaCheck.actualAscii}`)
  }

  const sourceRegistry = []
  const txtFiles = fs.readdirSync(PRIVATE_TXT_DIR).filter((f) => f.endsWith('.txt')).sort()
  const fileMap = {}

  for (const f of txtFiles) {
    const info = sha256File(path.join(PRIVATE_TXT_DIR, f))
    fileMap[f] = info
    sourceRegistry.push({
      id: `src-${sourceRegistry.length + 1}`,
      fileName: f,
      relativeArchivePath: `private-sources/txt/${f}`,
      bytes: info.bytes,
      lines: info.text.split(/\r?\n/).length,
      sha256: info.sha256,
      importedAt: '2026-12-19',
      publicExposure: 'internal_only_not_published',
    })
  }

  const masterFile = findSourceFile(['推广机场品牌清单'])
  const clientFile = findSourceFile(['客户端大全'])
  const aiFile = findSourceFile(['通用AI工具大全'])
  const freeFile = findSourceFile(['通用免费资源'])
  const dramaFile = findSourceFile(['AI短剧'])

  if (!masterFile) throw new Error('Master brand TXT missing in private-sources/txt/')

  const brandData = parseMasterBrands(masterFile, fileMap[masterFile].text)
  const clients = clientFile ? parseClients(clientFile, fileMap[clientFile].text) : []
  const aiTools = aiFile ? parseAiTools(aiFile, fileMap[aiFile].text) : []
  const freeResources = freeFile ? parseFreeResources(freeFile, fileMap[freeFile].text) : []
  const shortDramaTools = dramaFile ? parseShortDramaTools(dramaFile, fileMap[dramaFile].text) : []

  // Merge Guangsuyun dedicated file metadata check
  const gsyFile = findSourceFile(['主推光速云'])
  const gsySpecialNotes = {
    sourceFile: gsyFile,
    verifiedLink: 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y',
    couponCode: 'AMM',
    couponNote: '新人优惠券（具体折扣、有效期、适用套餐及续费规则均待核实）',
    specialFilePlans: [
      { name: '轻量版', priceYuan: 99, cycle: '年付', traffic: '69GB/月', monthlyEqYuan: 8.25, discountable: false },
      { name: '极速版', priceYuan: 25, cycle: '月付', traffic: '168GB/月', monthlyEqYuan: 25, discountable: true, longTermDiscounts: '半年9折 / 年付8折 / 两年75折 / 三年7折（待核实）' },
      { name: '致敬斯诺克147永久套餐', priceYuan: 147, cycle: '一次性付费', traffic: '247GB总量', monthlyEqYuan: null, discountable: false, note: '“永久”为品牌原始产品描述，不承诺服务永久存在，不是每月重置' },
      { name: '定制版', priceYuan: 680, cycle: '月付', traffic: '500GB/月', monthlyEqYuan: 680, discountable: true, note: '按需独立部署，线下确认线路与独享IP条件' },
    ],
    extraPlansInMasterArchiveOnly: [
      { name: '流光版', priceYuan: 34, cycle: '月付', traffic: '268GB/月', status: '母档案收录，专档未单列，在售待核实' },
      { name: '量子版', priceYuan: 68, cycle: '月付', traffic: '568GB/月', status: '母档案收录，专档未单列，在售待核实' },
      { name: '无界版', priceYuan: 138, cycle: '月付', traffic: '900GB/月', status: '母档案收录，专档未单列，在售待核实' },
    ],
  }

  const priceStats = computePriceStats(brandData.plans, brandData.brands)

  // Load existing evidence manifest if already generated by asset script, else empty placeholder
  const evidencePath = path.join(DATA_DIR, 'evidence', 'evidence-assets.json')
  let evidenceAssets = []
  if (fs.existsSync(evidencePath)) {
    evidenceAssets = JSON.parse(fs.readFileSync(evidencePath, 'utf8'))
    const byBrand = new Map()
    for (const ev of evidenceAssets) {
      if (!byBrand.has(ev.brandId)) byBrand.set(ev.brandId, [])
      byBrand.get(ev.brandId).push(ev.id)
    }
    for (const b of brandData.brands) {
      b.evidenceImageIds = byBrand.get(b.id) || []
    }
  }

  // Write structured JSON files into data/
  const writeJson = (relPath, obj) => {
    fs.writeFileSync(path.join(DATA_DIR, relPath), JSON.stringify(obj, null, 2) + '\n', 'utf8')
  }

  writeJson('brands/brands.json', brandData.brands)
  writeJson('brands/guangsuyun-special.json', gsySpecialNotes)
  writeJson('plans/plans.json', brandData.plans)
  writeJson('price-snapshots/snapshot-2026-12-09.json', priceStats)
  writeJson('promotions/promotions.json', brandData.promotions)
  writeJson('clients/clients.json', clients)
  writeJson('affiliate/links.json', brandData.affiliateLinks)
  writeJson('keywords/brand-keywords.json', brandData.allKeywords)
  writeJson('entities/ai-tools.json', aiTools)
  writeJson('entities/free-resources.json', freeResources)
  writeJson('entities/ai-short-drama.json', shortDramaTools)
  writeJson('entities/idna-check.json', idnaCheck)
  writeJson('protocols/protocols.json', [
    { id: 'vless', name: 'VLESS', category: '代理协议', costImpact: '本身不直接决定套餐售价，但决定老旧客户端是否需要升级或更换内核（如 Xray / sing-box / Mihomo）。' },
    { id: 'shadowsocks', name: 'Shadowsocks', category: '代理协议', costImpact: '客户端兼容面最广，多数免费开源软件可直接导入，几乎不产生额外软件购置成本。' },
    { id: 'trojan', name: 'Trojan', category: '代理协议', costImpact: '基于 TLS 封装，主流 Mihomo/Clash/Shadowrocket 均支持，需注意机场是否提供通用订阅链接。' },
    { id: 'hysteria2', name: 'Hysteria 2', category: '代理协议', costImpact: '基于 QUIC/UDP，高丢包网络下吞吐特性不同；老版本客户端可能不支持，需确认软件内核版本。' },
    { id: 'anytls', name: 'AnyTLS', category: '代理协议', costImpact: '较新协议类型，在光速云等部分实测节点出现，旧版客户端可能无法解析，换机前需核对支持度。' },
    { id: 'iepl', name: 'IEPL 专线', category: '传输线路', costImpact: '品牌资料常作为中高价套餐溢价依据，但线路名称无法仅凭宣传验证，也不自动等同于永不波动。' },
    { id: 'iplc', name: 'IPLC 专线', category: '传输线路', costImpact: '常见于 25 元以上月付或定制档位，购买前需核对是否为全节点 IPLC 及是否伴随 2×/3× 高倍率扣流。' },
    { id: 'bgp', name: 'BGP 中转/直连', category: '传输线路', costImpact: '低价套餐更常见中转或直连方案，成本门槛较低，但晚高峰波动与节点倍率差异需要重点对比。' },
  ])
  writeJson('regions/regions.json', [
    { id: 'hk', name: '香港', code: 'HK', costNote: '延迟通常最低，但部分低价机场对香港专线节点设置 1.5×–3× 流量倍率，会显著抬高实际每 GB 成本。' },
    { id: 'jp', name: '日本', code: 'JP', costNote: '常用于办公、流媒体与 AI 访问，不同运营商直连与中转体验差异明显。' },
    { id: 'sg', name: '新加坡', code: 'SG', costNote: '亚太常见落地，在部分实测切片中承担 Gemini 等 AI 可用节点角色。' },
    { id: 'tw', name: '台湾', code: 'TW', costNote: '流媒体与中文服务常用地区，部分节点在流媒体检测中可能出现 YouTube 送中或地区识别变化。' },
    { id: 'us', name: '美国', code: 'US', costNote: 'AI 工具与流媒体常用，延迟相对较高，部分机场会对美国节点给 0.5×–1× 常规倍率。' },
    { id: 'eu', name: '欧洲（英/法/德/土等）', code: 'EU', costNote: '多用于特定跨区业务或冷门落地，物理距离决定基础 RTT 较高。' },
  ])
  writeJson('risk-events/risk-taxonomy.json', [
    { id: 'risk-annual-prepay', title: '低价年付一次性预付风险', severity: 'high', summary: '宣传“8元/月”但需一次实付 96–109 元；若服务中途调整或无法适配设备，后续月份难以按比例退回。' },
    { id: 'risk-promo-renewal', title: '首月特惠与续费跳涨', severity: 'medium', summary: '首期使用新人优惠或节假日限量价，次月/次年恢复原价或无法续费，导致全年总支出远高于首期直觉。' },
    { id: 'risk-multiplier', title: '高流量倍率隐性缩水', severity: 'high', summary: '标称 100GB 月流量若主力节点为 2× 或 3× 倍率，实际可用传输量分别缩水至 50GB 与 33.3GB。' },
    { id: 'risk-client-lockin', title: '专属客户端限制与额外软件成本', severity: 'medium', summary: '部分低价套餐不支持 Clash/Shadowrocket 第三方订阅，或 iOS 端需另购付费客户端，形成隐性附加支出。' },
    { id: 'risk-historical-status', title: '历史档案与停止更新误判', severity: 'medium', summary: '资料停更不等于已确认跑路，但历史记录同样不能当作当前在售与正常运营证明。' },
  ])
  writeJson('performance/summary.json', {
    measuredBatches: [
      {
        batchId: 'speedtest-2026-08-11-cst',
        date: '2026-08-11',
        timezone: 'Asia/Shanghai',
        brandCount: 16,
        note: '16 家品牌单日不同时段节点测速截图，不构成受控横向排名，亦不证明 AI/流媒体解锁或长期稳定性。',
      },
      {
        batchId: 'guangsuyun-miaoko-2026-08-19',
        date: '2026-08-19',
        timezone: 'Asia/Shanghai',
        brandCount: 1,
        note: '光速云 5 张 MiaoKo 自定义测试图（长沙电信/广西移动/河北联通 62 节点测速+基础流媒体与 AI 检测、珠海联通 9Gbps 70 节点流媒体与速度测试）。按文件名时间戳归档，含失败/仅APP/送中/低速节点原始记录。',
      },
      {
        batchId: 'supplemental-2026-07-18-19',
        date: '2026-07-18 / 2026-07-19',
        timezone: 'Asia/Shanghai',
        brandCount: 2,
        note: '微风网络（2026-07-19 18:38:20 CST）与无忧链接（2026-07-18 21:40:48 / 21:47:23 CST）珠海联通 9Gbps MiaoKo 测速及御三家流媒体原图。',
      },
    ],
  })
  writeJson('availability/ai-streaming-entities.json', [
    { id: 'chatgpt', name: 'ChatGPT / OpenAI', category: 'AI 工具', note: '不同节点与客户端形态（Web vs App）存在差异，如光速云部分香港节点在 2026-08-19 测试中显示“仅APP(HK)”，不可等同于全区网页可用。' },
    { id: 'claude', name: 'Claude', category: 'AI 工具', note: '对 IP 风险与地区政策敏感，品牌资料声明不等于任意账号长期可用。' },
    { id: 'gemini', name: 'Google Gemini', category: 'AI 工具', note: '在 2026-08-19 光速云三网切片图中，日本/香港/台湾/美国节点多显示失败，新加坡/土耳其/马来西亚节点显示解锁，体现出极强的节点地区差异。' },
    { id: 'netflix', name: 'Netflix', category: '流媒体', note: '需区分自制剧与非自制剧解锁，以及不同地区片库归属。' },
    { id: 'youtube', name: 'YouTube', category: '流媒体', note: '需关注是否出现地区识别偏移（如部分台湾/新加坡/香港节点在测试中显示“送中(CN)”）。' },
    { id: 'disney-plus', name: 'Disney+', category: '流媒体', note: '对机房 IP 较为敏感，同一机场不同地区节点表现分化显著。' },
    { id: 'tiktok', name: 'TikTok', category: '流媒体/跨境', note: '受节点 IP 属性、客户端环境与账号注册地共同影响，单次解锁切片不构成长期商业保证。' },
  ])

  // Write reports (zero absolute local paths!)
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'source-registry.json'),
    JSON.stringify({ idnaCheck, sources: sourceRegistry }, null, 2) + '\n',
    'utf8',
  )
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'data-conflicts.json'),
    JSON.stringify(brandData.conflicts, null, 2) + '\n',
    'utf8',
  )

  const auditMd = `# 1元机场（1元jichang.cc）授权资料导入与核对报告

- **生成日期**：2026-12-19
- **IDNA 双向校验**：\`${idnaCheck.unicodeDomain}\` ⇄ \`${idnaCheck.actualAscii}\`（校验通过：\`${idnaCheck.matched}\`）
- **正式规范地址**：\`${idnaCheck.canonicalOrigin}\`

## 1. 授权文本资料盘点（共 ${sourceRegistry.length} 份）

| 编号 | 文件名 | 字节数 | 行数 | SHA-256（前12位） | 公开策略 |
|---|---|---:|---:|---|---|
${sourceRegistry.map((s) => `| ${s.id} | ${s.fileName} | ${s.bytes} | ${s.lines} | \`${s.sha256.slice(0, 12)}\` | 仅本地私密归档，不进构建产物 |`).join('\n')}

## 2. 实体解析规模核对

| 数据集合 | 程序解析结果 | 备注 |
|---|---:|---|
| 机场品牌实体总数 | ${brandData.brands.length} | 15 家指定商业推荐 + 19 家其他收录（含 4 家历史归档） |
| 原始含价格符号表格行 | ${brandData.plans.length} | 月付 ${priceStats.cycleDistributionRaw['月付'] || 0} / 年付 ${priceStats.cycleDistributionRaw['年付'] || 0} / 一次性 ${priceStats.cycleDistributionRaw['一次性付费'] || 0} / 季付 ${priceStats.cycleDistributionRaw['季付'] || 0} / 半年付 ${priceStats.cycleDistributionRaw['半年付'] || 0} / 两年付 ${priceStats.cycleDistributionRaw['两年付'] || 0} / 三年付 ${priceStats.cycleDistributionRaw['三年付'] || 0} / 1年 ${priceStats.cycleDistributionRaw['1年'] || 0} |
| 品牌候选关键词 | ${brandData.allKeywords.length} | 候选词储备，不冒充真实搜索量 |
| 品牌候选问答 | ${brandData.totalQas} | 与品牌页面 FAQ 同步核对 |
| 第三方代理客户端实体 | ${clients.length} | 覆盖 Windows/macOS/Android/iOS/Linux/OpenWrt |
| AI 工具实体 | ${aiTools.length} | 完整入库，公开站聚焦费用与流量消费研究 |
| 免费资源实体 | ${freeResources.length} | 完整入库，公开站聚焦真实免费边界 |
| AI 短剧/漫剧工具实体 | ${shortDramaTools.length} | 完整入库，公开站聚焦创作算力与订阅成本 |
| 推广链接配置 | ${brandData.affiliateLinks.length} | 均保留原始 URL/Hash/参数与大小写 |

## 3. 93 条月付价格调查验收核对

- ≤ 1 元：**${priceStats.monthlyStats.le1Yuan} 条**（尚未发现经过核验的 1 元月付套餐）
- ≤ 5 元：**${priceStats.monthlyStats.le5Yuan} 条**
- ≤ 10 元：**${priceStats.monthlyStats.le10Yuan} 条**
- ≤ 15 元：**${priceStats.monthlyStats.le15Yuan} 条**（按资料标记排除历史与节假日限时后剩余 **${priceStats.monthlyStats.le15CleanCount} 条 / ${priceStats.monthlyStats.le15CleanBrandCount} 个品牌**，仍待核实当前在售）
- ≤ 20 元：**${priceStats.monthlyStats.le20Yuan} 条**
- ≤ 25 元：**${priceStats.monthlyStats.le25Yuan} 条**
- 当前已现场核验在售：**${priceStats.verifiedInStockCount} 条**（全部原始资料均诚实标为待核实或历史归档）

## 4. 登记的资料冲突与待核实项（共 ${brandData.conflicts.length} 条）

${brandData.conflicts.map((c, idx) => `${idx + 1}. **${c.brandName}**（\`${c.brandId}\`）：${c.detail}`).join('\n')}
`
  fs.writeFileSync(path.join(REPORTS_DIR, 'DATA-AUDIT.md'), auditMd, 'utf8')

  console.log('[data:import] SUCCESS')
  console.log(`  Brands: ${brandData.brands.length} (recommended: ${priceStats.recommendedBrandsCount}, other: ${priceStats.otherBrandsCount})`)
  console.log(`  Plans: ${brandData.plans.length} | Monthly: ${priceStats.monthlyStats.totalMonthlyRows} (<=1: ${priceStats.monthlyStats.le1Yuan}, <=5: ${priceStats.monthlyStats.le5Yuan}, <=10: ${priceStats.monthlyStats.le10Yuan}, <=15: ${priceStats.monthlyStats.le15Yuan}, clean<=15: ${priceStats.monthlyStats.le15CleanCount}/${priceStats.monthlyStats.le15CleanBrandCount} brands, <=20: ${priceStats.monthlyStats.le20Yuan}, <=25: ${priceStats.monthlyStats.le25Yuan})`)
  console.log(`  Keywords: ${brandData.allKeywords.length} | QAs: ${brandData.totalQas}`)
  console.log(`  Clients: ${clients.length} | AI Tools: ${aiTools.length} | Free Resources: ${freeResources.length} | Short Drama: ${shortDramaTools.length}`)
}

main()
