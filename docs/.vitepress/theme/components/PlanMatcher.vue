<script setup lang="ts">
import { ref, computed } from 'vue'
import { PLANS, formatCentsYuan } from '../utils/data-loader'
import { CYCLE_LABELS_ZH } from '../../../../data/schema'

const monthlyUsageGb = ref<number>(50)
const multiplier = ref<number>(1)
const cyclePref = ref<'all_active' | 'monthly' | 'annual' | 'one_time'>('all_active')

const billedGbPerMonth = computed(() => Math.max(0.1, (Number(monthlyUsageGb.value) || 0) * (Number(multiplier.value) || 1)))

const matchedRows = computed(() => {
  const usage = Number(monthlyUsageGb.value) || 0
  if (usage <= 0) return []
  return PLANS.filter((p) => {
    if (p.isHistorical || p.priceCents === null || p.trafficGb === null || p.trafficGb <= 0) return false
    if (cyclePref.value !== 'all_active' && p.billingCycle !== cyclePref.value) return false
    if (p.billingCycle === 'one_time') return true
    if (p.isAnnualTotalTraffic) return p.trafficGb >= billedGbPerMonth.value * 12
    return p.trafficGb >= billedGbPerMonth.value
  })
    .map((p) => {
      let actualYuanPerGb: number | null = null
      let estMonths: number | null = null
      if (p.billingCycle === 'one_time') {
        estMonths = Number((p.trafficGb! / billedGbPerMonth.value).toFixed(1))
        actualYuanPerGb = Number((p.priceCents! / 100 / (p.trafficGb! / (Number(multiplier.value) || 1))).toFixed(4))
      } else {
        const monthlyCostYuan = (p.monthlyEquivalentCents ?? p.priceCents!) / 100
        actualYuanPerGb = Number((monthlyCostYuan / usage).toFixed(4))
      }
      return {
        plan: p,
        actualYuanPerGb,
        estMonths,
      }
    })
    .sort((a, b) => (a.actualYuanPerGb ?? 999) - (b.actualYuanPerGb ?? 999))
    .slice(0, 20)
})
</script>

<template>
  <div class="pm-wrap">
    <div class="pm-bar">
      <label>
        <span>预计每月实际传输用量（GB）</span>
        <input v-model.number="monthlyUsageGb" type="number" min="1" max="2000" step="5" />
      </label>
      <label>
        <span>常用节点倍率（×）</span>
        <input v-model.number="multiplier" type="number" min="0.5" max="5" step="0.5" />
      </label>
      <label>
        <span>周期偏好</span>
        <select v-model="cyclePref">
          <option value="all_active">全部非历史周期</option>
          <option value="monthly">仅真正月付</option>
          <option value="annual">仅年付</option>
          <option value="one_time">仅一次性流量包</option>
        </select>
      </label>
    </div>

    <p class="pm-note">
      按每月实际传输 <strong class="tabular">{{ monthlyUsageGb }} GB</strong> × <strong class="tabular">{{ multiplier }}×</strong> 倍率计算，您每月将消耗 <strong class="tabular">{{ billedGbPerMonth.toFixed(1) }} GB</strong> 套餐额度。下表按您真实用量下的「每 GB 实际支出」排序（已剔除历史归档品牌，在售状态仍待核实）：
    </p>

    <div class="ed-table-scroll">
      <table class="ed-table">
        <thead>
          <tr>
            <th>品牌与套餐</th>
            <th>周期</th>
            <th class="num">首期实付</th>
            <th>套餐额度</th>
            <th class="num">您的实际单价 (元/GB)</th>
            <th>一次性预计可用 / 说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in matchedRows" :key="m.plan.id">
            <td>
              <a :href="`/brands/${m.plan.brandSlug}/#pricing`"><strong>{{ m.plan.brandName }}</strong></a>
              <div style="font-size: 12px; color: var(--ink-muted)">{{ m.plan.planName }}</div>
            </td>
            <td>{{ CYCLE_LABELS_ZH[m.plan.billingCycle] || m.plan.rawCycleText }}</td>
            <td class="num"><strong>{{ formatCentsYuan(m.plan.priceCents) }}</strong></td>
            <td>{{ m.plan.rawTrafficText }}（{{ m.plan.resetRuleRaw }}）</td>
            <td class="num" style="color: var(--brand-deep)"><strong>{{ m.actualYuanPerGb?.toFixed(4) }}</strong></td>
            <td>
              <template v-if="m.estMonths !== null">按当前用量约可用 <strong class="tabular">{{ m.estMonths }}</strong> 个月</template>
              <template v-else>周期内剩余额度不跨月结转</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.pm-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  padding: 16px;
  border-radius: var(--radius-md);
}
@media (max-width: 720px) {
  .pm-bar { grid-template-columns: 1fr; }
}
.pm-bar label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 13px;
  font-weight: 700;
}
.pm-bar input, .pm-bar select {
  padding: 8px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: #fff;
  font-size: 14.5px;
}
.pm-note {
  font-size: 13.5px;
  color: var(--ink-muted);
  margin: 12px 0;
}
</style>
