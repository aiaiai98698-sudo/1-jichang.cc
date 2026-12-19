<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { calculateQuote, centsToYuanStr, type InputCycle } from '../utils/cost-engine'

const props = withDefaults(
  defineProps<{
    compact?: boolean
    initialPreset?: 'gsy99' | 'gsy25' | 'gsy147' | 'xm5'
  }>(),
  {
    compact: false,
    initialPreset: 'gsy99',
  },
)

const PRESETS = {
  gsy99: {
    label: '光速云 · 轻量版 99元/年',
    listedPriceYuan: 99,
    discountYuan: 0,
    cycle: 'annual' as InputCycle,
    trafficGb: 69,
    resetMode: 'monthly_reset' as const,
    expectedMonthlyUsageGb: 45,
    trafficMultiplier: 1,
    renewalPriceYuan: 99 as number | null,
    plannedMonths: 12,
    extraFeesYuan: 0,
  },
  gsy25: {
    label: '光速云 · 极速版 25元/月',
    listedPriceYuan: 25,
    discountYuan: 0,
    cycle: 'monthly' as InputCycle,
    trafficGb: 168,
    resetMode: 'monthly_reset' as const,
    expectedMonthlyUsageGb: 100,
    trafficMultiplier: 1,
    renewalPriceYuan: 25 as number | null,
    plannedMonths: 12,
    extraFeesYuan: 0,
  },
  gsy147: {
    label: '光速云 · 斯诺克 147元一次性',
    listedPriceYuan: 147,
    discountYuan: 0,
    cycle: 'one_time' as InputCycle,
    trafficGb: 247,
    resetMode: 'one_time_total' as const,
    expectedMonthlyUsageGb: 20,
    trafficMultiplier: 1,
    renewalPriceYuan: null as number | null,
    plannedMonths: 12,
    extraFeesYuan: 0,
  },
  xm5: {
    label: '5元/月 600GB（仅用50GB案例）',
    listedPriceYuan: 5,
    discountYuan: 0,
    cycle: 'monthly' as InputCycle,
    trafficGb: 600,
    resetMode: 'monthly_reset' as const,
    expectedMonthlyUsageGb: 50,
    trafficMultiplier: 1,
    renewalPriceYuan: null as number | null,
    plannedMonths: 12,
    extraFeesYuan: 0,
  },
}

const p0 = PRESETS[props.initialPreset]
const listedPriceYuan = ref<number>(p0.listedPriceYuan)
const discountYuan = ref<string>(p0.discountYuan ? String(p0.discountYuan) : '')
const cycle = ref<InputCycle>(p0.cycle)
const trafficGb = ref<string>(String(p0.trafficGb))
const resetMode = ref<'monthly_reset' | 'one_time_total' | 'annual_total'>(p0.resetMode)
const expectedMonthlyUsageGb = ref<string>(String(p0.expectedMonthlyUsageGb))
const trafficMultiplier = ref<number>(p0.trafficMultiplier)
const renewalPriceStr = ref<string>(p0.renewalPriceYuan !== null ? String(p0.renewalPriceYuan) : '')
const plannedMonths = ref<number>(p0.plannedMonths)
const extraFeesYuan = ref<number>(p0.extraFeesYuan)
const showFormulas = ref<boolean>(!props.compact)
const copiedNotice = ref<boolean>(false)
const copiedLinkNotice = ref<boolean>(false)
const loadedPlanLabel = ref<string>('')

const VALID_CYCLES: InputCycle[] = ['monthly', 'quarterly', 'semiannual', 'annual', 'biennial', 'triennial', 'one_time']

function applyQueryParams() {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  if (!params.has('price') && !params.has('cycle')) return

  const p = Number(params.get('price'))
  if (Number.isFinite(p) && p >= 0) listedPriceYuan.value = p

  const c = params.get('cycle') as InputCycle | null
  if (c && VALID_CYCLES.includes(c)) {
    cycle.value = c
    onCycleChange()
  }

  const r = params.get('reset')
  if (r === 'monthly_reset' || r === 'one_time_total' || r === 'annual_total') {
    resetMode.value = r
  }

  const t = params.get('traffic')
  if (t !== null && t !== '' && Number.isFinite(Number(t))) trafficGb.value = String(Number(t))

  const u = params.get('usage')
  if (u !== null && u !== '' && Number.isFinite(Number(u))) expectedMonthlyUsageGb.value = String(Number(u))

  const m = Number(params.get('mult'))
  if (Number.isFinite(m) && m > 0) trafficMultiplier.value = m

  const d = params.get('discount')
  if (d !== null && d !== '' && Number.isFinite(Number(d))) discountYuan.value = String(Number(d))

  const ren = params.get('renewal')
  if (ren !== null) renewalPriceStr.value = ren === 'unknown' ? '' : ren

  const ex = Number(params.get('extra'))
  if (Number.isFinite(ex) && ex >= 0) extraFeesYuan.value = ex

  const name = params.get('name')
  if (name) loadedPlanLabel.value = name.slice(0, 60)
  showFormulas.value = true
}

