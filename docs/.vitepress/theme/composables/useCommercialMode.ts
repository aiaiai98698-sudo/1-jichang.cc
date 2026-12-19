import { ref, watch } from 'vue'
import { SITE_CONFIG } from '../../../../data/site-config'

const STORAGE_KEY = 'yiyuan_commercial_enabled'
const commercialEnabled = ref<boolean>(SITE_CONFIG.defaultCommercialEnabled)

let initialized = false

export function useCommercialMode() {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'false') commercialEnabled.value = false
      if (saved === 'true') commercialEnabled.value = true
    } catch {
      // ignore storage errors
    }
    watch(commercialEnabled, (val) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, val ? 'true' : 'false')
      } catch {
        // ignore
      }
    })
  }

  function toggleCommercial() {
    commercialEnabled.value = !commercialEnabled.value
  }

  function setCommercial(val: boolean) {
    commercialEnabled.value = val
  }

  return {
    commercialEnabled,
    toggleCommercial,
    setCommercial,
  }
}
