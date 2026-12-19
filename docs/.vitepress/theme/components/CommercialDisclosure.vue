<script setup lang="ts">
import { SITE_CONFIG } from '../../../../data/site-config'

defineProps<{
  compact?: boolean
}>()
</script>

<template>
  <div class="disclosure-strip" role="note" aria-label="商业关系披露">
    <span class="ed-badge ed-badge--brand">商业透明披露</span>
    <span>{{ SITE_CONFIG.commercialDisclosureText }}</span>
    <a v-if="!compact" href="/commercial-disclosure/">查看完整声明</a>
  </div>
</template>
