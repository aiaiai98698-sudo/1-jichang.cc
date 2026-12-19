<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useData, useRoute } from 'vitepress'
import { SITE_CONFIG } from '../../../../data/site-config'
import { useCommercialMode } from '../composables/useCommercialMode'
import MainNavigation from '../components/MainNavigation.vue'
import SearchDialog from '../components/SearchDialog.vue'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import TableOfContents from '../components/TableOfContents.vue'
import EditorialReviewStatus from '../components/EditorialReviewStatus.vue'
import ReadingProgress from '../components/ReadingProgress.vue'
import QuickJumpNav from '../components/QuickJumpNav.vue'
import MobileTocFab from '../components/MobileTocFab.vue'
import BrandLogo from '../components/BrandLogo.vue'

const { frontmatter, page, theme } = useData()
const route = useRoute()
const { commercialEnabled, toggleCommercial } = useCommercialMode()

const searchOpen = ref(false)
const isHome = computed(() => frontmatter.value.layout === 'home')
const isWide = computed(() => frontmatter.value.wide === true)
const hideReviewBar = computed(() => frontmatter.value.hideReviewBar === true || isHome.value || page.value.isNotFound)
const isPreviewBuild = computed(() => theme.value?.indexable === false || theme.value?.siteMode === 'preview')

const pagefindCategory = computed(() => {
  const p = route.path
  if (p.startsWith('/brands/')) return '品牌'
  if (p.startsWith('/prices/')) return '价格研究'
  if (p.startsWith('/deals/')) return '优惠'
  if (p.startsWith('/guides/')) return '消费指南'
  if (p.startsWith('/tools/') || p.startsWith('/compare/')) return '决策工具'
  if (p.startsWith('/knowledge/clients')) return '客户端'
  if (p.startsWith('/knowledge/') || p.startsWith('/research/')) return '知识研究'
  return '治理说明'
})

