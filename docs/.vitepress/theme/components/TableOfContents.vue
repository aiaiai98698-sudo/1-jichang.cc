<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useData, useRoute } from 'vitepress'

const { page } = useData()
const route = useRoute()

interface FlatHeading {
  level: number
  title: string
  slug: string
}

const headings = ref<FlatHeading[]>([])
const activeSlug = ref<string>('')

function collectHeadings() {
  if (typeof document === 'undefined') {
    const out: FlatHeading[] = []
    const walk = (items: any[]) => {
      for (const h of items || []) {
        if (h.level === 2 || h.level === 3) {
          out.push({ level: h.level, title: h.title, slug: h.slug })
        }
        if (h.children?.length) walk(h.children)
      }
    }
    walk((page.value.headers as any[]) || [])
    headings.value = out
    return
  }

  const els = Array.from(document.querySelectorAll('article.ed-prose h2[id], article.ed-prose h3[id]'))
  const list: FlatHeading[] = []
  for (const el of els) {
    const id = el.getAttribute('id') || ''
    const clone = el.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.header-anchor').forEach((a) => a.remove())
    const title = (clone.textContent || '').replace(/\u200B/g, '').trim()
    if (id && title) {
      list.push({
        level: el.tagName === 'H2' ? 2 : 3,
        title,
        slug: id,
      })
    }
  }
  headings.value = list
  if (list.length && !activeSlug.value) {
    activeSlug.value = list[0].slug
  }
}

function onScroll() {
  if (typeof document === 'undefined' || headings.value.length === 0) return
  const scrollY = window.scrollY + 120
  let current = headings.value[0].slug
  for (const h of headings.value) {
    const el = document.getElementById(h.slug)
    if (el && el.offsetTop <= scrollY) {
      current = h.slug
    }
  }
  activeSlug.value = current
}

onMounted(async () => {
  await nextTick()
  collectHeadings()
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})

watch(
  () => route.path,
  async () => {
    activeSlug.value = ''
    await nextTick()
    setTimeout(() => {
      collectHeadings()
      onScroll()
    }, 60)
  },
)
</script>

<template>
  <aside class="toc-aside" aria-label="文章目录与快捷工具" data-pagefind-ignore="all">
    <div v-if="headings.length >= 2" class="toc-box">
      <div class="toc-title">本页目录</div>
      <ul class="toc-list">
        <li
          v-for="h in headings"
          :key="h.slug"
          :class="[`level-${h.level}`, { active: activeSlug === h.slug }]"
        >
          <a :href="`#${h.slug}`">{{ h.title }}</a>
        </li>
      </ul>
    </div>

    <div class="sidebar-tool-card">
      <div class="stc-eyebrow">实用核查工具</div>
      <p class="stc-desc">不确定手头报价是否划算？立即用本地整数分引擎验算首付、折算与续费。</p>
      <div class="stc-links">
        <a href="/tools/quote-checker/" class="stc-btn-primary">打开报价核算器 →</a>
        <a href="/tools/budget/" class="stc-link">低价真实性筛选器</a>
        <a href="/compare/" class="stc-link">2–4 家品牌横向对比</a>
        <a href="/brands/guangsuyun/" class="stc-link">光速云旗舰消费研究</a>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.toc-box {
  border-left: 2px solid var(--border-hairline);
  padding-left: 16px;
  margin-bottom: 24px;
  max-height: calc(100vh - 340px);
  overflow-y: auto;
}
.toc-list li.active > a {
  color: var(--brand-deep);
  font-weight: 700;
}
.sidebar-tool-card {
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-top: 3px solid var(--brand-primary);
  border-radius: var(--radius-md);
  padding: 16px;
}
.stc-eyebrow {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--brand-deep);
  letter-spacing: 0.04em;
  margin-bottom: 6px;
}
.stc-desc {
  margin: 0 0 12px;
  font-size: 12.5px;
  color: var(--ink-muted);
  line-height: 1.55;
}
.stc-links {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.stc-btn-primary {
  display: block;
  text-align: center;
  background: var(--brand-primary);
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 700;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  text-decoration: none;
  margin-bottom: 4px;
}
.stc-btn-primary:hover {
  background: var(--brand-deep);
}
.stc-link {
  font-size: 12.5px;
  color: var(--ink-body);
  text-decoration: none;
  padding: 4px 0;
  border-bottom: 1px dashed var(--border-hairline);
}
.stc-link:last-child {
  border-bottom: none;
}
.stc-link:hover {
  color: var(--brand-deep);
}
</style>
