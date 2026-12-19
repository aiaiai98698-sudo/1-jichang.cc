<script setup lang="ts">
import { ref, computed } from 'vue'
import { PLANS, PRICE_SNAPSHOT, formatCentsYuan } from '../utils/data-loader'
import { CYCLE_LABELS_ZH } from '../../../../data/schema'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'

const props = withDefaults(
  defineProps<{
    defaultScope?: 'all' | 'monthly' | 'monthly_clean' | 'annual' | 'one_time' | 'under_15' | 'historical'
    limit?: number
    showControls?: boolean
  }>(),
  {
    defaultScope: 'monthly',
    limit: 0,
    showControls: true,
  },
)

const scope = ref(props.defaultScope)
const sortBy = ref<'price_asc' | 'monthly_eq_asc' | 'per_gb_asc' | 'traffic_desc'>('price_asc')
const brandQuery = ref('')

const SCOPES = [
  { id: 'monthly', label: `真正月付（${PRICE_SNAPSHOT.monthlyStats.totalMonthlyRows}条）`, desc: '仅统计原始表格标注为“月付”的记录，绝不混入年付折算价。' },
  { id: 'monthly_clean', label: '常规月付（剔除历史与限时）', desc: '在月付记录中排除 4 家历史归档品牌及节假日限时活动款。' },
  { id: 'annual', label: `年付记录（${PRICE_SNAPSHOT.annualStats.totalAnnualRows}条）`, desc: '按年一次性预付套餐，同时列明首期实付总额与折合月价。' },
  { id: 'one_time', label: `一次性总量（${PRICE_SNAPSHOT.oneTimeStats.totalOneTimeRows}条）`, desc: '不限时/一次性总流量套餐，独立口径统计，不与月付混排。' },
  { id: 'under_15', label: '≤15元月付核查（5条）', desc: '展示所有标价不超过 15 元的原始月付记录（含限时与历史标注）。' },
  { id: 'all', label: `全部原始报价（${PRICE_SNAPSHOT.totalRawPriceRows}条）`, desc: '涵盖 34 家品牌、全部 8 种付款周期的完整原始记录。' },
  { id: 'historical', label: `历史归档（${PRICE_SNAPSHOT.historicalPlanCount}条）`, desc: '宇宙云、灵动云、浪网、边缘节点等历史留痕资料，不参与现行比价。' },
] as const

const activeScopeMeta = computed(() => SCOPES.find((s) => s.id === scope.value) || SCOPES[0])

const rows = computed(() => {
  let list = [...PLANS]
  if (scope.value === 'monthly') {
    list = list.filter((p) => p.billingCycle === 'monthly')
  } else if (scope.value === 'monthly_clean') {
    list = list.filter((p) => p.billingCycle === 'monthly' && !p.isHistorical && !p.isLimitedTime)
  } else if (scope.value === 'annual') {
    list = list.filter((p) => p.billingCycle === 'annual')
  } else if (scope.value === 'one_time') {
    list = list.filter((p) => p.billingCycle === 'one_time')
  } else if (scope.value === 'under_15') {
    list = list.filter((p) => p.billingCycle === 'monthly' && p.priceCents !== null && p.priceCents <= 1500)
  } else if (scope.value === 'historical') {
    list = list.filter((p) => p.isHistorical)
  }

  const q = brandQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (p) =>
        p.brandName.toLowerCase().includes(q) ||
        p.planName.toLowerCase().includes(q) ||
        p.rawPriceText.toLowerCase().includes(q),
    )
  }

  list.sort((a, b) => {
    if (sortBy.value === 'price_asc') return (a.priceCents ?? 9999999) - (b.priceCents ?? 9999999)
    if (sortBy.value === 'monthly_eq_asc') {
      return (a.monthlyEquivalentCents ?? 9999999) - (b.monthlyEquivalentCents ?? 9999999)
    }
    if (sortBy.value === 'per_gb_asc') {
      return (a.nominalYuanPerGb ?? 9999) - (b.nominalYuanPerGb ?? 9999)
    }
    return (b.trafficGb ?? -1) - (a.trafficGb ?? -1)
  })

  if (props.limit && props.limit > 0) return list.slice(0, props.limit)
  return list
})
function buildQuoteLink(p: (typeof PLANS)[number]) {
  const qs = new URLSearchParams()
  if (p.priceCents !== null) qs.set('price', (p.priceCents / 100).toFixed(2))
  if (p.billingCycle !== 'unknown') qs.set('cycle', p.billingCycle)
  const reset = p.isOneTimeTotal ? 'one_time_total' : p.isAnnualTotalTraffic ? 'annual_total' : 'monthly_reset'
  qs.set('reset', reset)
  if (p.trafficGb !== null) qs.set('traffic', String(p.trafficGb))
  qs.set('usage', String(p.trafficGb && p.trafficGb < 50 ? Math.max(10, Math.round(p.trafficGb * 0.7)) : 50))
  qs.set('renewal', 'unknown')
  qs.set('name', `${p.brandName} · ${p.planName}`)
  return `/tools/quote-checker/?${qs.toString()}`
}
</script>