onMounted(() => {
  applyQueryParams()
})

async function copyShareUrl() {
  if (typeof window === 'undefined' || !navigator.clipboard) return
  const url = new URL('/tools/quote-checker/', window.location.origin)
  url.searchParams.set('price', String(listedPriceYuan.value))
  url.searchParams.set('cycle', cycle.value)
  url.searchParams.set('reset', resetMode.value)
  if (trafficGb.value.trim()) url.searchParams.set('traffic', trafficGb.value.trim())
  if (expectedMonthlyUsageGb.value.trim()) url.searchParams.set('usage', expectedMonthlyUsageGb.value.trim())
  if (trafficMultiplier.value !== 1) url.searchParams.set('mult', String(trafficMultiplier.value))
  if (discountYuan.value.trim()) url.searchParams.set('discount', discountYuan.value.trim())
  url.searchParams.set('renewal', renewalPriceStr.value.trim() || 'unknown')
  if (extraFeesYuan.value > 0) url.searchParams.set('extra', String(extraFeesYuan.value))
  if (loadedPlanLabel.value) url.searchParams.set('name', loadedPlanLabel.value)
  try {
    await navigator.clipboard.writeText(url.toString())
    copiedLinkNotice.value = true
    setTimeout(() => (copiedLinkNotice.value = false), 2200)
  } catch {
    // ignore
  }
}

function applyPreset(key: keyof typeof PRESETS) {
  const p = PRESETS[key]
  listedPriceYuan.value = p.listedPriceYuan
  discountYuan.value = p.discountYuan ? String(p.discountYuan) : ''
  cycle.value = p.cycle
  trafficGb.value = String(p.trafficGb)
  resetMode.value = p.resetMode
  expectedMonthlyUsageGb.value = String(p.expectedMonthlyUsageGb)
  trafficMultiplier.value = p.trafficMultiplier
  renewalPriceStr.value = p.renewalPriceYuan !== null ? String(p.renewalPriceYuan) : ''
  plannedMonths.value = p.plannedMonths
  extraFeesYuan.value = p.extraFeesYuan
}

function resetForm() {
  applyPreset('gsy99')
}

function onCycleChange() {
  if (cycle.value === 'one_time') {
    resetMode.value = 'one_time_total'
  } else if (resetMode.value === 'one_time_total') {
    resetMode.value = 'monthly_reset'
  }
}

const result = computed(() => {
  const parseOpt = (s: string): number | null => {
    const t = s.trim()
    if (!t) return null
    const n = Number(t)
    return Number.isFinite(n) ? n : null
  }
  return calculateQuote({
    listedPriceYuan: Number(listedPriceYuan.value),
    actualFirstPayYuan: null,
    cycle: cycle.value,
    discountYuan: parseOpt(discountYuan.value),
    trafficGb: parseOpt(trafficGb.value),
    resetMode: resetMode.value,
    expectedMonthlyUsageGb: parseOpt(expectedMonthlyUsageGb.value),
    trafficMultiplier: Number(trafficMultiplier.value) || 1,
    renewalPriceYuan: parseOpt(renewalPriceStr.value),
    plannedMonths: Number(plannedMonths.value) || 12,
    extraFeesYuan: Number(extraFeesYuan.value) || 0,
  })
})

