<script setup lang="ts">
import { ref, computed } from 'vue'
import { BRANDS, getPlansByBrand, getEvidenceByBrand, formatCentsYuan } from '../utils/data-loader'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'
import AffiliateLink from './AffiliateLink.vue'

const selectedSlugs = ref<string[]>(['guangsuyun', 'twilight', 'xiaoming-cloud'])

function toggleBrand(slug: string) {
  if (selectedSlugs.value.includes(slug)) {
    if (selectedSlugs.value.length > 2) {
      selectedSlugs.value = selectedSlugs.value.filter((s) => s !== slug)
    }
  } else if (selectedSlugs.value.length < 4) {
    selectedSlugs.value = [...selectedSlugs.value, slug]
  }
}

const compared = computed(() =>
  selectedSlugs.value
    .map((slug) => BRANDS.find((b) => b.slug === slug))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((b) => {
      const plans = getPlansByBrand(b.id)
      const monthly = plans.filter((p) => p.billingCycle === 'monthly' && p.priceCents !== null).sort((a, c) => a.priceCents! - c.priceCents!)
      const annual = plans.filter((p) => p.billingCycle === 'annual' && p.priceCents !== null).sort((a, c) => a.priceCents! - c.priceCents!)
      const onetime = plans.filter((p) => p.billingCycle === 'one_time' && p.priceCents !== null).sort((a, c) => a.priceCents! - c.priceCents!)
      const evidence = getEvidenceByBrand(b.id)
      return {
        brand: b,
        plansCount: plans.length,
        minMonthly: monthly[0] || null,
        minAnnual: annual[0] || null,
        minOneTime: onetime[0] || null,
        evidenceCount: evidence.length,
      }
    }),
)
</script>

<template>
  <section class="bc-wrap" aria-label="2至4家品牌横向对比工具">
    <div class="bc-picker">
      <p class="bc-picker-head">
        <strong>选择 2 至 4 家品牌进行同口径横向比较</strong>（已选 {{ selectedSlugs.length }}/4 家，点击增删）：
      </p>
      <div class="bc-chips">
        <button
          v-for="b in BRANDS"
          :key="b.slug"
          type="button"
          class="bc-chip"
          :class="{ active: selectedSlugs.includes(b.slug), historical: b.isHistoricalArchive }"
          :disabled="!selectedSlugs.includes(b.slug) && selectedSlugs.length >= 4"
          @click="toggleBrand(b.slug)"
        >
          {{ b.name }}
          <span v-if="b.isHistoricalArchive" class="bc-hist-tag">历史</span>
        </button>
      </div>
    </div>

    <div class="ed-table-scroll">
      <table class="ed-table" data-testid="brand-comparison-table">
        <thead>
          <tr>
            <th style="width: 150px">比较维度</th>
            <th v-for="c in compared" :key="c.brand.slug">
              <a :href="`/brands/${c.brand.slug}/`">{{ c.brand.name }}</a>
              <div style="margin-top: 4px">
                <PriceEvidenceBadge :status="c.brand.isHistoricalArchive ? 'historical' : 'user_supplied'" :custom-label="c.brand.isHistoricalArchive ? '历史归档' : c.brand.tierLabel" />
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>最低真正月付</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="num">
              <template v-if="c.minMonthly">
                <strong>{{ formatCentsYuan(c.minMonthly.priceCents) }}/月</strong>
                <div class="bc-sub">{{ c.minMonthly.planName }} · {{ c.minMonthly.rawTrafficText }}</div>
              </template>
              <span v-else class="bc-sub">资料未列月付档</span>
            </td>
          </tr>
          <tr>
            <td><strong>最低年付首付 / 折合月价</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="num">
              <template v-if="c.minAnnual">
                <strong>实付 {{ formatCentsYuan(c.minAnnual.priceCents) }}/年</strong>
                <div class="bc-sub">折合 {{ formatCentsYuan(c.minAnnual.monthlyEquivalentCents) }}/月 · {{ c.minAnnual.rawTrafficText }}</div>
              </template>
              <span v-else class="bc-sub">资料未列年付档</span>
            </td>
          </tr>
          <tr>
            <td><strong>一次性流量包</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="num">
              <template v-if="c.minOneTime">
                <strong>{{ formatCentsYuan(c.minOneTime.priceCents) }}</strong>
                <div class="bc-sub">{{ c.minOneTime.rawTrafficText }}（总量）</div>
              </template>
              <span v-else class="bc-sub">无相关资料记录</span>
            </td>
          </tr>
          <tr>
            <td><strong>记录套餐档数</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="num">{{ c.plansCount }} 条原始记录</td>
          </tr>
          <tr>
            <td><strong>协议与线路资料</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              <div>{{ c.brand.protocols.length ? c.brand.protocols.join(' / ') : '资料未明确协议' }}</div>
              <div class="bc-sub">{{ c.brand.networkSummary.slice(0, 68) }}</div>
            </td>
          </tr>
          <tr>
            <td><strong>客户端与订阅条件</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">{{ c.brand.clientSummary }}</td>
          </tr>
          <tr>
            <td><strong>优惠码与付款方式</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              <div>优惠码：<code>{{ c.brand.couponCodes.length ? c.brand.couponCodes.join(', ') : '资料未记载' }}</code></div>
              <div class="bc-sub">支付：{{ c.brand.paymentMethods.length ? c.brand.paymentMethods.join(' / ') : '资料未列明' }}</div>
            </td>
          </tr>
          <tr>
            <td><strong>实测图片证据数</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              <PriceEvidenceBadge :status="c.evidenceCount > 0 ? 'measured' : 'not_tested'" :custom-label="c.evidenceCount > 0 ? `${c.evidenceCount} 份原始截图` : '尚未实测'" />
            </td>
          </tr>
          <tr>
            <td><strong>核心限制与待核实项</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="bc-sub">{{ c.brand.limitsNote }}</td>
          </tr>
          <tr>
            <td><strong>品牌档案与入口</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              <a :href="`/brands/${c.brand.slug}/`" style="display: block; margin-bottom: 8px; font-weight: 700;">查看完整档案 →</a>
              <AffiliateLink :brand-id="c.brand.id" variant="secondary" :show-disclosure="false" :label="`前往${c.brand.name}`" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="bc-footnote">
      比较声明：不同品牌的套餐周期、流量重置规则、测试时段与证据完整度存在差异，缺失指标以“资料未列/未提供”呈现，绝不强行折算或虚构综合评分。含推广链接，通过链接注册可能为本站带来佣金。
    </p>
  </section>
</template>

<style scoped>
.bc-picker {
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  padding: 16px;
  margin-bottom: 18px;
}
.bc-picker-head {
  margin: 0 0 10px;
  font-size: 14px;
}
.bc-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.bc-chip {
  border: 1px solid var(--border-strong);
  background: #FFFFFF;
  color: var(--ink-body);
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.bc-chip.active {
  background: var(--brand-primary);
  color: #FFFFFF;
  border-color: var(--brand-primary);
  font-weight: 700;
}
.bc-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.bc-hist-tag {
  font-size: 10px;
  padding: 0 4px;
  border-radius: 2px;
  background: rgba(0, 0, 0, 0.08);
}
.bc-sub {
  font-size: 12px;
  color: var(--ink-muted);
  margin-top: 3px;
}
.bc-footnote {
  font-size: 12.5px;
  color: var(--ink-muted);
  margin-top: 8px;
}
</style>