<template>
  <div class="pct-wrap">
    <div v-if="showControls" class="pct-controls">
      <div class="pct-scope-pills" role="tablist" aria-label="切换价格统计口径">
        <button
          v-for="s in SCOPES"
          :key="s.id"
          type="button"
          class="pct-pill"
          :class="{ active: scope === s.id }"
          @click="scope = s.id"
        >
          {{ s.label }}
        </button>
      </div>

      <div class="pct-toolbar">
        <input
          v-model="brandQuery"
          type="search"
          class="pct-search"
          aria-label="按品牌名或套餐名过滤价格表"
          placeholder="搜索品牌或套餐名（如：光速云、小明、唯兔）"
        />
        <label class="pct-sort">
          <span>客观排序：</span>
          <select v-model="sortBy">
            <option value="price_asc">按首期实付从低到高</option>
            <option value="monthly_eq_asc">按折合月价从低到高</option>
            <option value="per_gb_asc">按标称每 GB 单价从低到高</option>
            <option value="traffic_desc">按标称流量从高到低</option>
          </select>
        </label>
      </div>

      <p class="pct-scope-note">
        <strong>当前统计口径：</strong>{{ activeScopeMeta.desc }}
        分母：共 <strong class="tabular">{{ rows.length }}</strong> 条记录｜资料快照：<span class="tabular">{{ PRICE_SNAPSHOT.snapshotDate }}</span>｜排序完全基于公开规则，不受商业推荐顺序影响。
      </p>
    </div>

    <div class="ed-table-scroll">
      <table class="ed-table" data-testid="price-comparison-table">
        <thead>
          <tr>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>付款周期</th>
            <th class="num">实付金额</th>
            <th class="num">折合月价</th>
            <th>流量额度与重置</th>
            <th class="num">标称单价 (元/GB)</th>
            <th>状态与口径</th>
            <th>算账</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in rows" :key="p.id">
            <td>
              <a :href="`/brands/${p.brandSlug}/`"><strong>{{ p.brandName }}</strong></a>
            </td>
            <td>
              {{ p.planName }}
              <span v-if="p.isLimitedTime" class="ed-badge ed-badge--caution" style="margin-left: 4px">限时</span>
            </td>
            <td>{{ CYCLE_LABELS_ZH[p.billingCycle] || p.rawCycleText }}</td>
            <td class="num"><strong>{{ formatCentsYuan(p.priceCents) }}</strong></td>
            <td class="num">
              <template v-if="p.billingCycle === 'one_time'">一次性总量</template>
              <template v-else>{{ formatCentsYuan(p.monthlyEquivalentCents) }}/月</template>
            </td>
            <td>
              {{ p.rawTrafficText }}
              <span class="pct-muted">（{{ p.resetRuleRaw }}）</span>
            </td>
            <td class="num">
              {{ p.nominalYuanPerGb !== null ? p.nominalYuanPerGb.toFixed(4) : '资料缺失' }}
            </td>
            <td>
              <PriceEvidenceBadge :status="p.verificationStatus" />
            </td>
            <td>
              <a v-if="p.priceCents !== null" :href="buildQuoteLink(p)" class="pct-calc-link" title="带入报价核算器精确复算">代入核算 →</a>
              <span v-else class="pct-muted">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.pct-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 12px;
}
.pct-scope-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.pct-pill {
  border: 1px solid var(--border-strong);
  background: #FFFFFF;
  color: var(--ink-body);
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.pct-pill.active {
  background: var(--brand-primary);
  color: #FFFFFF;
  border-color: var(--brand-primary);
}
.pct-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
}
.pct-search {
  flex: 1;
  min-width: 0;
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  font-size: 14px;
}
.pct-sort {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  max-width: 100%;
}
.pct-sort select {
  padding: 8px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: #fff;
  font-size: 13.5px;
  max-width: 100%;
}
.pct-scope-note {
  margin: 0;
  font-size: 12.5px;
  color: var(--ink-muted);
  background: var(--bg-warm);
  padding: 8px 12px;
  border-radius: 4px;
}
.pct-muted {
  font-size: 12px;
  color: var(--ink-muted);
}
.pct-calc-link {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--brand-deep);
  text-decoration: none;
  white-space: nowrap;
}
.pct-calc-link:hover {
  text-decoration: underline;
}
</style>
