import { describe, it, expect } from 'vitest'
import { calculateQuote, simulateLongTermDiscount } from '../docs/.vitepress/theme/utils/cost-engine'

describe('1元机场成本复算引擎 (整数分精度)', () => {
  it('光速云 99 元/年：折合 8.25 元/月，首期实付仍为 99.00 元', () => {
    const res = calculateQuote({
      listedPriceYuan: 99,
      actualFirstPayYuan: null,
      cycle: 'annual',
      discountYuan: null,
      trafficGb: 69,
      resetMode: 'monthly_reset',
      expectedMonthlyUsageGb: 69,
      trafficMultiplier: 1,
      renewalPriceYuan: 99,
      plannedMonths: 12,
      extraFeesYuan: 0,
    })
    expect(res.valid).toBe(true)
    expect(res.firstPaymentCents).toBe(9900)
    expect(res.monthlyEquivalentCents).toBe(825)
    expect(res.annualEstimatedCents).toBe(9900)
    expect(res.nominalYuanPerGb).toBeCloseTo(99 / (69 * 12), 4)
  })

  it('光速云 25 元/月 168GB：标称每 GB 约 0.1488 元', () => {
    const res = calculateQuote({
      listedPriceYuan: 25,
      actualFirstPayYuan: null,
      cycle: 'monthly',
      discountYuan: null,
      trafficGb: 168,
      resetMode: 'monthly_reset',
      expectedMonthlyUsageGb: 168,
      trafficMultiplier: 1,
      renewalPriceYuan: 25,
      plannedMonths: 12,
      extraFeesYuan: 0,
    })
    expect(res.nominalYuanPerGb).toBeCloseTo(0.1488, 4)
    expect(res.actualYuanPerGb).toBeCloseTo(0.1488, 4)
  })

  it('光速云 147 元一次性 247GB：标称每 GB 约 0.5951 元，不折算固定月价', () => {
    const res = calculateQuote({
      listedPriceYuan: 147,
      actualFirstPayYuan: null,
      cycle: 'one_time',
      discountYuan: null,
      trafficGb: 247,
      resetMode: 'one_time_total',
      expectedMonthlyUsageGb: 20,
      trafficMultiplier: 1,
      renewalPriceYuan: null,
      plannedMonths: 12,
      extraFeesYuan: 0,
    })
    expect(res.monthlyEquivalentCents).toBeNull()
    expect(res.nominalYuanPerGb).toBeCloseTo(0.5951, 4)
    expect(res.oneTimeEstimatedMonths).toBeCloseTo(12.35, 2)
  })

  it('5 元月付 600GB：满额 0.0083 元/GB，仅用 50GB 时实际 0.1000 元/GB（10分/GB）', () => {
    const res = calculateQuote({
      listedPriceYuan: 5,
      actualFirstPayYuan: null,
      cycle: 'monthly',
      discountYuan: null,
      trafficGb: 600,
      resetMode: 'monthly_reset',
      expectedMonthlyUsageGb: 50,
      trafficMultiplier: 1,
      renewalPriceYuan: null,
      plannedMonths: 12,
      extraFeesYuan: 0,
    })
    expect(res.nominalYuanPerGb).toBeCloseTo(0.0083, 4)
    expect(res.nominalFenPerGb).toBeCloseTo(0.83, 2)
    expect(res.actualYuanPerGb).toBeCloseTo(0.1, 4)
    expect(res.actualFenPerGb).toBeCloseTo(10, 2)
    expect(res.renewalKnown).toBe(false)
    expect(res.annualEstimatedCents).toBeNull()
  })

  it('实际用量为 0 时不计算实际每 GB 成本', () => {
    const res = calculateQuote({
      listedPriceYuan: 20,
      actualFirstPayYuan: null,
      cycle: 'monthly',
      discountYuan: null,
      trafficGb: 100,
      resetMode: 'monthly_reset',
      expectedMonthlyUsageGb: 0,
      trafficMultiplier: 1,
      renewalPriceYuan: 20,
      plannedMonths: 12,
      extraFeesYuan: 0,
    })
    expect(res.actualYuanPerGb).toBeNull()
  })

  it('用量超出套餐额度时标记容量不足，不推算额外加购费', () => {
    const res = calculateQuote({
      listedPriceYuan: 25,
      actualFirstPayYuan: null,
      cycle: 'monthly',
      discountYuan: null,
      trafficGb: 100,
      resetMode: 'monthly_reset',
      expectedMonthlyUsageGb: 80,
      trafficMultiplier: 2,
      renewalPriceYuan: 25,
      plannedMonths: 12,
      extraFeesYuan: 0,
    })
    expect(res.isCapacityInsufficient).toBe(true)
    expect(res.effectiveBilledMonthlyGb).toBe(160)
  })

  it('25 元月付年付 8 折条件性模拟：240 元/年，折合 20 元/月，显式标记模拟', () => {
    const sim = simulateLongTermDiscount(25, 12, 0.8)
    expect(sim.isSimulation).toBe(true)
    expect(sim.discountedTotalCents).toBe(24000)
    expect(sim.monthlyEqCents).toBe(2000)
  })
})
