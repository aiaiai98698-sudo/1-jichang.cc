import brandsRaw from '../../../../data/brands/brands.json'
import gsySpecialRaw from '../../../../data/brands/guangsuyun-special.json'
import plansRaw from '../../../../data/plans/plans.json'
import snapshotRaw from '../../../../data/price-snapshots/snapshot-2026-12-09.json'
import promotionsRaw from '../../../../data/promotions/promotions.json'
import clientsRaw from '../../../../data/clients/clients.json'
import affiliateLinksRaw from '../../../../data/affiliate/links.json'
import evidenceAssetsRaw from '../../../../data/evidence/evidence-assets.json'
import protocolsRaw from '../../../../data/protocols/protocols.json'
import regionsRaw from '../../../../data/regions/regions.json'
import riskTaxonomyRaw from '../../../../data/risk-events/risk-taxonomy.json'
import aiToolsRaw from '../../../../data/entities/ai-tools.json'
import freeResourcesRaw from '../../../../data/entities/free-resources.json'
import shortDramaRaw from '../../../../data/entities/ai-short-drama.json'
import idnaCheckRaw from '../../../../data/entities/idna-check.json'

import type { BrandRecord, PlanRecord, EvidenceAssetRecord, ClientRecord } from '../../../../data/schema'

export const BRANDS = brandsRaw as BrandRecord[]
export const GUANGSUYUN_SPECIAL = gsySpecialRaw
export const PLANS = plansRaw as PlanRecord[]
export const PRICE_SNAPSHOT = snapshotRaw
export const PROMOTIONS = promotionsRaw
export const CLIENTS = clientsRaw as ClientRecord[]
export const AFFILIATE_LINKS = affiliateLinksRaw
export const EVIDENCE_ASSETS = evidenceAssetsRaw as EvidenceAssetRecord[]
export const PROTOCOLS = protocolsRaw
export const REGIONS = regionsRaw
export const RISK_TAXONOMY = riskTaxonomyRaw
export const AI_TOOLS = aiToolsRaw
export const FREE_RESOURCES = freeResourcesRaw
export const SHORT_DRAMA_TOOLS = shortDramaRaw
export const IDNA_CHECK = idnaCheckRaw

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return BRANDS.find((b) => b.slug === slug)
}

export function getPlansByBrand(brandId: string): PlanRecord[] {
  return PLANS.filter((p) => p.brandId === brandId)
}

export function getEvidenceByBrand(brandId: string): EvidenceAssetRecord[] {
  return EVIDENCE_ASSETS.filter((e) => e.brandId === brandId)
}

export function getAffiliateByBrand(brandId: string) {
  return AFFILIATE_LINKS.find((a) => a.brandId === brandId) || null
}

export function formatDateYmd(dateStr: string | null | undefined): string {
  if (!dateStr) return '待核实'
  const m = String(dateStr).match(/(\d{4}-\d{2}-\d{2})/)
  return m ? m[1] : String(dateStr)
}

export function formatCentsYuan(cents: number | null | undefined): string {
  if (cents === null || cents === undefined || !Number.isFinite(cents)) return '资料缺失'
  const val = cents / 100
  return Number.isInteger(val) ? `¥${val}` : `¥${val.toFixed(2)}`
}
