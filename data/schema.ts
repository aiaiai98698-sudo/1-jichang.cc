export type EvidenceSourceType =
  | 'user_supplied'
  | 'vendor_reported'
  | 'editor_calculated'
  | 'third_party'
  | 'measured'
  | 'historical'

export type VerificationStatus =
  | 'verified'
  | 'measured'
  | 'pending_verification'
  | 'conflict'
  | 'historical'
  | 'unknown'
  | 'not_tested'

export type ReviewStatus =
  | 'draft'
  | 'researching'
  | 'fact_checked'
  | 'pending_human_review'
  | 'approved'
  | 'published'
  | 'needs_update'
  | 'archived'

export type BillingCycleKey =
  | 'monthly'
  | 'quarterly'
  | 'semiannual'
  | 'annual'
  | 'biennial'
  | 'triennial'
  | 'one_time'
  | 'unknown'

export const STATUS_LABELS_ZH: Record<string, string> = {
  user_supplied: '用户授权资料',
  vendor_reported: '品牌资料自述',
  editor_calculated: '本站复算结果',
  third_party: '第三方资料',
  measured: '实测截图记录',
  historical: '历史归档资料',
  verified: '已核验',
  pending_verification: '待核实当前在售',
  conflict: '资料存在差异',
  unknown: '资料未提供',
  not_tested: '尚未实测',
  pending_human_review: '待人工复核',
  approved: '已人工确认',
  published: '已发布',
  draft: '草稿',
  fact_checked: '已核对原文',
  needs_update: '待更新',
  archived: '已归档',
}

export const CYCLE_LABELS_ZH: Record<BillingCycleKey, string> = {
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  annual: '年付',
  biennial: '两年付',
  triennial: '三年付',
  one_time: '一次性付费',
  unknown: '周期未明',
}

export interface SourceProvenance {
  id: string
  entityId: string
  sourceId: string
  sourceFile: string
  sourceLineRange: string
  sourceDate: string | null
  observedAt: string
  verifiedAt: string | null
  evidenceType: EvidenceSourceType
  verificationStatus: VerificationStatus
  confidenceNote: string
  validFrom: string | null
  validUntil: string | null
  reviewStatus: ReviewStatus
  updatedAt: string
}

export interface PlanRecord {
  id: string
  brandId: string
  brandName: string
  brandSlug: string
  planName: string
  rawCycleText: string
  billingCycle: BillingCycleKey
  billingMonths: number | null // null for one-time or unknown
  currency: 'CNY' | 'USD' | 'UNKNOWN'
  rawPriceText: string
  priceCents: number | null // integer fen/cents; NEVER 0 for unknown
  monthlyEquivalentCents: number | null
  rawTrafficText: string
  trafficGb: number | null // null when missing
  resetRuleRaw: string
  isResetMonthly: boolean
  isOneTimeTotal: boolean
  isAnnualTotalTraffic: boolean
  nominalPerGbCents: number | null // integer fen * 100 (0.01 fen precision -> /10000 yuan) or yuan rounded
  nominalYuanPerGb: number | null
  isHistorical: boolean
  isLimitedTime: boolean
  isDiscountExcluded: boolean
  trafficMultiplierNote: string | null
  evidenceType: EvidenceSourceType
  verificationStatus: VerificationStatus
  sourceFile: string
  sourceLine: number
  sourceDate: string | null
  notes: string[]
}

export interface BrandRecord {
  id: string
  slug: string
  displayOrder: number
  commercialRank: number | null // 1..15 for designated recommended brands, null for other 19
  tierLabel: '第一主推' | '重点推荐' | '其他收录'
  name: string
  aliases: string[]
  isHistoricalArchive: boolean
  foundedYearNote: string | null
  researchAngle: string
  summary: string
  limitsNote: string
  networkSummary: string
  protocols: string[]
  regionsSummary: string
  clientSummary: string
  deviceLimitNote: string | null
  paymentMethods: string[]
  couponCodes: string[]
  couponNote: string | null
  refundPolicyNote: string | null
  historicalPerformanceNote: string | null
  aiStreamingNote: string | null
  comparableBrands: string[]
  affiliateUrl: string | null
  affiliateUrlsAll: string[]
  affiliateStatus: 'enabled_pending_live_check' | 'historical_disabled' | 'conflict_disabled' | 'none'
  planIds: string[]
  evidenceImageIds: string[]
  keywordsCount: number
  qaItems: { question: string; answer: string }[]
  conflicts: string[]
  sourceFile: string
  sourceLineRange: string
  sourceDate: string
  verifiedAt: string | null
  reviewStatus: ReviewStatus
}

export interface EvidenceAssetRecord {
  id: string
  brandId: string
  brandName: string
  category: 'speedtest' | 'unlock_and_speed' | 'streaming_unlock'
  title: string
  publicPath: string
  width: number
  height: number
  originalFileName: string
  originalSha256: string
  testedAt: string | null
  measurementDate: string
  measurementTimezone: string
  dateConfidence: string
  protocolDisplayed: string
  toolFamily: string
  backendNote: string
  dataStatus: 'measured'
  reviewStatus: ReviewStatus
  caption: string
  altText: string
  limitations: string[]
  observedHighlights: string[]
}

export interface ClientRecord {
  id: string
  slug: string
  name: string
  platforms: string[]
  officialUrl: string | null
  coreSupport: string
  researchFocus: string
  summary: string
  priceModelNote: string
  sourceDate: string
  sourceLineRange: string
  qaItems: { question: string; answer: string }[]
}

export interface ExtendedKnowledgeEntity {
  id: string
  category: string
  name: string
  provider: string | null
  officialUrl: string | null
  summary: string
  costOrLimitNote: string
  sourceFile: string
  sourceLineRange: string
  status: string
}
