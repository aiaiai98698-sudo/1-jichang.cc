<script setup lang="ts">
import { computed } from 'vue'
import { PRICE_SNAPSHOT } from '../utils/data-loader'

const props = withDefaults(
  defineProps<{
    mode?: 'monthly_histogram' | 'usage_curve'
  }>(),
  {
    mode: 'monthly_histogram',
  },
)

const buckets = computed(() => PRICE_SNAPSHOT.monthlyStats.histogram)
const maxCount = computed(() => Math.max(...buckets.value.map((b) => b.count), 1))

// Usage curve for 5元 600GB vs 25元 168GB vs 99元/年 (8.25元/月) 69GB
const usagePoints = [10, 25, 50, 69, 100, 168, 300, 600]
const usageRows = computed(() =>
  usagePoints.map((gb) => ({
    gb,
    xm5: gb <= 600 ? Number((5 / gb).toFixed(4)) : null,
    gsy99: gb <= 69 ? Number((8.25 / gb).toFixed(4)) : null,
    gsy25: gb <= 168 ? Number((25 / gb).toFixed(4)) : null,
  })),
)
</script>

<template>
  <figure class="chart-frame" role="group" :aria-label="mode === 'monthly_histogram' ? '93条月付价格区间分布直方图' : '不同月实际用量下的每GB有效使用成本对照'">
    <div class="chart-head">
      <div>
        <span class="ed-badge ed-badge--brand">本站数据制图</span>
        <h3 class="chart-title">
          {{ mode === 'monthly_histogram' ? '93 条原始月付报价价格区间分布' : '标称低价与真实使用成本落差对照（元/GB）' }}
        </h3>
      </div>
      <span class="chart-meta tabular">快照：{{ PRICE_SNAPSHOT.snapshotDate }} · 1元jichang.cc</span>
    </div>

    <template v-if="mode === 'monthly_histogram'">
      <div class="svg-scroll">
        <svg
          width="760"
          height="290"
          viewBox="0 0 760 290"
          role="img"
          aria-label="93条月付价格区间柱状图：≤1元为0条，1.01-10元为2条，10.01-15元为3条，15.01-20元为10条，20.01-25元为10条"
          class="ed-svg-chart"
        >
          <!-- Baseline & grid -->
          <line x1="50" y1="225" x2="740" y2="225" stroke="#191919" stroke-width="1.5" />
          <line x1="50" y1="175" x2="740" y2="175" stroke="#E8E6E3" stroke-dasharray="3 3" />
          <line x1="50" y1="125" x2="740" y2="125" stroke="#E8E6E3" stroke-dasharray="3 3" />
          <line x1="50" y1="75" x2="740" y2="75" stroke="#E8E6E3" stroke-dasharray="3 3" />
          <line x1="50" y1="25" x2="740" y2="25" stroke="#E8E6E3" stroke-dasharray="3 3" />

          <text x="42" y="229" text-anchor="end" fill="#667085" font-size="11">0</text>
          <text x="42" y="179" text-anchor="end" fill="#667085" font-size="11">{{ Math.round(maxCount * 0.25) }}</text>
          <text x="42" y="129" text-anchor="end" fill="#667085" font-size="11">{{ Math.round(maxCount * 0.5) }}</text>
          <text x="42" y="79" text-anchor="end" fill="#667085" font-size="11">{{ Math.round(maxCount * 0.75) }}</text>
          <text x="42" y="29" text-anchor="end" fill="#667085" font-size="11">{{ maxCount }}</text>

          <g v-for="(b, idx) in buckets" :key="b.label">
            <rect
              :x="62 + idx * 75"
              :y="225 - Math.round((b.count / maxCount) * 195)"
              width="48"
              :height="Math.max(2, Math.round((b.count / maxCount) * 195))"
              :fill="idx === 0 ? '#D2CEC8' : idx <= 4 ? '#E84623' : '#475467'"
              rx="3"
            />
            <text
              :x="86 + idx * 75"
              :y="218 - Math.round((b.count / maxCount) * 195)"
              text-anchor="middle"
              :fill="idx === 0 ? '#C93619' : '#191919'"
              font-size="12"
              font-weight="700"
            >
              {{ b.count }}
            </text>
            <text
              :x="86 + idx * 75"
              y="246"
              text-anchor="middle"
              fill="#303237"
              font-size="11"
            >
              {{ b.label }}
            </text>
          </g>
          <text x="740" y="278" text-anchor="end" fill="#667085" font-size="11" opacity="0.65">
            整理/制图：1元机场（1元jichang.cc） · 零基线柱状图 · 单位：条
          </text>
        </svg>
      </div>

      <!-- Accessible Static HTML Companion Table (readable with JS disabled!) -->
      <div class="ed-table-scroll" style="margin-top: 12px;">
        <table class="ed-table">
          <thead>
            <tr>
              <th>月付价格区间</th>
              <th class="num">原始月付条数</th>
              <th class="num">剔除历史归档后</th>
              <th class="num">占 93 条月付比例</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in buckets" :key="b.label">
              <td><strong>{{ b.label }}</strong></td>
              <td class="num">{{ b.count }}</td>
              <td class="num">{{ b.nonHistoricalCount }}</td>
              <td class="num">{{ ((b.count / PRICE_SNAPSHOT.monthlyStats.totalMonthlyRows) * 100).toFixed(1) }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else>
      <div class="ed-table-scroll">
        <table class="ed-table">
          <thead>
            <tr>
              <th class="num">用户每月实际用量</th>
              <th class="num">5元/月 600GB（小明资料）</th>
              <th class="num">99元/年 69GB/月（折合8.25元）</th>
              <th class="num">25元/月 168GB（光速云极速版）</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in usageRows" :key="r.gb">
              <td class="num"><strong>{{ r.gb }} GB</strong></td>
              <td class="num">{{ r.xm5 !== null ? `${r.xm5.toFixed(4)} 元/GB` : '超出额度' }}</td>
              <td class="num">{{ r.gsy99 !== null ? `${r.gsy99.toFixed(4)} 元/GB` : '超出 69GB 额度' }}</td>
              <td class="num">{{ r.gsy25 !== null ? `${r.gsy25.toFixed(4)} 元/GB` : '超出 168GB 额度' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <figcaption class="chart-cap">
        计算说明：仅当用户把 600GB 全部用满时，5 元套餐单价才接近 0.0083 元/GB（约 0.83 分/GB）；若实际每月只用 50GB，有效成本即上升至 0.1000 元/GB（10 分/GB），高出满额单价 12 倍。
      </figcaption>
    </template>
  </figure>
</template>

<style scoped>
.chart-frame {
  margin: 22px 0 28px;
  padding: 20px;
  background: #FFFFFF;
  border: 1px solid var(--border-hairline);
  border-top: 3px solid var(--brand-primary);
  border-radius: var(--radius-md);
}
.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.chart-title {
  margin: 6px 0 0 !important;
  font-size: 17px !important;
  color: var(--ink-heading);
}
.chart-meta {
  font-size: 12px;
  color: var(--ink-muted);
}
.svg-scroll {
  width: 100%;
  overflow-x: auto;
}
.ed-svg-chart {
  display: block;
  max-width: 100%;
  height: auto;
}
.chart-cap {
  font-size: 12.5px;
  color: var(--ink-muted);
  margin-top: 10px;
}
</style>
