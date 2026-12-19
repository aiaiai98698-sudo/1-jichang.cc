/**
 * 1元机场 — 可复算消费成本核心引擎
 * 统一使用整数分 (fen) 运算，避免 JavaScript 浮点误差。
 * 严格遵循：
 * - 未知值用 null，绝不用 0 代替
 * - 实际用量为 0 时不计算每 GB 实际使用成本
 * - 预计需求超出额度时标记容量不足，不虚构超额计费
 * - 续费价格缺失时标记未知，不自动等于首购优惠价
 * - 一次性套餐绝不混入普通月付折算排名
 */

export type InputCycle = 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'biennial' | 'triennial' | 'one_time'

export const CYCLE_MONTHS: Record<InputCycle, number | null> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  annual: 12,
  biennial: 24,
  triennial: 36,
  one_time: null,
}

export interface QuoteInput {
  listedPriceYuan: number
  actualFirstPayYuan: number | null // if null, derives from listedPriceYuan - discountYuan
  cycle: InputCycle
  discountYuan: number | null // optional known fixed discount
  trafficGb: number | null
  resetMode: 'monthly_reset' | 'one_time_total' | 'annual_total'
  expectedMonthlyUsageGb: number | null
  trafficMultiplier: number // default 1.0
  renewalPriceYuan: number | null // null => unknown!
  plannedMonths: number // e.g., 12
  extraFeesYuan: number // e.g. paid iOS client fee amortized/one-time
  monthlyBudgetYuan?: number | null
}

export interface QuoteResult {
  valid: boolean
  errors: string[]
  firstPaymentCents: number
  monthlyEquivalentCents: number | null
  annualEstimatedCents: number | null
  plannedTotalCents: number | null
  renewalKnown: boolean
  renewalDeltaCents: number | null
  renewalNote: string
  // Traffic & unit costs
  effectiveBilledMonthlyGb: number | null // actual usage * multiplier
  periodAvailableGb: number | null
  nominalYuanPerGb: number | null
  nominalFenPerGb: number | null
  actualYuanPerGb: number | null
  actualFenPerGb: number | null
  utilizationPercent: number | null
  unusedTrafficValueCents: number | null
  isCapacityInsufficient: boolean
  oneTimeEstimatedMonths: number | null
  longTermPrepayRiskCents: number
  budgetOverrunMonthlyCents: number | null
  formulas: { label: string; expression: string; value: string }[]
  checkReminders: string[]
}

export function yuanToCents(yuan: number): number {
  return Math.round(yuan * 100)
}

export function centsToYuanStr(cents: number | null): string {
  if (cents === null || !Number.isFinite(cents)) return '未知'
  return (cents / 100).toFixed(2)
}

