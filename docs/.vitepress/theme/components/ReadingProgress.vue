<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

const progress = ref(0)

function updateProgress() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const doc = document.documentElement
  const scrollTop = window.scrollY || doc.scrollTop || 0
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
  progress.value = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)))
}

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('resize', updateProgress, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('resize', updateProgress)
})
</script>

<template>
  <div class="reading-progress-track" aria-hidden="true" data-pagefind-ignore="all">
    <div class="reading-progress-bar" :style="{ width: `${progress}%` }"></div>
  </div>
</template>

<style scoped>
.reading-progress-track {
  position: fixed;
  top: 68px;
  left: 0;
  width: 100%;
  height: 2.5px;
  background: transparent;
  z-index: 59;
  pointer-events: none;
}
@media (max-width: 640px) {
  .reading-progress-track {
    top: 60px;
  }
}
.reading-progress-bar {
  height: 100%;
  background: var(--brand-primary);
  transition: width 0.08s linear;
}
</style>
