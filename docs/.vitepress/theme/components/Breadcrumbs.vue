<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute } from 'vitepress'

const { frontmatter, page } = useData()
const route = useRoute()

const segMap: Record<string, string> = {
  prices: '价格核查',
  deals: '优惠追踪',
  brands: '品牌档案',
  compare: '品牌比较',
  guides: '消费指南',
  tools: '决策工具',
  research: '知识研究',
  knowledge: '知识百科',
  about: '关于本站',
  methodology: '研究方法',
  'editorial-policy': '编辑准则',
  'commercial-disclosure': '商业披露',
  corrections: '事实纠错',
  privacy: '隐私说明',
  contact: '联系我们',
  sitemap: '网站地图',
}

const crumbs = computed(() => {
  const path = route.path.replace(/index\.html$/, '').replace(/\.html$/, '/')
  const parts = path.split('/').filter(Boolean)
  const list: { label: string; href: string; current: boolean }[] = [
    { label: '首页', href: '/', current: parts.length === 0 },
  ]
  let acc = ''
  parts.forEach((seg, idx) => {
    acc += `/${seg}/`
    const isLast = idx === parts.length - 1
    list.push({
      label: isLast ? frontmatter.value.breadcrumbTitle || page.value.title || segMap[seg] || seg : segMap[seg] || seg,
      href: acc,
      current: isLast,
    })
  })
  return list
})
</script>

<template>
  <nav v-if="crumbs.length > 1" aria-label="面包屑导航" class="bc-nav">
    <ol class="bc-list">
      <li v-for="(c, i) in crumbs" :key="c.href" class="bc-item">
        <span v-if="i > 0" class="bc-sep" aria-hidden="true">/</span>
        <a v-if="!c.current" :href="c.href" class="bc-link">{{ c.label }}</a>
        <span v-else aria-current="page" class="bc-current">{{ c.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.bc-nav {
  margin-bottom: 16px;
}
.bc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ink-muted);
}
.bc-sep {
  color: var(--border-strong);
  margin-right: 4px;
}
.bc-link {
  color: var(--ink-muted);
  text-decoration: none;
}
.bc-link:hover {
  color: var(--brand-deep);
  text-decoration: underline;
}
.bc-current {
  color: var(--ink-heading);
  font-weight: 600;
}
</style>
