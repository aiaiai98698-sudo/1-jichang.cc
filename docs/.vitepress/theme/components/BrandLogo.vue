<script setup lang="ts">
defineProps<{
  compact?: boolean
}>()
</script>

<template>
  <a href="/" class="brand-link" aria-label="1元机场 首页 (1元jichang.cc)">
    <img
      src="/brand/logo-mark.svg"
      alt="1元机场价格标签标志"
      width="36"
      height="36"
      decoding="async"
    />
    <span class="brand-text-wrap">
      <span class="brand-name">1元机场</span>
      <span v-if="!compact" class="brand-domain">1元jichang.cc</span>
    </span>
  </a>
</template>