async function copyReceipt() {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  const r = result.value
  const lines = [
    '【1元机场报价核算单】',
    `首期实付：¥${centsToYuanStr(r.firstPaymentCents)}`,
    `首期折合月均：${r.monthlyEquivalentCents !== null ? `¥${centsToYuanStr(r.monthlyEquivalentCents)}/月` : '一次性套餐不直接按固定月折算'}`,
    `全年预估支出：${r.annualEstimatedCents !== null ? `¥${centsToYuanStr(r.annualEstimatedCents)}` : '续费价格未知，无法推算'}`,
    `标称流量单价：${r.nominalYuanPerGb !== null ? `${r.nominalYuanPerGb.toFixed(4)} 元/GB` : '未知'}`,
    `实际使用单价：${r.actualYuanPerGb !== null ? `${r.actualYuanPerGb.toFixed(4)} 元/GB` : '未知'}`,
    `续费提示：${r.renewalNote}`,
    '来源：1元机场（1元jichang.cc）本地复算工具',
  ]
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copiedNotice.value = true
    setTimeout(() => (copiedNotice.value = false), 2200)
  } catch {
    // ignore
  }
}

function printReceipt() {
  if (typeof window !== 'undefined') window.print()
}
</script>

<template>
  <div class="qc-wrap" :class="{ 'qc-wrap--compact': compact }">
    <div v-if="loadedPlanLabel" class="qc-loaded-banner" data-testid="qc-loaded-banner">
      已自动代入对比套餐：<strong>{{ loadedPlanLabel }}</strong>（您可直接微调预计月用量、倍率或续费价实时复算）
    </div>
    <div class="qc-presets" role="group" aria-label="快速载入真实资料样例">
      <span class="qc-presets-label">快捷载入资料样例：</span>
      <button
        v-for="(item, key) in PRESETS"
        :key="key"
        type="button"
        class="qc-preset-btn"
        @click="applyPreset(key as keyof typeof PRESETS)"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="qc-grid">
      <!-- Form -->
      <div class="qc-form">
        <div class="qc-field-row">
          <div class="qc-field">
            <label for="qc-price">套餐标价（元）</label>
            <input id="qc-price" v-model.number="listedPriceYuan" type="number" min="0" step="0.01" inputmode="decimal" />
          </div>

          <div class="qc-field">
            <label for="qc-cycle">付款周期</label>
            <select id="qc-cycle" v-model="cycle" @change="onCycleChange">
              <option value="monthly">月付（1 个月）</option>
              <option value="quarterly">季付（3 个月）</option>
              <option value="semiannual">半年付（6 个月）</option>
              <option value="annual">年付（12 个月）</option>
              <option value="biennial">两年付（24 个月）</option>
              <option value="triennial">三年付（36 个月）</option>
              <option value="one_time">一次性流量包</option>
            </select>
          </div>

          <div class="qc-field">
            <label for="qc-traffic">套餐流量（GB）</label>
            <input id="qc-traffic" v-model="trafficGb" type="number" min="0" step="1" placeholder="留空表示未知" inputmode="decimal" />
          </div>

          <div class="qc-field">
            <label for="qc-reset">流量重置方式</label>
            <select id="qc-reset" v-model="resetMode">
              <option value="monthly_reset">每月重置</option>
              <option value="one_time_total">一次性总量（不按月重置）</option>
              <option value="annual_total">全年总流量（365天共享）</option>
            </select>
          </div>
        </div>

        <div class="qc-field-row">
          <div class="qc-field">
            <label for="qc-usage">预计每月实际用量（GB）</label>
            <input id="qc-usage" v-model="expectedMonthlyUsageGb" type="number" min="0" step="1" placeholder="如 50" inputmode="decimal" />
          </div>

          <div class="qc-field">
            <label for="qc-discount">已确认首期优惠减免（元，可选）</label>
            <input id="qc-discount" v-model="discountYuan" type="number" min="0" step="0.01" placeholder="未知请留空" inputmode="decimal" />
          </div>

          <div class="qc-field">
            <label for="qc-renewal">续费单期金额（元，未知请留空）</label>
            <input id="qc-renewal" v-model="renewalPriceStr" type="number" min="0" step="0.01" placeholder="留空=续费未知" inputmode="decimal" />
          </div>

          <div class="qc-field" v-if="!compact">
            <label for="qc-mult">节点流量倍率（×）</label>
            <input id="qc-mult" v-model.number="trafficMultiplier" type="number" min="0.1" max="10" step="0.1" inputmode="decimal" />
          </div>
        </div>

        <div class="qc-field-row" v-if="!compact">
          <div class="qc-field">
            <label for="qc-planned">计划使用时长（月）</label>
            <input id="qc-planned" v-model.number="plannedMonths" type="number" min="1" max="60" step="1" inputmode="numeric" />
          </div>
          <div class="qc-field">
            <label for="qc-extra">附加费用（如付费客户端，元）</label>
            <input id="qc-extra" v-model.number="extraFeesYuan" type="number" min="0" step="1" inputmode="decimal" />
          </div>
          <div class="qc-actions-inline">
            <button type="button" class="btn-secondary" style="padding: 9px 14px; font-size: 13.5px" @click="resetForm">重置</button>
            <button type="button" class="btn-secondary" style="padding: 9px 14px; font-size: 13.5px" @click="copyReceipt">
              {{ copiedNotice ? '已复制账单 ✓' : '复制核算结果' }}
            </button>
            <button type="button" class="btn-secondary" style="padding: 9px 14px; font-size: 13.5px" @click="copyShareUrl">
              {{ copiedLinkNotice ? '已复制参数链接 ✓' : '复制带参链接' }}
            </button>
            <button type="button" class="btn-secondary" style="padding: 9px 14px; font-size: 13.5px" @click="printReceipt">打印账单</button>
          </div>
        </div>
      </div>

      <!-- Receipt Output -->
      <div class="receipt-card qc-receipt" aria-live="polite">
        <div class="qc-receipt-head">
          <span class="ed-badge ed-badge--brand">消费账单核算单</span>
          <span class="qc-local-note">浏览器本地整数分运算 · 零隐私上传</span>
        </div>

        <div class="qc-kpi-row">
          <div class="qc-kpi">
            <span class="qc-kpi-label">今日首次实付</span>
            <strong class="qc-kpi-val tabular" data-testid="qc-first-pay">¥{{ centsToYuanStr(result.firstPaymentCents) }}</strong>
          </div>
          <div class="qc-kpi">
            <span class="qc-kpi-label">首期折合月均</span>
            <strong class="qc-kpi-val qc-kpi-val--brand tabular" data-testid="qc-monthly-eq">
              {{ result.monthlyEquivalentCents !== null ? `¥${centsToYuanStr(result.monthlyEquivalentCents)}/月` : '按用量核算' }}
            </strong>
          </div>
        </div>

        <div class="receipt-row">
          <span>全年预估总支出（12个月）</span>
          <strong class="tabular" data-testid="qc-annual-total">
            {{ result.annualEstimatedCents !== null ? `¥${centsToYuanStr(result.annualEstimatedCents)}` : '续费价格未知' }}
          </strong>
        </div>

        <div class="receipt-row">
          <span>标称每 GB 成本（满额基准）</span>
          <strong class="tabular" data-testid="qc-nominal-gb">
            {{ result.nominalYuanPerGb !== null ? `${result.nominalYuanPerGb.toFixed(4)} 元/GB（约 ${result.nominalFenPerGb?.toFixed(2)} 分）` : '流量未知' }}
          </strong>
        </div>

        <div class="receipt-row">
          <span>实际每 GB 使用成本</span>
          <strong class="tabular" data-testid="qc-actual-gb">
            {{ result.actualYuanPerGb !== null ? `${result.actualYuanPerGb.toFixed(4)} 元/GB（约 ${result.actualFenPerGb?.toFixed(2)} 分）` : '无法计算（用量未知或为0）' }}
          </strong>
        </div>

        <div v-if="result.oneTimeEstimatedMonths !== null" class="receipt-row">
          <span>一次性总量预计可用时长</span>
          <strong class="tabular" data-testid="qc-onetime-months">约 {{ result.oneTimeEstimatedMonths }} 个月</strong>
        </div>

        <div v-else-if="result.utilizationPercent !== null" class="receipt-row">
          <span>预计流量利用率 / 闲置折算</span>
          <strong class="tabular">
            {{ result.utilizationPercent }}%
            <span v-if="result.unusedTrafficValueCents !== null && result.unusedTrafficValueCents > 0">
              （闲置约 ¥{{ centsToYuanStr(result.unusedTrafficValueCents) }}）
            </span>
          </strong>
        </div>

        <div v-if="result.isCapacityInsufficient" class="qc-alert qc-alert--danger" data-testid="qc-capacity-alert">
          容量不足警告：预计消耗超出套餐额度；因缺少超额计费规则，本站不自动推算额外费用。
        </div>

        <div class="qc-renewal-box" data-testid="qc-renewal-note">
          <strong>续费口径：</strong>{{ result.renewalNote }}
        </div>

        <div v-if="result.checkReminders.length" class="qc-reminders">
          <p class="qc-rem-title">购前建议再核对：</p>
          <ul>
            <li v-for="rem in result.checkReminders" :key="rem">{{ rem }}</li>
          </ul>
        </div>

        <div class="qc-formula-toggle">
          <button type="button" class="qc-link-btn" @click="showFormulas = !showFormulas">
            {{ showFormulas ? '收起计算过程与公式 ▲' : '展开逐项计算过程与公式 ▼' }}
          </button>
          <a v-if="compact" href="/tools/quote-checker/" class="qc-full-link">进入完整版核算器（含倍率与打印）→</a>
        </div>

        <div v-if="showFormulas && result.formulas.length" class="qc-formulas">
          <div v-for="f in result.formulas" :key="f.label" class="qc-formula-item">
            <span class="qc-f-label">{{ f.label }}：</span>
            <code class="qc-f-expr">{{ f.expression }}</code>
            <strong class="tabular">= {{ f.value }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.qc-wrap {
  width: 100%;
}
.qc-loaded-banner {
  margin-bottom: 12px;
  padding: 9px 14px;
  background: var(--bg-apricot);
  border: 1px solid rgba(232, 70, 35, 0.3);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--ink-heading);
}
.qc-presets {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.qc-presets-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-heading);
}
.qc-preset-btn {
  border: 1px solid var(--border-strong);
  background: #FFFFFF;
  color: var(--ink-body);
  padding: 5px 11px;
  border-radius: 99px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.qc-preset-btn:hover {
  border-color: var(--brand-primary);
  color: var(--brand-deep);
  background: #FFF9F5;
}
.qc-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 24px;
  align-items: start;
}
@media (max-width: 960px) {
  .qc-grid { grid-template-columns: 1fr; }
}
.qc-form {
  background: #FFFFFF;
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.qc-field-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 560px) {
  .qc-field-row { grid-template-columns: 1fr; }
}
.qc-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.qc-field label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-heading);
}
.qc-field input,
.qc-field select {
  padding: 9px 11px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-size: 14.5px;
  color: var(--ink-heading);
  background: #FFFFFF;
  font-variant-numeric: tabular-nums;
}
.qc-actions-inline {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 4px;
}
.qc-receipt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.qc-local-note {
  font-size: 11.5px;
  color: var(--ink-muted);
}
.qc-kpi-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding-bottom: 14px;
  margin-bottom: 10px;
  border-bottom: 2px solid var(--ink-heading);
}
.qc-kpi {
  display: flex;
  flex-direction: column;
}
.qc-kpi-label {
  font-size: 12px;
  color: var(--ink-muted);
}
.qc-kpi-val {
  font-size: clamp(18px, 5vw, 24px);
  font-weight: 800;
  color: var(--ink-heading);
  line-height: 1.25;
}
.qc-kpi-val--brand {
  color: var(--brand-deep);
}
.qc-alert {
  margin-top: 10px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  font-weight: 600;
}
.qc-alert--danger {
  background: var(--status-danger-bg);
  color: var(--status-danger);
  border: 1px solid rgba(180, 35, 24, 0.25);
}
.qc-renewal-box {
  margin-top: 12px;
  padding: 9px 12px;
  background: var(--bg-warm);
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  color: var(--ink-body);
}
.qc-reminders {
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--ink-muted);
}
.qc-rem-title {
  margin: 0 0 4px;
  font-weight: 700;
  color: var(--ink-heading);
}
.qc-reminders ul {
  margin: 0;
  padding-left: 18px;
}
.qc-formula-toggle {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.qc-link-btn {
  background: none;
  border: none;
  color: var(--brand-deep);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
.qc-full-link {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-heading);
  text-decoration: underline;
}
.qc-formulas {
  margin-top: 10px;
  padding: 10px 12px;
  background: var(--bg-subtle);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
}
.qc-formula-item {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
}
.qc-f-label {
  font-weight: 700;
  color: var(--ink-heading);
}
.qc-f-expr {
  font-family: var(--font-mono);
  background: #fff;
  padding: 1px 6px;
  border-radius: 3px;
}
</style>
