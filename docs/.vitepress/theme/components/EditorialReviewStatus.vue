<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { formatDateYmd } from '../utils/data-loader'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'

const { frontmatter } = useData()

const reviewStatus = computed(() => frontmatter.value.reviewStatus || 'pending_human_review')
const evidenceType = computed(() => frontmatter.value.evidenceType || 'user_supplied')
const dateModified = computed(() => formatDateYmd(frontmatter.value.dateModified || '2026-12-19'))
const sourceNote = computed(() => frontmatter.value.sourceNote || '基于 2026-12-09 授权资料快照与本站复算')
</script>

<template>
  <div class="review-meta-bar" role="region" aria-label="内容来源与审核状态">
    <div class="review-meta-badges">
      <PriceEvidenceBadge :status="evidenceType" />
      <PriceEvidenceBadge :status="reviewStatus" />
      <span class="meta-date tabular">更新日期：{{ dateModified }}</span>
    </div>
    <p class="meta-source-note">{{ sourceNote }}</p>
  </div>
</template>

<style scoped>
.review-meta-bar {
  margin: 0 0 22px;
  padding: 12px 16px;
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.review-meta-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.meta-date {
  font-size: 12.5px;
  color: var(--ink-muted);
  margin-left: auto;
}
.meta-source-note {
  margin: 0;
  font-size: 12.5px;
  color: var(--ink-muted);
}
</style>
