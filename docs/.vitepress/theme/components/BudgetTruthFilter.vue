<script setup lang="ts">
import { ref, computed } from 'vue'
import { PLANS, formatCentsYuan } from '../utils/data-loader'
import { CYCLE_LABELS_ZH, type BillingCycleKey } from '../../../../data/schema'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'

const maxMonthlyYuan = ref<number>(15)
const maxFirstPayYuan = ref<number>(150)
const selectedCycles = ref<BillingCycleKey[]>(['monthly'])
const minTrafficGb = ref<number>(0)
const includeLimited = ref<boolean>(true)
const includeHistorical = ref<boolean>(false)
const verifiedOnly = ref<boolean>(false)

const ALL_CYCLES: { key: BillingCycleKey; label: string }[] = [
  { key: 'monthly', label: '真正月付' },
  { key: 'quarterly', label: '季付' },
  { key: 'semiannual', label: '半年付' },
  { key: 'annual', label: '年付' },
  { key: 'one_time', label: '一次性流量' },
]

function toggleCycle(key: BillingCycleKey) {
  if (selectedCycles.value.includes(key)) {
    if (selectedCycles.value.length > 1) {
      selectedCycles.value = selectedCycles.value.filter((k) => k !== key)
    }
  } else {
    selectedCycles.value = [...selectedCycles.value, key]
  }
}

function setOneYuanTest() {
  maxMonthlyYuan.value = 1
  maxFirstPayYuan.value = 1
  selectedCycles.value = ['monthly']
  includeHistorical.value = false
  includeLimited.value = true
  verifiedOnly.value = false
}

function expandBudgetTo15() {
  maxMonthlyYuan.value = 15
  maxFirstPayYuan.value = 15
  selectedCycles.value = ['monthly']
}

const filteredPlans = computed(() => {
  const maxMonthlyCents = Math.round((Number(maxMonthlyYuan.value) || 0) * 100)
  const maxFirstCents = Math.round((Number(maxFirstPayYuan.value) || 0) * 100)
  const minGb = Number(minTrafficGb.value) || 0

  return PLANS.filter((p) => {
    if (p.priceCents === null) return false
    if (!selectedCycles.value.includes(p.billingCycle)) return false
    if (!includeHistorical.value && p.isHistorical) return false
    if (!includeLimited.value && p.isLimitedTime) return false
    if (verifiedOnly.value && p.verificationStatus !== 'verified') return false
    if (p.priceCents > maxFirstCents) return false
    // Monthly equivalent check for periodic cycles
    if (p.billingCycle !== 'one_time') {
      const mEq = p.monthlyEquivalentCents ?? p.priceCents
      if (mEq > maxMonthlyCents) return false
    }
    if (minGb > 0 && (p.trafficGb === null || p.trafficGb < minGb)) return false
    return true
  }).sort((a, b) => (a.priceCents ?? 999999) - (b.priceCents ?? 999999))
})
function buildQuoteLink(p: (typeof PLANS)[number]) {
  const qs = new URLSearchParams()
  if (p.priceCents !== null) qs.set('price', (p.priceCents / 100).toFixed(2))
  if (p.billingCycle !== 'unknown') qs.set('cycle', p.billingCycle)
  const reset = p.isOneTimeTotal ? 'one_time_total' : p.isAnnualTotalTraffic ? 'annual_total' : 'monthly_reset'
  qs.set('reset', reset)
  if (p.trafficGb !== null) qs.set('traffic', String(p.trafficGb))
  qs.set('usage', '50')
  qs.set('renewal', 'unknown')
  qs.set('name', `${p.brandName} · ${p.planName}`)
  return `/tools/quote-checker/?${qs.toString()}`
}
</script>

