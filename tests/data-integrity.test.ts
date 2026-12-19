import { describe, it, expect } from 'vitest'
import brands from '../data/brands/brands.json'
import plans from '../data/plans/plans.json'
import snapshot from '../data/price-snapshots/snapshot-2026-12-09.json'
import links from '../data/affiliate/links.json'
import clients from '../data/clients/clients.json'
import evidence from '../data/evidence/evidence-assets.json'
import idna from '../data/entities/idna-check.json'

describe('1元机场统一数据底座完整性与口径验收', () => {
  it('IDNA 双向校验匹配 1元jichang.cc <-> xn--1jichang-q55m.cc', () => {
    expect(idna.matched).toBe(true)
    expect(idna.actualAscii).toBe('xn--1jichang-q55m.cc')
    expect(idna.canonicalOrigin).toBe('https://xn--1jichang-q55m.cc')
  })

  it('34 家品牌完整入库，前 15 家商业顺序与光速云第一主推准确', () => {
    expect(brands.length).toBe(34)
    expect(brands.filter((b) => b.commercialRank !== null).length).toBe(15)
    expect(brands[0].slug).toBe('guangsuyun')
    expect(brands[0].name).toBe('光速云')
    expect(brands[14].name).toBe('Roxi')
  })

  it('231 条原始报价、93 条月付样本与低价分布统计精确复现', () => {
    expect(plans.length).toBe(231)
    expect(snapshot.monthlyStats.totalMonthlyRows).toBe(93)
    expect(snapshot.monthlyStats.le1Yuan).toBe(0)
    expect(snapshot.monthlyStats.le5Yuan).toBe(1)
    expect(snapshot.monthlyStats.le10Yuan).toBe(2)
    expect(snapshot.monthlyStats.le15Yuan).toBe(5)
    expect(snapshot.monthlyStats.le15CleanCount).toBe(3)
    expect(snapshot.monthlyStats.le15CleanBrandCount).toBe(2)
    expect(snapshot.monthlyStats.le20Yuan).toBe(15)
    expect(snapshot.monthlyStats.le25Yuan).toBe(25)
  })

  it('光速云推广链接与优惠码逐字符保持一致', () => {
    const gsy = links.find((l) => l.brandId === 'guangsuyun')
    expect(gsy?.originalUrl).toBe('https://sahude.gsyvipaff.com/#/?code=keqgvT5Y')
    const gsyBrand = brands.find((b) => b.id === 'guangsuyun')
    expect(gsyBrand?.couponCodes).toContain('AMM')
  })

  it('28 款客户端与 24 份实测原图证据完整归档', () => {
    expect(clients.length).toBe(28)
    expect(evidence.length).toBe(24)
    for (const ev of evidence) {
      expect(ev.width).toBeGreaterThan(0)
      expect(ev.height).toBeGreaterThan(0)
      expect(ev.publicPath.startsWith('/evidence/')).toBe(true)
    }
  })
})
