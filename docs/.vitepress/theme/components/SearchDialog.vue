<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { BRANDS, PLANS, CLIENTS, formatCentsYuan } from '../utils/data-loader'
import { CYCLE_LABELS_ZH } from '../../../../data/schema'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

interface SearchHit {
  url: string
  title: string
  excerpt: string
  category: string
  statusBadge: string
  updatedAt: string
  source: 'pagefind' | 'local'
}

const query = ref('')
const activeCategory = ref('全部')
const onlyMeasured = ref(false)
const loading = ref(false)
const pagefindReady = ref(false)
const pagefindResults = ref<SearchHit[]>([])
const inputRef = ref<HTMLInputElement | null>(null)
let pagefindApi: any = null

const CATEGORIES = ['全部', '品牌', '套餐', '价格研究', '优惠', '消费指南', '客户端', '决策工具', '知识研究']
const QUICK_QUERIES = ['1元', '一元机场', '5元', '光速云', '99元', '147', 'AMM', '年付', '流量单价', '续费', 'Clash']

const STATIC_TOPIC_DOCS = [
  { url: '/guides/one-yuan/', title: '1元机场（一元机场）真的存在吗？93条月付样本核查报告', excerpt: '核对 93 条月付报价，≤1 元为 0 条，最低记录为 5 元/月（在售待核实），拆解一元机场、一分机场、首月特价与年付折算差异。', category: '消费指南', statusBadge: '研究报告', updatedAt: '2026-12-19' },
  { url: '/prices/', title: '低价机场价格调查数据库（231条原始报价）', excerpt: '覆盖 34 家品牌、93 条月付、41 条年付、36 条一次性流量包，支持多口径筛选与核对。', category: '价格研究', statusBadge: '数据底座', updatedAt: '2026-12-19' },
  { url: '/prices/monthly/', title: '真正月付机场价格表（93条样本）', excerpt: '剔除年付折算伪装，按真实按月实付金额排列，明确区分常规、限时与历史归档。', category: '价格研究', statusBadge: '数据底座', updatedAt: '2026-12-19' },
  { url: '/prices/annual/', title: '机场年付折算与首付门槛调查（41条样本）', excerpt: '拆解 8 元/月、8.25 元/月背后的一次性实付总额（如光速云 99 元/年）与长期预付条款。', category: '价格研究', statusBadge: '数据底座', updatedAt: '2026-12-19' },
  { url: '/prices/cost-per-gb/', title: '一分机场与流量单价研究：标称单价 vs 实际成本', excerpt: '5 元 600GB 满载约 0.83 分/GB，仅用 50GB 时实际成本升至 10 分/GB；附倍率折损模型。', category: '价格研究', statusBadge: '本站复算', updatedAt: '2026-12-19' },
  { url: '/deals/coupons/', title: '机场优惠码与新人折扣核查清单（含光速云 AMM）', excerpt: '保留原始大小写优惠码，明确区分已核验折扣与未知折扣（不虚构 AMM 具体折扣比例）。', category: '优惠', statusBadge: '待核实', updatedAt: '2026-12-19' },
  { url: '/deals/renewal/', title: '新人首购优惠与续费价格差异研究', excerpt: '首月便宜但续费跳涨时全年总支出如何核算，续费价格未知时如何避免误判。', category: '优惠', statusBadge: '消费研究', updatedAt: '2026-12-19' },
  { url: '/tools/quote-checker/', title: '机场报价核算器（账单式全成本复算）', excerpt: '输入实付金额、周期、流量、倍率与续费价，本地精确计算折合月价、每GB有效成本与闲置流量支出。', category: '决策工具', statusBadge: '交互工具', updatedAt: '2026-12-19' },
  { url: '/tools/budget/', title: '低价真实性筛选器（严格预算不偷换）', excerpt: '按月预算、首付上限与周期严苛筛查，1元真正月付返回 0 条真实结果，不自动放宽预算。', category: '决策工具', statusBadge: '交互工具', updatedAt: '2026-12-19' },
  { url: '/tools/renewal/', title: '续费与优惠核查台', excerpt: '对比首期减免、长期折算模拟与常规续费成本，明确标注续费未知风险。', category: '决策工具', statusBadge: '交互工具', updatedAt: '2026-12-19' },
  { url: '/compare/', title: '机场品牌横向对比工作台（2-4家同口径比较）', excerpt: '支持同时对比 2 至 4 家品牌的月付、年付、一次性套餐、客户端支持与实测证据完整度。', category: '决策工具', statusBadge: '交互工具', updatedAt: '2026-12-19' },
  { url: '/knowledge/clients/', title: '28款第三方代理客户端大全与费用兼容百科', excerpt: '涵盖 Clash Verge Rev、Mihomo、v2rayN、Shadowrocket、sing-box 等六大平台客户端与附加费用核对。', category: '客户端', statusBadge: '知识百科', updatedAt: '2026-12-19' },
]

