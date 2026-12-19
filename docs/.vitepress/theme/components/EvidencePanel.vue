<script setup lang="ts">
import { computed, ref } from 'vue'
import { getEvidenceByBrand, EVIDENCE_ASSETS } from '../utils/data-loader'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'

const props = defineProps<{
  brandId?: string
  showAll?: boolean
}>()

const selectedId = ref<string | null>(null)

const assets = computed(() => {
  if (props.showAll) return EVIDENCE_ASSETS
  if (props.brandId) return getEvidenceByBrand(props.brandId)
  return []
})

const zoomedAsset = computed(() => assets.value.find((a) => a.id === selectedId.value) || null)
</script>

<template>
  <section class="evidence-section" aria-label="实测与解锁证据归档">
    <div v-if="assets.length === 0" class="no-evidence-box">
      <PriceEvidenceBadge status="not_tested" />
      <p>
        <strong>尚未实测：</strong>本品牌在当前资料包内暂无实测截图或流媒体检测原图。本站严禁使用随机数或模拟图片替代真实测试证据。
      </p>
    </div>

    <div v-else class="evidence-grid">
      <article v-for="ev in assets" :key="ev.id" class="evidence-card">
        <header class="ev-header">
          <div>
            <div class="ev-badges">
              <PriceEvidenceBadge status="measured" />
              <PriceEvidenceBadge :status="ev.reviewStatus" />
              <span class="ed-badge ed-badge--neutral">{{ ev.protocolDisplayed }}</span>
            </div>
            <h3 class="ev-title">{{ ev.title }}</h3>
          </div>
          <span class="ev-date tabular">{{ ev.measurementDate }}</span>
        </header>

        <div class="ev-meta-grid">
          <div><strong>测试工具：</strong>{{ ev.toolFamily }}</div>
          <div><strong>测试后端：</strong>{{ ev.backendNote }}</div>
          <div><strong>原图校验 SHA-256：</strong><code>{{ ev.originalSha256.slice(0, 12) }}</code></div>
          <div><strong>原图分辨率：</strong><span class="tabular">{{ ev.width }} × {{ ev.height }} px</span></div>
        </div>

        <figure class="ev-figure">
          <img
            :src="ev.publicPath"
            :alt="ev.altText"
            :width="ev.width"
            :height="ev.height"
            loading="lazy"
            decoding="async"
            class="ev-img"
            @click="selectedId = ev.id"
          />
          <figcaption class="ev-caption">
            {{ ev.caption }}
            <button type="button" class="ev-zoom-btn" @click="selectedId = ev.id">点击查看大图</button>
          </figcaption>
        </figure>

        <div class="ev-details">
          <div v-if="ev.observedHighlights.length" class="ev-block">
            <h4>截图客观观察摘要</h4>
            <ul>
              <li v-for="h in ev.observedHighlights" :key="h">{{ h }}</li>
            </ul>
          </div>
          <div class="ev-block ev-limits">
            <h4>证据边界与限制说明</h4>
            <ul>
              <li v-for="l in ev.limitations" :key="l">{{ l }}</li>
            </ul>
          </div>
        </div>
      </article>
    </div>

    <!-- Lightbox modal -->
    <div v-if="zoomedAsset" class="ev-lightbox" role="dialog" aria-modal="true" :aria-label="zoomedAsset.title" @click.self="selectedId = null">
      <div class="ev-lightbox-inner">
        <div class="ev-lightbox-bar">
          <strong>{{ zoomedAsset.title }}</strong>
          <button type="button" class="btn-secondary" style="padding: 4px 12px; font-size: 13px" @click="selectedId = null">关闭</button>
        </div>
        <img
          :src="zoomedAsset.publicPath"
          :alt="zoomedAsset.altText"
          :width="zoomedAsset.width"
          :height="zoomedAsset.height"
          class="ev-lightbox-img"
        />
        <p class="ev-lightbox-cap">{{ zoomedAsset.caption }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.no-evidence-box {
  padding: 18px 20px;
  background: var(--bg-warm);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-md);
}
.no-evidence-box p {
  margin: 8px 0 0;
  font-size: 14px;
  color: var(--ink-muted);
}
.evidence-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  margin: 18px 0 28px;
}
.evidence-card {
  border: 1px solid var(--border-hairline);
  border-top: 3px solid var(--ink-heading);
  border-radius: var(--radius-md);
  background: #FFFFFF;
  padding: 20px;
}
.ev-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}
.ev-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}
.ev-title {
  margin: 0 !important;
  font-size: 17px !important;
  color: var(--ink-heading);
}
.ev-date {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-muted);
  white-space: nowrap;
}
.ev-meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 6px 16px;
  padding: 10px 12px;
  background: var(--bg-warm);
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  color: var(--ink-body);
  margin-bottom: 14px;
}
.ev-figure {
  margin: 0 0 14px;
}
.ev-img {
  width: 100%;
  height: auto;
  max-height: 520px;
  object-fit: contain;
  background: #F6F4F0;
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-sm);
  cursor: zoom-in;
  display: block;
}
.ev-caption {
  margin-top: 8px;
  font-size: 12.5px;
  color: var(--ink-muted);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}
.ev-zoom-btn {
  background: none;
  border: none;
  color: var(--brand-deep);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
}
.ev-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}
.ev-block {
  background: var(--bg-warm);
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
}
.ev-block h4 {
  margin: 0 0 6px;
  font-size: 13px;
  color: var(--ink-heading);
}
.ev-block ul {
  margin: 0;
  padding-left: 18px;
}
.ev-block li {
  font-size: 12.5px;
  margin-bottom: 4px;
  color: var(--ink-body);
}
.ev-limits {
  background: #FFF9F5;
  border: 1px solid rgba(232, 70, 35, 0.16);
}
.ev-lightbox {
  position: fixed;
  inset: 0;
  background: rgba(15, 17, 21, 0.8);
  z-index: 250;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.ev-lightbox-inner {
  background: #FFFFFF;
  max-width: 1100px;
  max-height: 92vh;
  overflow: auto;
  border-radius: var(--radius-md);
  padding: 16px;
}
.ev-lightbox-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.ev-lightbox-img {
  width: 100%;
  height: auto;
  display: block;
}
.ev-lightbox-cap {
  font-size: 13px;
  color: var(--ink-muted);
  margin: 10px 0 0;
}
</style>
