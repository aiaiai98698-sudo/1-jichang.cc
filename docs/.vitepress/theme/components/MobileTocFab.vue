<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()

interface HeadingItem {
  level: number
  title: string
  slug: string
}

const visible = ref(false)
const drawerOpen = ref(false)
const headings = ref<HeadingItem[]>([])

function collectHeadings() {
  if (typeof document === 'undefined') return
  const els = Array.from(document.querySelectorAll('article.ed-prose h2[id], article.ed-prose h3[id]'))
  const list: HeadingItem[] = []
  for (const el of els) {
    const id = el.getAttribute('id') || ''
    const clone = el.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.header-anchor').forEach((a) => a.remove())
    const title = (clone.textContent || '').replace(/\u200B/g, '').trim()
    if (id && title) {
      list.push({ level: el.tagName === 'H2' ? 2 : 3, title, slug: id })
    }
  }
  headings.value = list
}

function onScroll() {
  if (typeof window === 'undefined') return
  visible.value = window.scrollY > 360
}

function scrollToTop() {
  if (typeof window === 'undefined') return
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  drawerOpen.value = false
}

function jumpTo(slug: string) {
  drawerOpen.value = false
  if (typeof document === 'undefined') return
  const el = document.getElementById(slug)
  if (el) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && drawerOpen.value) drawerOpen.value = false
}

onMounted(async () => {
  await nextTick()
  collectHeadings()
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
})

watch(
  () => route.path,
  async () => {
    drawerOpen.value = false
    await nextTick()
    setTimeout(collectHeadings, 60)
  },
)
</script>

<template>
  <div v-if="visible" class="fab-cluster" data-pagefind-ignore="all">
    <button
      v-if="headings.length >= 2"
      type="button"
      class="fab-btn fab-btn--toc"
      aria-label="打开本页目录抽屉"
      :aria-expanded="drawerOpen"
      data-testid="mobile-toc-trigger"
      @click="drawerOpen = !drawerOpen"
    >
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2.5 4H13.5M2.5 8H10.5M2.5 12H12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </svg>
      <span>目录</span>
    </button>

    <button
      type="button"
      class="fab-btn fab-btn--top"
      aria-label="返回页面顶部"
      data-testid="back-to-top-btn"
      @click="scrollToTop"
    >
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span class="fab-top-label">回顶</span>
    </button>
  </div>

  <!-- Mobile / Tablet Slide-Up TOC Sheet -->
  <div
    v-if="drawerOpen"
    class="toc-sheet-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="文章章节目录"
    data-pagefind-ignore="all"
    @click.self="drawerOpen = false"
  >
    <div class="toc-sheet" data-testid="mobile-toc-sheet">
      <div class="toc-sheet-head">
        <strong>本页章节目录（{{ headings.length }} 项）</strong>
        <button type="button" class="toc-sheet-close" @click="drawerOpen = false">关闭</button>
      </div>
      <ul class="toc-sheet-list">
        <li v-for="h in headings" :key="h.slug" :class="`lvl-${h.level}`">
          <a :href="`#${h.slug}`" @click.prevent="jumpTo(h.slug)">{{ h.title }}</a>
        </li>
      </ul>
      <div class="toc-sheet-foot">
        <a href="/tools/quote-checker/" class="btn-primary" style="width: 100%; padding: 9px 14px; font-size: 13.5px;" @click="drawerOpen = false">
          打开报价核算器 →
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fab-cluster {
  position: fixed;
  right: 18px;
  bottom: 22px;
  z-index: 90;
  display: flex;
  align-items: center;
  gap: 8px;
}
.fab-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 9px 13px;
  border-radius: 99px;
  border: 1px solid var(--border-strong);
  background: rgba(255, 255, 255, 0.96);
  color: var(--ink-heading);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(25, 25, 25, 0.12);
  backdrop-filter: blur(6px);
}
.fab-btn:hover {
  border-color: var(--brand-primary);
  color: var(--brand-deep);
}
.fab-btn--toc {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
}
.fab-btn--toc:hover {
  background: var(--brand-deep);
  color: #FFFFFF;
}
@media (min-width: 1121px) {
  .fab-btn--toc {
    display: none;
  }
}
.toc-sheet-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(25, 25, 25, 0.5);
  z-index: 210;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.toc-sheet {
  width: 100%;
  max-width: 560px;
  max-height: 76vh;
  background: #FFFFFF;
  border-radius: 14px 14px 0 0;
  border-top: 3px solid var(--brand-primary);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -12px 36px rgba(0, 0, 0, 0.18);
}
.toc-sheet-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border-hairline);
  font-size: 14.5px;
  color: var(--ink-heading);
}
.toc-sheet-close {
  border: 1px solid var(--border-hairline);
  background: var(--bg-warm);
  color: var(--ink-body);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12.5px;
  cursor: pointer;
}
.toc-sheet-list {
  list-style: none;
  margin: 0;
  padding: 10px 18px;
  overflow-y: auto;
  flex: 1;
}
.toc-sheet-list li {
  border-bottom: 1px dashed var(--border-hairline);
}
.toc-sheet-list li:last-child {
  border-bottom: none;
}
.toc-sheet-list a {
  display: block;
  padding: 9px 0;
  font-size: 14px;
  color: var(--ink-heading);
  text-decoration: none;
  line-height: 1.45;
}
.toc-sheet-list li.lvl-2 a {
  font-weight: 700;
}
.toc-sheet-list li.lvl-3 a {
  padding-left: 14px;
  font-size: 13px;
  color: var(--ink-muted);
}
.toc-sheet-foot {
  padding: 12px 18px 18px;
  border-top: 1px solid var(--border-hairline);
  background: var(--bg-warm);
}
</style>
