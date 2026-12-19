<script setup lang="ts">
import { ref, computed } from 'vue'
import { PROMOTIONS } from '../utils/data-loader'
import { simulateLongTermDiscount, centsToYuanStr } from '../utils/cost-engine'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'

// Interactive Renewal & Promo simulator
const baseMonthlyYuan = ref<number>(25)
const firstMonthPromoYuan = ref<number>(10)
const renewalKnown = ref<boolean>(true)
const renewalMonthlyYuan = ref<number>(25)
const promoType = ref<'first_month' | 'long_term_sim' | 'unknown_coupon'>('first_month')
const selectedCode = ref<string>('AMM')

const firstYearWithFirstMonthPromo = computed(() => {
  if (!renewalKnown.value) return null
  const first = Math.round((Number(firstMonthPromoYuan.value) || 0) * 100)
  const renew = Math.round((Number(renewalMonthlyYuan.value) || 0) * 100)
  const total = first + 11 * renew
  return {
    totalCents: total,
    avgMonthlyCents: Math.round(total / 12),
    jumpCents: renew - first,
  }
})

// Conditional Guangsuyun long-term discount simulations (explicitly marked as simulated!)
const longTermSims = computed(() => {
  const m = Number(baseMonthlyYuan.value) || 25
  return [
    { name: '半年付 9 折（模拟）', ...simulateLongTermDiscount(m, 6, 0.9), months: 6 },
    { name: '年付 8 折（模拟）', ...simulateLongTermDiscount(m, 12, 0.8), months: 12 },
    { name: '两年付 75 折（模拟）', ...simulateLongTermDiscount(m, 24, 0.75), months: 24 },
    { name: '三年付 7 折（模拟）', ...simulateLongTermDiscount(m, 36, 0.7), months: 36 },
  ]
})

const matchedCoupon = computed(() => {
  const q = selectedCode.value.trim()
  if (!q) return null
  return PROMOTIONS.find((p) => p.codes.some((c: string) => c === q || c.toLowerCase() === q.toLowerCase())) || null
})
</script>

