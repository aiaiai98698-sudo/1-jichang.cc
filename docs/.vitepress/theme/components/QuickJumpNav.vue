<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()

interface H2Item {
  title: string
  slug: string
}

const h2Headers = ref<H2Item[]>([])

function collectH2() {
  if (typeof document === 'undefined') return
  const els = Array.from(document.querySelectorAll('article.ed-prose h2[id]'))
  const list: H2Item[] = []
  for (const el of els) {
    const id = el.getAttribute('id') || ''
    const clone = el.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.header-anchor').forEach((a) => a.remove())
    const title = (clone.textContent || '').replace(/\u200B/g, '').trim()
    if (id && title) {
      list.push({ title, slug: id })
    }
  }
  h2Headers.value = list
}

onMounted(async () => {
  await nextTick()
  collectH2()
})

watch(
  () => route.path,
  async () => {
    await nextTick()
    setTimeout(collectH2, 60)
  },
)
</script>

<template>
  <nav v-if="h2Headers.length >= 4" class="quick-jump-bar" aria-label="本页章节快速跳转" data-pagefind-ignore="all">
    <span class="qjb-label">章节速览</span>
    <div class="qjb-links">
      <a v-for="h in h2Headers" :key="h.slug" :href="`#${h.slug}`" class="qjb-pill">{{ h.title }}</a>
    </div>
  </nav>
</template>

<style scoped>
.quick-jump-bar {
  margin: 0 0 24px;
  padding: 12px 14px;
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  display: flex;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
}
.qjb-label {
  font-size: 12px;
  font-weight: 800;
  color: var(--brand-deep);
  background: var(--bg-apricot);
  padding: 3px 8px;
  border-radius: 3px;
  white-space: nowrap;
  margin-top: 2px;
}
.qjb-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  flex: 1;
}
.qjb-pill {
  font-size: 12.5px;
  color: var(--ink-body) !important;
  text-decoration: none !important;
  background: #FFFFFF;
  border: 1px solid var(--border-hairline);
  padding: 3px 10px;
  border-radius: 99px;
  line-height: 1.45;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.qjb-pill:hover {
  border-color: var(--brand-primary);
  color: var(--brand-deep) !important;
}
</style>
