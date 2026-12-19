<script setup lang="ts">
import { computed } from 'vue'
import { STATUS_LABELS_ZH } from '../../../../data/schema'

const props = defineProps<{
  status: string
  customLabel?: string
}>()

const label = computed(() => props.customLabel || STATUS_LABELS_ZH[props.status] || props.status)

const toneClass = computed(() => {
  if (props.status === 'verified' || props.status === 'measured' || props.status === 'approved') {
    return 'ed-badge--positive'
  }
  if (
    props.status === 'pending_verification' ||
    props.status === 'pending_human_review' ||
    props.status === 'conflict' ||
    props.status === 'limited'
  ) {
    return 'ed-badge--caution'
  }
  if (props.status === 'historical' || props.status === 'unknown' || props.status === 'not_tested') {
    return 'ed-badge--neutral'
  }
  if (props.status === 'brand' || props.status === 'featured') {
    return 'ed-badge--brand'
  }
  return 'ed-badge--neutral'
})
</script>

<template>
  <span class="ed-badge" :class="toneClass">{{ label }}</span>
</template>