async function ensurePagefind() {
  if (pagefindApi || typeof window === 'undefined') return
  try {
    const pfUrl = '/pagefind/pagefind.js'
    const mod = await import(/* @vite-ignore */ pfUrl)
    await mod.init()
    pagefindApi = mod
    pagefindReady.value = true
  } catch {
    pagefindReady.value = false
  }
}

const localFallbackResults = computed<SearchHit[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const hits: SearchHit[] = []

  for (const b of BRANDS) {
    const hay = `${b.name} ${b.slug} ${b.aliases.join(' ')} ${b.researchAngle} ${b.couponCodes.join(' ')} ${b.summary}`.toLowerCase()
    if (hay.includes(q)) {
      hits.push({
        url: `/brands/${b.slug}/`,
        title: `${b.name}｜品牌价格档案与消费研究`,
        excerpt: `${b.researchAngle}。${b.summary.slice(0, 90)}…`,
        category: '品牌',
        statusBadge: b.isHistoricalArchive ? '历史归档' : b.tierLabel,
        updatedAt: '2026-12-19',
        source: 'local',
      })
    }
  }

  for (const p of PLANS) {
    const cycleLabel = CYCLE_LABELS_ZH[p.billingCycle] || p.rawCycleText
    const hay = `${p.brandName} ${p.planName} ${p.rawPriceText} ${p.rawTrafficText} ${cycleLabel} ${p.notes.join(' ')}`.toLowerCase()
    if (hay.includes(q)) {
      hits.push({
        url: `/brands/${p.brandSlug}/#pricing`,
        title: `${p.brandName} · ${p.planName}（${formatCentsYuan(p.priceCents)} / ${cycleLabel}）`,
        excerpt: `流量：${p.rawTrafficText}（${p.resetRuleRaw}）${p.monthlyEquivalentCents ? ` · 折合 ${formatCentsYuan(p.monthlyEquivalentCents)}/月` : ''}`,
        category: '套餐',
        statusBadge: p.isHistorical ? '历史归档' : p.isLimitedTime ? '限时活动' : '待核实',
        updatedAt: '2026-12-19',
        source: 'local',
      })
    }
  }

  for (const c of CLIENTS) {
    const hay = `${c.name} ${c.slug} ${c.platforms.join(' ')} ${c.researchFocus} ${c.coreSupport}`.toLowerCase()
    if (hay.includes(q)) {
      hits.push({
        url: `/knowledge/clients/#${c.slug}`,
        title: `${c.name}（${c.platforms.join(' / ')}）`,
        excerpt: `${c.researchFocus}。${c.priceModelNote}`,
        category: '客户端',
        statusBadge: '客户端百科',
        updatedAt: '2026-12-19',
        source: 'local',
      })
    }
  }

  for (const d of STATIC_TOPIC_DOCS) {
    if (`${d.title} ${d.excerpt} ${d.category}`.toLowerCase().includes(q)) {
      hits.push({ ...d, source: 'local' })
    }
  }

  return hits.slice(0, 24)
})

