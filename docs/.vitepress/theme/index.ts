import type { Theme } from 'vitepress'
import Layout from './layouts/Layout.vue'
import './styles/editorial.css'

import BrandLogo from './components/BrandLogo.vue'
import PriceEvidenceBadge from './components/PriceEvidenceBadge.vue'
import CommercialDisclosure from './components/CommercialDisclosure.vue'
import AffiliateLink from './components/AffiliateLink.vue'
import EvidencePanel from './components/EvidencePanel.vue'
import QuoteCalculator from './components/QuoteCalculator.vue'
import BudgetTruthFilter from './components/BudgetTruthFilter.vue'
import RenewalCouponChecker from './components/RenewalCouponChecker.vue'
import PriceComparisonTable from './components/PriceComparisonTable.vue'
import PriceDistributionChart from './components/PriceDistributionChart.vue'
import BrandComparison from './components/BrandComparison.vue'
import PlanMatcher from './components/PlanMatcher.vue'
import ClientCompatibility from './components/ClientCompatibility.vue'
import HomeLanding from './components/HomeLanding.vue'

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('BrandLogo', BrandLogo)
    app.component('PriceEvidenceBadge', PriceEvidenceBadge)
    app.component('CommercialDisclosure', CommercialDisclosure)
    app.component('AffiliateLink', AffiliateLink)
    app.component('EvidencePanel', EvidencePanel)
    app.component('QuoteCalculator', QuoteCalculator)
    app.component('BudgetTruthFilter', BudgetTruthFilter)
    app.component('RenewalCouponChecker', RenewalCouponChecker)
    app.component('PriceComparisonTable', PriceComparisonTable)
    app.component('PriceDistributionChart', PriceDistributionChart)
    app.component('BrandComparison', BrandComparison)
    app.component('PlanMatcher', PlanMatcher)
    app.component('ClientCompatibility', ClientCompatibility)
    app.component('HomeLanding', HomeLanding)
  },
} satisfies Theme
