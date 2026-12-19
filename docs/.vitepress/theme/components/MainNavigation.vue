<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vitepress'
import { PRIMARY_NAV } from '../../../../data/site-config'
import BrandLogo from './BrandLogo.vue'

const emit = defineEmits<{
  (e: 'open-search'): void
}>()

const route = useRoute()
const openMenuId = ref<string | null>(null)
const mobileOpen = ref(false)
const mobileExpandedId = ref<string | null>(null)
let hoverTimer: ReturnType<typeof setTimeout> | null = null
let lastHoverOpenAt = 0

const currentPath = computed(() => route.path.replace(/index\.html$/, '').replace(/\.html$/, '/'))

function isActive(link: string): boolean {
  if (link === '/') return currentPath.value === '/'
  return currentPath.value.startsWith(link)
}

function openMenu(id: string) {
  if (hoverTimer) clearTimeout(hoverTimer)
  if (openMenuId.value !== id) {
    lastHoverOpenAt = Date.now()
  }
  openMenuId.value = id
}

function scheduleCloseMenu() {
  if (hoverTimer) clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => {
    openMenuId.value = null
  }, 160)
}

function toggleMenu(id: string) {
  if (hoverTimer) clearTimeout(hoverTimer)
  if (openMenuId.value === id) {
    // If hover just opened it right before a click on the chevron, keep it open
    if (Date.now() - lastHoverOpenAt < 350) return
    openMenuId.value = null
  } else {
    openMenuId.value = id
  }
}

function closeAll() {
  openMenuId.value = null
  mobileOpen.value = false
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeAll()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header class="site-header" data-pagefind-ignore="all">
    <div class="header-inner">
      <BrandLogo />

      <nav aria-label="主导航">
        <ul class="desktop-nav">
          <li
            v-for="item in PRIMARY_NAV"
            :key="item.id"
            class="nav-item-wrap"
            @mouseenter="item.children ? openMenu(item.id) : (openMenuId = null)"
            @mouseleave="scheduleCloseMenu"
          >
            <a
              :href="item.link"
              class="nav-top-link"
              :class="{ active: isActive(item.link) }"
              :aria-current="isActive(item.link) ? 'page' : undefined"
              @click="openMenuId = null"
            >
              {{ item.title }}
            </a>

            <button
              v-if="item.children && item.children.length"
              type="button"
              class="nav-dropdown-btn"
              :aria-expanded="openMenuId === item.id"
              :aria-controls="`mega-${item.id}`"
              :aria-label="`展开${item.title}子菜单`"
              @click="toggleMenu(item.id)"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3.5 5.25L7 8.75L10.5 5.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <div
              v-if="item.children && openMenuId === item.id"
              :id="`mega-${item.id}`"
              class="mega-panel"
              :class="{ 'mega-panel--right': ['guides', 'tools', 'research'].includes(item.id) }"
              role="region"
              :aria-label="`${item.title}专题菜单`"
              @mouseenter="openMenu(item.id)"
              @mouseleave="scheduleCloseMenu"
            >
              <div class="mega-header">
                <span class="mega-title">{{ item.title }} · {{ item.description }}</span>
                <a :href="item.link" class="mega-all-link" @click="closeAll">进入栏目 →</a>
              </div>
              <div class="mega-grid">
                <a
                  v-for="sub in item.children"
                  :key="sub.link"
                  :href="sub.link"
                  class="mega-item"
                  @click="closeAll"
                >
                  <div class="mega-item-title">
                    <span>{{ sub.title }}</span>
                    <span v-if="sub.badge" class="mega-badge">{{ sub.badge }}</span>
                  </div>
                  <div class="mega-item-desc">{{ sub.description }}</div>
                </a>
              </div>
            </div>
          </li>
        </ul>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          class="search-trigger-btn"
          aria-label="打开全站搜索"
          @click="emit('open-search')"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.6" />
            <path d="M11 11L14.5 14.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <span class="search-btn-label">搜品牌/价格/优惠</span>
          <kbd class="search-kbd">⌘K</kbd>
        </button>

        <a href="/tools/quote-checker/" class="cta-header-link">核对报价</a>

        <button
          type="button"
          class="mobile-menu-btn"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-nav-drawer"
          aria-label="打开移动端菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <span>{{ mobileOpen ? '关闭' : '菜单' }}</span>
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <div v-if="mobileOpen" id="mobile-nav-drawer" class="mobile-drawer" role="dialog" aria-label="移动端导航菜单">
      <div class="mobile-drawer-inner">
        <div v-for="item in PRIMARY_NAV" :key="item.id" class="mobile-group">
          <div class="mobile-group-row">
            <a :href="item.link" class="mobile-top-link" @click="closeAll">{{ item.title }}</a>
            <button
              v-if="item.children?.length"
              type="button"
              class="mobile-expand-btn"
              :aria-expanded="mobileExpandedId === item.id"
              :aria-label="`展开或折叠${item.title}`"
              @click="mobileExpandedId = mobileExpandedId === item.id ? null : item.id"
            >
              {{ mobileExpandedId === item.id ? '收起' : '展开' }}
            </button>
          </div>
          <ul v-if="item.children?.length && mobileExpandedId === item.id" class="mobile-sub-list">
            <li v-for="sub in item.children" :key="sub.link">
              <a :href="sub.link" class="mobile-sub-link" @click="closeAll">
                <strong>{{ sub.title }}</strong>
                <span>{{ sub.description }}</span>
              </a>
            </li>
          </ul>
        </div>
        <div class="mobile-drawer-footer">
          <a href="/tools/quote-checker/" class="btn-primary" style="width: 100%" @click="closeAll">
            打开报价核算器
          </a>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.mobile-drawer {
  border-top: 1px solid var(--border-hairline);
  background: #FFFFFF;
  max-height: calc(100vh - 60px);
  overflow-y: auto;
  box-shadow: 0 20px 36px rgba(25, 25, 25, 0.14);
}
.mobile-drawer-inner {
  padding: 12px 16px 24px;
}
.mobile-group {
  border-bottom: 1px solid var(--border-hairline);
  padding: 6px 0;
}
.mobile-group-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mobile-top-link {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink-heading);
  text-decoration: none;
  padding: 8px 0;
  flex: 1;
}
.mobile-expand-btn {
  border: 1px solid var(--border-hairline);
  background: var(--bg-warm);
  color: var(--ink-body);
  font-size: 12.5px;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
}
.mobile-sub-list {
  list-style: none;
  margin: 6px 0 8px;
  padding: 0 0 0 10px;
  border-left: 2px solid var(--bg-apricot);
}
.mobile-sub-link {
  display: flex;
  flex-direction: column;
  padding: 7px 6px;
  text-decoration: none;
  color: var(--ink-body);
}
.mobile-sub-link strong {
  font-size: 14px;
  color: var(--ink-heading);
}
.mobile-sub-link span {
  font-size: 12px;
  color: var(--ink-muted);
}
.mobile-drawer-footer {
  margin-top: 16px;
}
</style>