<template>
  <section class="btf-wrap" aria-label="低价真实性筛选器">
    <div class="btf-controls">
      <div class="btf-quick-bar">
        <span>一键验证场景：</span>
        <button type="button" class="btf-chip" data-testid="btn-test-1yuan" @click="setOneYuanTest">
          测试「1元预算 + 真正月付」
        </button>
        <button type="button" class="btf-chip" @click="expandBudgetTo15">15元以内真正月付</button>
        <button
          type="button"
          class="btf-chip"
          @click="() => { maxMonthlyYuan = 10; maxFirstPayYuan = 120; selectedCycles = ['monthly', 'annual']; includeHistorical = false; }"
        >
          折合10元/月内（含年付）
        </button>
      </div>

      <div class="btf-inputs">
        <div class="btf-field">
          <label for="btf-max-monthly">折合月预算上限（元）</label>
          <input id="btf-max-monthly" v-model.number="maxMonthlyYuan" type="number" min="0" step="1" inputmode="decimal" />
        </div>
        <div class="btf-field">
          <label for="btf-max-first">今日首次实付上限（元）</label>
          <input id="btf-max-first" v-model.number="maxFirstPayYuan" type="number" min="0" step="1" inputmode="decimal" />
        </div>
        <div class="btf-field">
          <label for="btf-min-gb">最低流量需求（GB）</label>
          <input id="btf-min-gb" v-model.number="minTrafficGb" type="number" min="0" step="10" inputmode="numeric" />
        </div>
      </div>

      <div class="btf-cycles">
        <span class="btf-label">允许付款周期：</span>
        <label v-for="c in ALL_CYCLES" :key="c.key" class="btf-check">
          <input
            type="checkbox"
            :checked="selectedCycles.includes(c.key)"
            @change="toggleCycle(c.key)"
          />
          <span>{{ c.label }}</span>
        </label>
      </div>

      <div class="btf-flags">
        <label class="btf-check">
          <input v-model="includeLimited" type="checkbox" />
          <span>包含限时/节假日活动记录</span>
        </label>
        <label class="btf-check">
          <input v-model="includeHistorical" type="checkbox" />
          <span>包含历史归档品牌（宇宙云/灵动云/浪网/边缘节点）</span>
        </label>
        <label class="btf-check">
          <input v-model="verifiedOnly" type="checkbox" />
          <span>仅显示已现场核验在售（当前为 0 条）</span>
        </label>
      </div>
    </div>

    <div class="btf-summary" data-testid="btf-result-count">
      当前严格匹配结果：<strong class="tabular">{{ filteredPlans.length }} 条</strong>
      （统计口径：总库 {{ PLANS.length }} 条原始报价；绝不自动放宽您设定的预算或偷换年付折算充当月付）
    </div>

    <div v-if="filteredPlans.length === 0" class="btf-empty" data-testid="btf-empty-state">
      <h3>当前筛选条件下共有 0 条符合条件的记录</h3>
      <p>
        在 2026-12-09 授权资料范围内，您的预算上限（月均 ≤ {{ maxMonthlyYuan }} 元、今日实付 ≤ {{ maxFirstPayYuan }} 元）与所选付款周期没有匹配项。本站严禁自动将 1 元预算悄悄放宽到 10 元来凑结果。
      </p>
      <div class="btf-empty-actions">
        <button type="button" class="btn-primary" @click="expandBudgetTo15">主动扩大至 15 元内真正月付</button>
        <a href="/guides/one-yuan/" class="btn-secondary">阅读《1元机场真的存在吗？》调查报告</a>
      </div>
    </div>

    <div v-else class="ed-table-scroll">
      <table class="ed-table" data-testid="btf-table">
        <thead>
          <tr>
            <th>品牌与套餐</th>
            <th>付款周期</th>
            <th class="num">今日实付</th>
            <th class="num">折合月价</th>
            <th>流量与重置</th>
            <th>活动/限制</th>
            <th>来源状态</th>
            <th>算账</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in filteredPlans" :key="p.id">
            <td>
              <a :href="`/brands/${p.brandSlug}/#pricing`"><strong>{{ p.brandName }}</strong></a>
              <div class="btf-sub">{{ p.planName }}</div>
            </td>
            <td>{{ CYCLE_LABELS_ZH[p.billingCycle] || p.rawCycleText }}</td>
            <td class="num"><strong>{{ formatCentsYuan(p.priceCents) }}</strong></td>
            <td class="num">
              {{ p.monthlyEquivalentCents !== null ? `${formatCentsYuan(p.monthlyEquivalentCents)}/月` : '一次性总量' }}
            </td>
            <td>
              {{ p.rawTrafficText }}
              <div class="btf-sub">{{ p.resetRuleRaw }}</div>
            </td>
            <td>
              <span v-if="p.isHistorical" class="ed-badge ed-badge--neutral">历史归档</span>
              <span v-else-if="p.isLimitedTime" class="ed-badge ed-badge--caution">限时活动</span>
              <span v-else class="ed-badge ed-badge--neutral">常规资料</span>
            </td>
            <td>
              <PriceEvidenceBadge :status="p.verificationStatus" />
              <div class="btf-sub tabular">资料 {{ p.sourceDate }}</div>
            </td>
            <td>
              <a :href="buildQuoteLink(p)" style="font-size: 12.5px; font-weight: 700; color: var(--brand-deep); white-space: nowrap; text-decoration: none;">代入核算 →</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.btf-controls {
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.btf-quick-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
}
.btf-chip {
  border: 1px solid var(--border-strong);
  background: #fff;
  color: var(--ink-heading);
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 12.5px;
  cursor: pointer;
}
.btf-chip:hover {
  border-color: var(--brand-primary);
  color: var(--brand-deep);
}
.btf-inputs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 720px) {
  .btf-inputs { grid-template-columns: 1fr; }
}
.btf-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.btf-field label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-heading);
}
.btf-field input {
  padding: 8px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  font-size: 14.5px;
  background: #fff;
}
.btf-cycles, .btf-flags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  font-size: 13.5px;
}
.btf-label {
  font-weight: 700;
  color: var(--ink-heading);
}
.btf-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.btf-check input {
  accent-color: var(--brand-primary);
}
.btf-summary {
  margin: 14px 0;
  font-size: 14px;
  color: var(--ink-body);
}
.btf-empty {
  border: 1px solid rgba(232, 70, 35, 0.3);
  background: var(--bg-apricot);
  padding: 22px;
  border-radius: var(--radius-md);
}
.btf-empty h3 {
  margin: 0 0 8px !important;
  color: var(--brand-deep);
}
.btf-empty p {
  margin: 0 0 14px;
  font-size: 14.5px;
}
.btf-empty-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.btf-sub {
  font-size: 12px;
  color: var(--ink-muted);
  margin-top: 2px;
}
</style>