<template>
  <div class="rc-wrap">
    <div class="rc-tabs" role="tablist">
      <button type="button" class="rc-tab" :class="{ active: promoType === 'first_month' }" @click="promoType = 'first_month'">
        首月优惠 vs 全年续费成本
      </button>
      <button type="button" class="rc-tab" :class="{ active: promoType === 'long_term_sim' }" @click="promoType = 'long_term_sim'">
        长期预付折扣条件模拟
      </button>
      <button type="button" class="rc-tab" :class="{ active: promoType === 'unknown_coupon' }" @click="promoType = 'unknown_coupon'">
        优惠码真实折扣核查
      </button>
    </div>

    <!-- Tab 1: First Month vs Renewal -->
    <div v-if="promoType === 'first_month'" class="rc-panel">
      <div class="rc-grid">
        <div class="rc-inputs">
          <label>
            <span>首月实付金额（元）</span>
            <input v-model.number="firstMonthPromoYuan" type="number" min="0" step="0.5" />
          </label>
          <label class="rc-check-line">
            <input v-model="renewalKnown" type="checkbox" />
            <span>我已知晓第二个月起的续费价格</span>
          </label>
          <label v-if="renewalKnown">
            <span>次月起常规续费单价（元/月）</span>
            <input v-model.number="renewalMonthlyYuan" type="number" min="0" step="0.5" />
          </label>
        </div>

        <div class="receipt-card" data-testid="rc-first-month-result">
          <div v-if="!renewalKnown">
            <PriceEvidenceBadge status="unknown" custom-label="续费价格未知" />
            <p style="margin-top: 10px;">
              <strong>无法计算全年总支出：</strong>当服务商未写明续费价格时，本站绝不默认首月优惠可延续 12 个月。请向客服或结算页确认常规续费金额后再下单。
            </p>
          </div>
          <div v-else-if="firstYearWithFirstMonthPromo">
            <div class="receipt-row">
              <span>首月实付</span>
              <strong class="tabular">¥{{ Number(firstMonthPromoYuan).toFixed(2) }}</strong>
            </div>
            <div class="receipt-row">
              <span>次月起续费跳涨幅度</span>
              <strong class="tabular" :style="{ color: firstYearWithFirstMonthPromo.jumpCents > 0 ? 'var(--brand-deep)' : 'var(--status-positive)' }">
                {{ firstYearWithFirstMonthPromo.jumpCents >= 0 ? `+¥${centsToYuanStr(firstYearWithFirstMonthPromo.jumpCents)}/月` : `-¥${centsToYuanStr(Math.abs(firstYearWithFirstMonthPromo.jumpCents))}/月` }}
              </strong>
            </div>
            <div class="receipt-row">
              <span>全年 12 个月实际总支出</span>
              <strong class="tabular">¥{{ centsToYuanStr(firstYearWithFirstMonthPromo.totalCents) }}</strong>
            </div>
            <div class="receipt-row">
              <span>摊薄后真实月均成本</span>
              <strong class="tabular" style="color: var(--brand-deep); font-size: 18px;">
                ¥{{ centsToYuanStr(firstYearWithFirstMonthPromo.avgMonthlyCents) }}/月
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Long-term conditional simulation -->
    <div v-else-if="promoType === 'long_term_sim'" class="rc-panel">
      <div class="rc-sim-head">
        <label>
          <span>按月标准价（元/月，如光速云极速版 25）：</span>
          <input v-model.number="baseMonthlyYuan" type="number" min="1" step="1" style="width: 110px; margin-left: 8px; padding: 6px 10px; border: 1px solid var(--border-strong); border-radius: 4px;" />
        </label>
        <PriceEvidenceBadge status="conflict" custom-label="按资料折扣规则模拟 · 非已核验结算价" />
      </div>
      <div class="ed-table-scroll">
        <table class="ed-table">
          <thead>
            <tr>
              <th>模拟方案</th>
              <th class="num">周期</th>
              <th class="num">无折扣原价</th>
              <th class="num">折后一次性实付（模拟）</th>
              <th class="num">折合月均（模拟）</th>
              <th class="num">较月付节省</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sim in longTermSims" :key="sim.name">
              <td><strong>{{ sim.name }}</strong></td>
              <td class="num">{{ sim.months }} 个月</td>
              <td class="num">¥{{ centsToYuanStr(sim.baseTotalCents) }}</td>
              <td class="num"><strong>¥{{ centsToYuanStr(sim.discountedTotalCents) }}</strong></td>
              <td class="num" style="color: var(--brand-deep)"><strong>¥{{ centsToYuanStr(sim.monthlyEqCents) }}/月</strong></td>
              <td class="num">¥{{ centsToYuanStr(sim.savedCents) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="rc-note">
        口径说明：以光速云极速版 25 元/月为例，年付 8 折模拟为 <code>25 × 12 × 0.8 = 240 元</code>（折合 20.00 元/月）。该结果为按资料文字规则复算的模拟值，并非已核验结算页实时价格；且轻量版 99 元/年与斯诺克 147 元一次性专档明确标注“不打折”。
      </p>
    </div>

    <!-- Tab 3: Coupon Verifier -->
    <div v-else class="rc-panel">
      <div class="rc-coupon-search">
        <label for="rc-code-input">输入优惠码核查（区分大小写）：</label>
        <input id="rc-code-input" v-model="selectedCode" type="text" placeholder="如 AMM" />
      </div>
      <div v-if="matchedCoupon" class="receipt-card" style="margin-top: 14px" data-testid="rc-coupon-result">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
          <strong>{{ matchedCoupon.brandName }}</strong>
          <code>{{ matchedCoupon.codes.join(', ') }}</code>
          <PriceEvidenceBadge :status="matchedCoupon.status" />
        </div>
        <div class="receipt-row">
          <span>已核实折扣比例</span>
          <strong data-testid="rc-coupon-discount">
            {{ matchedCoupon.verifiedDiscountPercent !== null ? `${matchedCoupon.verifiedDiscountPercent}%` : '未知（禁止编造具体折扣）' }}
          </strong>
        </div>
        <div class="receipt-row">
          <span>资料原文说明</span>
          <span>{{ matchedCoupon.rawDescription || '资料仅登记优惠码，未写明细则' }}</span>
        </div>
        <div class="receipt-row">
          <span>续费延续规则</span>
          <span>{{ matchedCoupon.renewalRule }}</span>
        </div>
      </div>
      <p v-else class="rc-note" style="margin-top: 12px;">
        未在当前 34 家品牌档案中检索到优惠码「{{ selectedCode }}」。请核对原始大小写，或前往 <a href="/deals/coupons/">完整优惠码清单</a> 查看全部记录。
      </p>
    </div>
  </div>
</template>

<style scoped>
.rc-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.rc-tab {
  border: 1px solid var(--border-strong);
  background: #FFFFFF;
  color: var(--ink-body);
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}
.rc-tab.active {
  background: var(--ink-heading);
  color: #FFFFFF;
  border-color: var(--ink-heading);
}
.rc-panel {
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  padding: 20px;
}
.rc-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 20px;
  align-items: start;
}
@media (max-width: 760px) {
  .rc-grid { grid-template-columns: 1fr; }
}
.rc-inputs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.rc-inputs label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
}
.rc-inputs input[type='number'] {
  padding: 8px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: #fff;
  font-size: 15px;
}
.rc-check-line {
  flex-direction: row !important;
  align-items: center;
  gap: 8px !important;
  font-weight: 600 !important;
}
.rc-sim-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 13.5px;
  font-weight: 700;
}
.rc-coupon-search {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 13.5px;
  font-weight: 700;
}
.rc-coupon-search input {
  padding: 8px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: #fff;
  font-family: var(--font-mono);
  font-size: 15px;
}
.rc-note {
  font-size: 12.5px;
  color: var(--ink-muted);
  margin: 0;
}
</style>