function inferCategoryFromUrl(url: string): string {
  if (url.includes('/brands/')) return '品牌'
  if (url.includes('/prices/')) return '价格研究'
  if (url.includes('/deals/')) return '优惠'
  if (url.includes('/guides/')) return '消费指南'
  if (url.includes('/tools/') || url.includes('/compare/')) return '决策工具'
  if (url.includes('/knowledge/clients')) return '客户端'
  return '价格研究'
}

async function runPagefindSearch() {
  const trimmed = query.value.trim()
  if (!trimmed) {
    pagefindResults.value = []
    return
  }
  await ensurePagefind()
  if (pagefindApi) {
    loading.value = true
    try {
      const filters: Record<string, string> = {}
      if (activeCategory.value !== '全部' && activeCategory.value !== '套餐') {
        filters['分类'] = activeCategory.value
      }
      if (onlyMeasured.value) {
        filters['证据'] = '含实测原图'
      }
      const opts = Object.keys(filters).length > 0 ? { filters } : undefined
      const res = await pagefindApi.search(trimmed, opts)
      const items = await Promise.all(res.results.slice(0, 14).map((r: any) => r.data()))
      pagefindResults.value = items.map((d: any) => ({
        url: d.url,
        title: d.meta?.title || d.url,
        excerpt: (d.excerpt || '').replace(/<[^>]+>/g, ''),
        category: d.meta?.category || inferCategoryFromUrl(d.url),
        statusBadge: d.meta?.evidence || '全站检索',
        updatedAt: '2026-12-19',
        source: 'pagefind' as const,
      }))
    } catch {
      pagefindResults.value = []
    } finally {
      loading.value = false
    }
  }
}

watch([query, activeCategory, onlyMeasured], () => {
  runPagefindSearch()
})

const mergedResults = computed<SearchHit[]>(() => {
  const seen = new Set<string>()
  const combined: SearchHit[] = []
  const localPool = onlyMeasured.value ? [] : localFallbackResults.value
  for (const item of [...pagefindResults.value, ...localPool]) {
    const key = `${item.url}|${item.title}`
    if (!seen.has(key)) {
      seen.add(key)
      combined.push(item)
    }
  }
  if (activeCategory.value === '全部') return combined
  return combined.filter((x) => x.category === activeCategory.value)
})

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      await nextTick()
      inputRef.value?.focus()
      ensurePagefind()
    }
  },
)

function onGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (props.open) emit('close')
  }
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <div v-if="open" class="search-backdrop" role="dialog" aria-modal="true" aria-label="1元机场全站搜索" @click.self="emit('close')">
    <div class="search-modal">
      <div class="search-head">
        <label for="site-search-input" class="sr-only">搜索品牌、套餐价格、优惠码或问题</label>
        <input
          id="site-search-input"
          ref="inputRef"
          v-model="query"
          type="search"
          class="search-input"
          placeholder="输入关键词，如：1元、5元、光速云、99元、147、AMM、年付、Clash…"
          autocomplete="off"
        />
        <button type="button" class="search-close" @click="emit('close')">Esc 关闭</button>
      </div>

      <div class="search-filters" role="tablist" aria-label="按内容类型筛选搜索结果">
        <button
          v-for="cat in CATEGORIES"
          :key="cat"
          type="button"
          class="filter-pill"
          :class="{ active: activeCategory === cat }"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
        <label class="measured-toggle">
          <input v-model="onlyMeasured" type="checkbox" />
          <span>仅看含实测原图</span>
        </label>
      </div>

      <div class="search-body">
        <div v-if="!query.trim()" class="search-empty-prompts">
          <p class="prompt-title">高频价格核查关键词：</p>
          <div class="quick-chips">
            <button
              v-for="q in QUICK_QUERIES"
              :key="q"
              type="button"
              class="quick-chip"
              @click="query = q"
            >
              {{ q }}
            </button>
          </div>
          <p class="prompt-note">
            已索引 34 家品牌档案、231 条原始报价、28 款客户端与全部消费研究专题。{{ pagefindReady ? 'Pagefind 全文索引已就绪。' : '本地结构化检索已就绪。' }}
          </p>
        </div>

        <div v-else-if="loading && mergedResults.length === 0" class="search-state">正在检索全站档案…</div>

        <div v-else-if="mergedResults.length === 0" class="search-no-result">
          <p><strong>未找到与「{{ query }}」匹配的公开记录。</strong></p>
          <p>本站不生成虚构搜索结果。您可以直接前往以下专题核查：</p>
          <div class="fallback-links">
            <a href="/prices/" @click="emit('close')">查看 231 条价格总库</a>
            <a href="/tools/quote-checker/" @click="emit('close')">用报价核算器自测</a>
            <a href="/brands/" @click="emit('close')">浏览 34 家品牌目录</a>
            <a href="/guides/one-yuan/" @click="emit('close')">1元机场真相调查</a>
          </div>
        </div>

        <ul v-else class="search-results-list">
          <li v-for="hit in mergedResults" :key="`${hit.url}-${hit.title}`" class="search-hit">
            <a :href="hit.url" class="hit-link" @click="emit('close')">
              <div class="hit-meta">
                <span class="ed-badge ed-badge--brand">{{ hit.category }}</span>
                <span class="ed-badge ed-badge--neutral">{{ hit.statusBadge }}</span>
                <span class="hit-date tabular">{{ hit.updatedAt }}</span>
              </div>
              <div class="hit-title">{{ hit.title }}</div>
              <div class="hit-excerpt">{{ hit.excerpt }}</div>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
