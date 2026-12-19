<script setup lang="ts">
import { ref, computed } from 'vue'
import { CLIENTS } from '../utils/data-loader'

const osFilter = ref<string>('全部')
const search = ref<string>('')
const OS_LIST = ['全部', 'Windows', 'macOS', 'Android', 'iOS/iPadOS', 'Linux', 'OpenWrt']

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return CLIENTS.filter((c) => {
    if (osFilter.value !== '全部' && !c.platforms.includes(osFilter.value)) return false
    if (q && !`${c.name} ${c.slug} ${c.researchFocus} ${c.coreSupport}`.toLowerCase().includes(q)) return false
    return true
  })
})
</script>

<template>
  <div class="cc-wrap">
    <div class="cc-controls">
      <div class="cc-pills">
        <button
          v-for="os in OS_LIST"
          :key="os"
          type="button"
          class="cc-pill"
          :class="{ active: osFilter === os }"
          @click="osFilter = os"
        >
          {{ os }}
        </button>
      </div>
      <input
        v-model="search"
        type="search"
        class="cc-search"
        aria-label="搜索代理客户端"
        placeholder="搜索软件名或内核（如 Clash、Shadowrocket、Mihomo、sing-box）"
      />
    </div>

    <p class="cc-count">当前匹配客户端：<strong class="tabular">{{ filtered.length }}</strong> / {{ CLIENTS.length }} 款（客户端授权费与机场套餐费用相互独立）</p>

    <div class="ed-table-scroll">
      <table class="ed-table">
        <thead>
          <tr>
            <th>客户端名称</th>
            <th>覆盖平台</th>
            <th>核心关注与内核特性</th>
            <th>费用模式与附加成本提示</th>
            <th>官方参考入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filtered" :key="c.id" :id="c.slug">
            <td><strong>{{ c.name }}</strong></td>
            <td>{{ c.platforms.join(' / ') }}</td>
            <td>
              <div>{{ c.researchFocus }}</div>
              <div style="font-size: 12px; color: var(--ink-muted); margin-top: 2px;">{{ c.coreSupport }}</div>
            </td>
            <td style="font-size: 12.5px;">{{ c.priceModelNote }}</td>
            <td>
              <a v-if="c.officialUrl" :href="c.officialUrl" target="_blank" rel="noopener noreferrer">官方项目/商店 ↗</a>
              <span v-else style="color: var(--ink-muted)">待核实</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.cc-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.cc-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cc-pill {
  border: 1px solid var(--border-strong);
  background: #fff;
  padding: 5px 11px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}
.cc-pill.active {
  background: var(--ink-heading);
  color: #fff;
  border-color: var(--ink-heading);
  font-weight: 700;
}
.cc-search {
  min-width: 240px;
  padding: 7px 11px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  font-size: 13.5px;
}
.cc-count {
  font-size: 13px;
  color: var(--ink-muted);
  margin: 0 0 8px;
}
</style>
