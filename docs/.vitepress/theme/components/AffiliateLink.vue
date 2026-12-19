<script setup lang="ts">
import { computed } from 'vue'
import { SITE_CONFIG } from '../../../../data/site-config'
import { getAffiliateByBrand } from '../utils/data-loader'
import { useCommercialMode } from '../composables/useCommercialMode'

const props = withDefaults(
  defineProps<{
    brandId: string
    label?: string
    variant?: 'primary' | 'secondary' | 'inline'
    showDisclosure?: boolean
    placement?: string
  }>(),
  {
    variant: 'primary',
    showDisclosure: true,
    placement: 'brand_cta',
  },
)

const { commercialEnabled } = useCommercialMode()
const record = computed(() => getAffiliateByBrand(props.brandId))

const canNavigate = computed(() => {
  if (!commercialEnabled.value) return false
  if (!record.value) return false
  return record.value.enabled && Boolean(record.value.originalUrl)
})

function onTrackClick() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('yiyuan:analytics', {
        detail: {
          event: 'affiliate_clicked',
          brandId: props.brandId,
          placement: props.placement,
        },
      }),
    )
  }
}
</script>

<template>
  <div class="affiliate-box" v-if="commercialEnabled">
    <template v-if="canNavigate && record">
      <a
        :href="record.originalUrl"
        target="_blank"
        rel="nofollow sponsored noopener"
        :class="variant === 'primary' ? 'btn-primary' : variant === 'secondary' ? 'btn-secondary' : 'aff-inline-link'"
        :data-brand-id="brandId"
        data-affiliate="true"
        @click="onTrackClick"
      >
        {{ label || `前往 ${record.brandName} 注册页面` }}
        <span aria-hidden="true">↗</span>
      </a>
      <p v-if="showDisclosure" class="aff-disclosure-line">
        {{ SITE_CONFIG.commercialDisclosureText }}（来源核验状态：资料收录，注册前请于官网结算页复核实际价格与条款）
      </p>
    </template>
    <template v-else-if="record">
      <span class="ed-badge ed-badge--neutral">
        {{ record.verificationStatus === 'historical' ? '历史归档入口已暂停公开跳转' : '注册入口待核实，暂不开放直跳' }}
      </span>
    </template>
  </div>
  <div v-else class="aff-disabled-note">
    已关闭商业推广入口（纯研究阅读模式）。可在页脚随时重新开启。
  </div>
</template>

<style scoped>
.affiliate-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.aff-inline-link {
  color: var(--brand-deep);
  font-weight: 700;
  text-decoration: underline;
}
.aff-disclosure-line {
  margin: 0;
  font-size: 12.5px;
  color: var(--ink-muted);
  line-height: 1.5;
}
.aff-disabled-note {
  font-size: 12.5px;
  color: var(--ink-muted);
  padding: 6px 10px;
  background: var(--bg-subtle);
  border-radius: 4px;
}
</style>