.search-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(25, 25, 25, 0.55);
  backdrop-filter: blur(3px);
  z-index: 200;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 64px 16px 24px;
}
.search-modal {
  width: 100%;
  max-width: 720px;
  background: #FFFFFF;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-strong);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.22);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}
.search-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-hairline);
}
.search-input {
  flex: 1;
  border: none;
  font-size: 16px;
  color: var(--ink-heading);
  background: transparent;
  outline: none;
}
.search-close {
  border: 1px solid var(--border-hairline);
  background: var(--bg-warm);
  color: var(--ink-muted);
  border-radius: 4px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
}
.search-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 16px;
  background: var(--bg-warm);
  border-bottom: 1px solid var(--border-hairline);
}
.filter-pill {
  border: 1px solid var(--border-hairline);
  background: #fff;
  color: var(--ink-body);
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 12.5px;
  cursor: pointer;
}
.filter-pill.active {
  background: var(--brand-primary);
  color: #fff;
  border-color: var(--brand-primary);
  font-weight: 700;
}
.measured-toggle {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-heading);
  cursor: pointer;
}
.measured-toggle input {
  accent-color: var(--brand-primary);
}
.search-body {
  padding: 16px;
  overflow-y: auto;
}
.prompt-title {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-heading);
}
.quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.quick-chip {
  border: 1px solid var(--border-hairline);
  background: var(--bg-warm);
  color: var(--ink-heading);
  padding: 5px 12px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}
.quick-chip:hover {
  border-color: var(--brand-primary);
  color: var(--brand-deep);
}
.prompt-note {
  margin: 0;
  font-size: 12.5px;
  color: var(--ink-muted);
}
.search-results-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.search-hit {
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  transition: border-color 0.15s ease;
}
.search-hit:hover {
  border-color: var(--brand-primary);
}
.hit-link {
  display: block;
  padding: 12px 14px;
  text-decoration: none;
}
.hit-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 5px;
}
.hit-date {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--ink-muted);
}
.hit-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-heading);
  margin-bottom: 4px;
}
.hit-excerpt {
  font-size: 13px;
  color: var(--ink-muted);
  line-height: 1.5;
}
.search-no-result {
  padding: 12px 4px;
  font-size: 14px;
}
.fallback-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}
.fallback-links a {
  padding: 6px 12px;
  background: var(--bg-apricot);
  color: var(--brand-deep);
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
</style>