const pagefindEvidence = computed(() => {
  const ev = frontmatter.value.evidenceType
  if (ev === 'measured') return '含实测原图'
  if (ev === 'editor_calculated') return '本站复算'
  if (ev === 'historical') return '历史归档'
  return '资料核查'
})

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="site-root">
    <a href="#main-content" class="skip-link">跳至正文内容</a>

    <div v-if="isPreviewBuild" class="preview-banner" role="status" data-pagefind-ignore="all">
      当前为本地预览模式（<code>noindex, nofollow</code>），展示完整待审核数据与研究内容，未对搜索引擎开放索引。
    </div>

    <MainNavigation @open-search="searchOpen = true" />
    <ReadingProgress v-if="!isHome && !page.isNotFound" />

    <main id="main-content" tabindex="-1">
      <template v-if="page.isNotFound">
        <div class="article-shell" style="text-align: center; padding: 72px 16px;">
          <span class="ed-badge ed-badge--brand">HTTP 404</span>
          <h1 style="margin: 14px 0 10px; font-size: 32px; color: var(--ink-heading);">未找到该页面</h1>
          <p style="color: var(--ink-muted); max-width: 520px; margin: 0 auto 24px;">
            您访问的地址不存在或已迁移。本站不将失效页面软跳转回首页，请从以下核心入口继续核查价格资料：
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
            <a href="/" class="btn-primary">返回 1元机场 首页</a>
            <a href="/prices/" class="btn-secondary">价格调查总库</a>
            <a href="/tools/quote-checker/" class="btn-secondary">报价核算器</a>
            <a href="/sitemap/" class="btn-secondary">HTML 网站地图</a>
          </div>
        </div>
      </template>

      <template v-else-if="isHome">
        <Content />
      </template>

      <template v-else>
        <div class="article-shell">
          <Breadcrumbs />
          <div class="article-grid" :class="{ 'article-grid--wide': isWide }">
            <article class="ed-prose" data-pagefind-body>
              <span class="sr-only" :data-pagefind-filter="`分类:${pagefindCategory}`" :data-pagefind-meta="`category:${pagefindCategory}`">{{ pagefindCategory }}</span>
              <span class="sr-only" :data-pagefind-filter="`证据:${pagefindEvidence}`" :data-pagefind-meta="`evidence:${pagefindEvidence}`">{{ pagefindEvidence }}</span>
              <EditorialReviewStatus v-if="!hideReviewBar" />
              <QuickJumpNav v-if="!hideReviewBar" />
              <Content />
            </article>
            <TableOfContents v-if="!isWide" />
          </div>
        </div>
      </template>
    </main>

    <footer class="site-footer" data-pagefind-ignore="all">
      <div class="ed-container">
        <div class="footer-grid">
          <div>
            <BrandLogo />
            <p class="footer-brand-desc">
              <strong>{{ SITE_CONFIG.tagline }}</strong><br />
              1元机场（{{ SITE_CONFIG.displayDomain }}）是独立中文低价机场价格调查与消费决策平台。站名代表消费调查品牌，不意味着所有套餐均售 1 元。所有数据均标注来源、统计口径与核验状态。
            </p>
            <div class="commercial-switch-box">
              <label class="switch-label">
                <input
                  type="checkbox"
                  :checked="commercialEnabled"
                  @change="toggleCommercial"
                />
                <span>显示商业推广入口（关闭后仍可完整使用全部价格库、工具与研究内容）</span>
              </label>
            </div>
          </div>

          <div>
            <h2 class="footer-col-title">价格调查与工具</h2>
            <ul class="footer-links">
              <li><a href="/prices/">价格调查总库（231条）</a></li>
              <li><a href="/prices/monthly/">真正月付价格表（93条）</a></li>
              <li><a href="/prices/annual/">年付折算与首付门槛</a></li>
              <li><a href="/prices/cost-per-gb/">流量单价与使用率研究</a></li>
              <li><a href="/tools/quote-checker/">报价核算器</a></li>
              <li><a href="/tools/budget/">低价真实性筛选器</a></li>
              <li><a href="/compare/">2–4 家品牌横向对比</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-col-title">品牌与消费专题</h2>
            <ul class="footer-links">
              <li><a href="/brands/guangsuyun/">光速云旗舰消费研究（主推）</a></li>
              <li><a href="/brands/">34 家品牌档案总库</a></li>
              <li><a href="/guides/one-yuan/">1元机场真的存在吗？</a></li>
              <li><a href="/deals/coupons/">优惠码与续费核查</a></li>
              <li><a href="/research/performance/">24 份实测截图与方法论</a></li>
              <li><a href="/knowledge/clients/">28 款代理客户端知识百科</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-col-title">透明治理与联系</h2>
            <ul class="footer-links">
              <li><a href="/about/">关于 1元机场</a></li>
              <li><a href="/methodology/">价格核查与计算方法</a></li>
              <li><a href="/editorial-policy/">编辑独立性与审核流程</a></li>
              <li><a href="/commercial-disclosure/">商业合作与推广披露</a></li>
              <li><a href="/corrections/">事实纠错与更新记录</a></li>
              <li><a href="/privacy/">隐私保护说明</a></li>
              <li><a href="/sitemap/">HTML 网站地图</a></li>
              <li>
                <a :href="SITE_CONFIG.contactTelegramUrl" target="_blank" rel="noopener noreferrer">
                  联系 TG：{{ SITE_CONFIG.contactTelegramHandle }}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <div>
            © 2026 {{ SITE_CONFIG.brandName }}（{{ SITE_CONFIG.displayDomain }} / {{ SITE_CONFIG.asciiDomain }}） · 非任何机场品牌官方网站
          </div>
          <div>
            数据快照：{{ SITE_CONFIG.sourceCorpusDate }} · 站点更新：{{ SITE_CONFIG.dataSnapshotDate }}
          </div>
        </div>
      </div>
    </footer>

    <MobileTocFab v-if="!isHome && !page.isNotFound" />
    <SearchDialog :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>

<style scoped>
.footer-brand-desc {
  margin: 14px 0 16px;
  font-size: 13.5px;
  color: var(--ink-muted);
  line-height: 1.65;
}
.commercial-switch-box {
  padding: 10px 12px;
  background: #FFFFFF;
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-sm);
}
.switch-label {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12.5px;
  color: var(--ink-body);
  cursor: pointer;
}
.switch-label input {
  margin-top: 3px;
  accent-color: var(--brand-primary);
}
</style>