export function calculateQuote(input: QuoteInput): QuoteResult {
  const errors: string[] = []
  if (!Number.isFinite(input.listedPriceYuan) || input.listedPriceYuan < 0) {
    errors.push('套餐标价必须为非负有效数字。')
  }
  const multiplier = Number.isFinite(input.trafficMultiplier) && input.trafficMultiplier > 0 ? input.trafficMultiplier : 1
  const plannedMonths = Number.isFinite(input.plannedMonths) && input.plannedMonths >= 1 ? Math.round(input.plannedMonths) : 12
  const extraCents = Number.isFinite(input.extraFeesYuan) && input.extraFeesYuan >= 0 ? yuanToCents(input.extraFeesYuan) : 0

  const listedCents = yuanToCents(Math.max(0, input.listedPriceYuan || 0))
  const discountCents =
    input.discountYuan !== null && Number.isFinite(input.discountYuan) && input.discountYuan > 0
      ? Math.min(listedCents, yuanToCents(input.discountYuan))
      : 0

  const firstCyclePlanCents =
    input.actualFirstPayYuan !== null && Number.isFinite(input.actualFirstPayYuan) && input.actualFirstPayYuan >= 0
      ? yuanToCents(input.actualFirstPayYuan)
      : Math.max(0, listedCents - discountCents)

  const firstPaymentCents = firstCyclePlanCents + extraCents
  const cycleMonths = CYCLE_MONTHS[input.cycle]
  const formulas: { label: string; expression: string; value: string }[] = []
  const checkReminders: string[] = []

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      firstPaymentCents: 0,
      monthlyEquivalentCents: null,
      annualEstimatedCents: null,
      plannedTotalCents: null,
      renewalKnown: false,
      renewalDeltaCents: null,
      renewalNote: '输入参数不完整',
      effectiveBilledMonthlyGb: null,
      periodAvailableGb: null,
      nominalYuanPerGb: null,
      nominalFenPerGb: null,
      actualYuanPerGb: null,
      actualFenPerGb: null,
      utilizationPercent: null,
      unusedTrafficValueCents: null,
      isCapacityInsufficient: false,
      oneTimeEstimatedMonths: null,
      longTermPrepayRiskCents: 0,
      budgetOverrunMonthlyCents: null,
      formulas,
      checkReminders,
    }
  }

  // Monthly equivalent (only for periodic cycles, NEVER fabricate for one-time without user usage!)
  let monthlyEquivalentCents: number | null = null
  if (cycleMonths !== null && cycleMonths > 0) {
    monthlyEquivalentCents = Math.round(firstCyclePlanCents / cycleMonths)
    formulas.push({
      label: '首期折合月均价',
      expression: `${centsToYuanStr(firstCyclePlanCents)} 元 ÷ ${cycleMonths} 个月`,
      value: `${centsToYuanStr(monthlyEquivalentCents)} 元/月`,
    })
  } else {
    formulas.push({
      label: '一次性付款说明',
      expression: '一次性总量套餐不直接按固定月数折算，需结合预计月用量单独核算可用周期',
      value: `一次实付 ${centsToYuanStr(firstCyclePlanCents)} 元`,
    })
  }

  // Renewal & multi-period spending
  const renewalKnown = input.renewalPriceYuan !== null && Number.isFinite(input.renewalPriceYuan) && input.renewalPriceYuan >= 0
  const renewalCents = renewalKnown ? yuanToCents(input.renewalPriceYuan as number) : null
  let renewalDeltaCents: number | null = null
  let renewalNote = '续费价格未提供（未知）。本站不会自动假设首购优惠可延续至续费周期。'
  let annualEstimatedCents: number | null = null
  let plannedTotalCents: number | null = null

  if (cycleMonths !== null && cycleMonths > 0) {
    const periodsFor12m = Math.ceil(12 / cycleMonths)
    const periodsForPlanned = Math.ceil(plannedMonths / cycleMonths)

    if (periodsFor12m === 1) {
      annualEstimatedCents = firstPaymentCents
    } else if (renewalKnown && renewalCents !== null) {
      annualEstimatedCents = firstPaymentCents + (periodsFor12m - 1) * renewalCents
      formulas.push({
        label: '全年预估总支出',
        expression: `首期 ${centsToYuanStr(firstPaymentCents)} 元 + ${periodsFor12m - 1} 次续费 × ${centsToYuanStr(renewalCents)} 元`,
        value: `${centsToYuanStr(annualEstimatedCents)} 元`,
      })
    } else {
      annualEstimatedCents = null
      checkReminders.push('需多期续费才能覆盖 12 个月，但续费价格未知，因此无法可靠推算全年总支出。')
    }

    if (periodsForPlanned === 1) {
      plannedTotalCents = firstPaymentCents
    } else if (renewalKnown && renewalCents !== null) {
      plannedTotalCents = firstPaymentCents + (periodsForPlanned - 1) * renewalCents
    } else {
      plannedTotalCents = null
    }

    if (renewalKnown && renewalCents !== null) {
      renewalDeltaCents = renewalCents - firstCyclePlanCents
      if (renewalDeltaCents > 0) {
        renewalNote = `续费单期比首期多付 ${centsToYuanStr(renewalDeltaCents)} 元（首期优惠结束后的常规成本）。`
      } else if (renewalDeltaCents === 0) {
        renewalNote = '续费金额与首期一致（需以服务商届时结算页为准）。'
      } else {
        renewalNote = `续费金额比首期少 ${centsToYuanStr(Math.abs(renewalDeltaCents))} 元。`
      }
    }
  } else {
    // One-time plan: initial cost is known; renewal depends on consumption speed
    renewalNote = '一次性总量套餐按消耗完毕后再决定是否复购，不产生自动周期扣费。'
  }

  // Traffic & nominal/actual cost per GB
  const trafficGb = input.trafficGb !== null && Number.isFinite(input.trafficGb) && input.trafficGb > 0 ? input.trafficGb : null
  const expectedMonthlyGb =
    input.expectedMonthlyUsageGb !== null && Number.isFinite(input.expectedMonthlyUsageGb) && input.expectedMonthlyUsageGb >= 0
      ? input.expectedMonthlyUsageGb
      : null

  const effectiveBilledMonthlyGb = expectedMonthlyGb !== null ? Number((expectedMonthlyGb * multiplier).toFixed(2)) : null

  let periodAvailableGb: number | null = null
  if (trafficGb !== null) {
    if (input.cycle === 'one_time' || input.resetMode === 'one_time_total') {
      periodAvailableGb = trafficGb
    } else if (input.resetMode === 'annual_total') {
      periodAvailableGb = trafficGb
    } else if (cycleMonths !== null) {
      periodAvailableGb = trafficGb * cycleMonths
    } else {
      periodAvailableGb = trafficGb
    }
  }

  let nominalYuanPerGb: number | null = null
  let nominalFenPerGb: number | null = null
  if (periodAvailableGb !== null && periodAvailableGb > 0) {
    nominalYuanPerGb = Number((firstCyclePlanCents / 100 / periodAvailableGb).toFixed(4))
    nominalFenPerGb = Number((firstCyclePlanCents / periodAvailableGb).toFixed(2))
    formulas.push({
      label: '每 GB 标称成本',
      expression: `${centsToYuanStr(firstCyclePlanCents)} 元 ÷ ${periodAvailableGb} GB（同周期名义总额）`,
      value: `${nominalYuanPerGb.toFixed(4)} 元/GB（约 ${nominalFenPerGb.toFixed(2)} 分/GB）`,
    })
  }

  let actualYuanPerGb: number | null = null
  let actualFenPerGb: number | null = null
  let utilizationPercent: number | null = null
  let unusedTrafficValueCents: number | null = null
  let isCapacityInsufficient = false
  let oneTimeEstimatedMonths: number | null = null

  if (expectedMonthlyGb === 0) {
    checkReminders.push('预计月用量为 0 GB，无法计算实际每 GB 使用成本。')
  } else if (expectedMonthlyGb !== null && expectedMonthlyGb > 0 && effectiveBilledMonthlyGb !== null) {
    if (input.cycle === 'one_time' || input.resetMode === 'one_time_total') {
      if (trafficGb !== null && trafficGb > 0) {
        oneTimeEstimatedMonths = Number((trafficGb / effectiveBilledMonthlyGb).toFixed(2))
        // Actual transferred GB across the whole package is trafficGb / multiplier
        const actualTransferableGb = trafficGb / multiplier
        actualYuanPerGb = Number((firstCyclePlanCents / 100 / actualTransferableGb).toFixed(4))
        actualFenPerGb = Number((firstCyclePlanCents / actualTransferableGb).toFixed(2))
        utilizationPercent = 100
        unusedTrafficValueCents = 0
        formulas.push({
          label: '一次性流量预计可用月数',
          expression: `${trafficGb} GB ÷ (${expectedMonthlyGb} GB × ${multiplier} 倍率)`,
          value: `约 ${oneTimeEstimatedMonths} 个月`,
        })
        if (multiplier > 1) {
          formulas.push({
            label: '含倍率实际每 GB 传输成本',
            expression: `${centsToYuanStr(firstCyclePlanCents)} 元 ÷ (${trafficGb} GB ÷ ${multiplier})`,
            value: `${actualYuanPerGb.toFixed(4)} 元/GB`,
          })
        }
      }
    } else if (cycleMonths !== null && periodAvailableGb !== null && periodAvailableGb > 0) {
      // Periodic reset or annual total
      const periodBilledDemandGb = effectiveBilledMonthlyGb * cycleMonths
      const periodTransferDemandGb = expectedMonthlyGb * cycleMonths

      if (input.resetMode === 'monthly_reset' && trafficGb !== null && effectiveBilledMonthlyGb > trafficGb) {
        isCapacityInsufficient = true
      } else if (periodBilledDemandGb > periodAvailableGb) {
        isCapacityInsufficient = true
      }

      if (isCapacityInsufficient) {
        utilizationPercent = 100
        unusedTrafficValueCents = 0
        checkReminders.push(
          `预计计费消耗（${effectiveBilledMonthlyGb} GB/月）已超出套餐额度，存在容量不足风险；因缺乏超额计费规则，本站不自行推算加购费用。`,
        )
        const cappedActualTransferGb =
          input.resetMode === 'monthly_reset' && trafficGb !== null
            ? (trafficGb / multiplier) * cycleMonths
            : periodAvailableGb / multiplier
        actualYuanPerGb = Number((firstCyclePlanCents / 100 / cappedActualTransferGb).toFixed(4))
        actualFenPerGb = Number((firstCyclePlanCents / cappedActualTransferGb).toFixed(2))
      } else {
        utilizationPercent = Number(((periodBilledDemandGb / periodAvailableGb) * 100).toFixed(1))
        actualYuanPerGb = Number((firstCyclePlanCents / 100 / periodTransferDemandGb).toFixed(4))
        actualFenPerGb = Number((firstCyclePlanCents / periodTransferDemandGb).toFixed(2))
        unusedTrafficValueCents = Math.round(firstCyclePlanCents * (1 - periodBilledDemandGb / periodAvailableGb))
        formulas.push({
          label: '每 GB 实际使用成本',
          expression: `${centsToYuanStr(firstCyclePlanCents)} 元 ÷ (${expectedMonthlyGb} GB × ${cycleMonths} 月)`,
          value: `${actualYuanPerGb.toFixed(4)} 元/GB（约 ${actualFenPerGb.toFixed(2)} 分/GB）`,
        })
        formulas.push({
          label: '额度利用率与闲置成本',
          expression: `计费消耗 ${periodBilledDemandGb.toFixed(1)} GB ÷ 周期额度 ${periodAvailableGb} GB`,
          value: `利用率 ${utilizationPercent}%，未使用流量对应约 ${centsToYuanStr(unusedTrafficValueCents)} 元`,
        })
      }
    }
  }

  // Long-term prepay risk amount
  const longTermPrepayRiskCents =
    cycleMonths !== null && cycleMonths >= 6
      ? firstCyclePlanCents
      : input.cycle === 'one_time'
        ? firstCyclePlanCents
        : 0

  if (cycleMonths !== null && cycleMonths >= 12) {
    checkReminders.push(`该方案为长期预付（${cycleMonths} 个月），今日需一次实付 ${centsToYuanStr(firstPaymentCents)} 元，请提前核实退款条款与客户端兼容性。`)
  }
  if (multiplier > 1) {
    checkReminders.push(`当前按 ${multiplier}× 流量倍率核算，实际传输 ${expectedMonthlyGb ?? 0} GB 将扣除 ${effectiveBilledMonthlyGb ?? 0} GB 套餐额度。`)
  }
  if (extraCents > 0) {
    checkReminders.push(`已计入 ${centsToYuanStr(extraCents)} 元附加费用（如付费客户端软件授权费）。`)
  }

  let budgetOverrunMonthlyCents: number | null = null
  if (
    input.monthlyBudgetYuan !== undefined &&
    input.monthlyBudgetYuan !== null &&
    Number.isFinite(input.monthlyBudgetYuan) &&
    monthlyEquivalentCents !== null
  ) {
    const budgetCents = yuanToCents(input.monthlyBudgetYuan)
    budgetOverrunMonthlyCents = monthlyEquivalentCents > budgetCents ? monthlyEquivalentCents - budgetCents : 0
  }

  return {
    valid: true,
    errors: [],
    firstPaymentCents,
    monthlyEquivalentCents,
    annualEstimatedCents,
    plannedTotalCents,
    renewalKnown,
    renewalDeltaCents,
    renewalNote,
    effectiveBilledMonthlyGb,
    periodAvailableGb,
    nominalYuanPerGb,
    nominalFenPerGb,
    actualYuanPerGb,
    actualFenPerGb,
    utilizationPercent,
    unusedTrafficValueCents,
    isCapacityInsufficient,
    oneTimeEstimatedMonths,
    longTermPrepayRiskCents,
    budgetOverrunMonthlyCents,
    formulas,
    checkReminders,
  }
}

/**
 * 条件性长期折扣模拟（严格标注为模拟结果，绝不冒充已核验结算页价格）
 */
export function simulateLongTermDiscount(monthlyPriceYuan: number, months: number, discountFactor: number) {
  const baseTotalCents = yuanToCents(monthlyPriceYuan) * months
  const discountedTotalCents = Math.round(baseTotalCents * discountFactor)
  const monthlyEqCents = Math.round(discountedTotalCents / months)
  return {
    isSimulation: true,
    label: '按资料折扣规则计算的模拟结果（非已核验结算价）',
    baseTotalCents,
    discountedTotalCents,
    savedCents: baseTotalCents - discountedTotalCents,
    monthlyEqCents,
  }
}
