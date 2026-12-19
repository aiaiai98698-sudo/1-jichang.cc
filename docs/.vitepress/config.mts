import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type HeadConfig } from 'vitepress'
import { SITE_CONFIG } from '../../data/site-config'

const INDEXABLE = process.env.INDEXABLE !== 'false'
const SITE_MODE = process.env.SITE_MODE === 'preview' ? 'preview' : 'production'
const ORIGIN = SITE_CONFIG.canonicalOrigin

const verifyMetas: [string, Record<string, string>][] = []
if (process.env.SITE_VERIFY_GOOGLE) {
  verifyMetas.push(['meta', { name: 'google-site-verification', content: process.env.SITE_VERIFY_GOOGLE }])
}
if (process.env.SITE_VERIFY_BING) {
  verifyMetas.push(['meta', { name: 'msvalidate.01', content: process.env.SITE_VERIFY_BING }])
}
if (process.env.SITE_VERIFY_BAIDU) {
  verifyMetas.push(['meta', { name: 'baidu-site-verification', content: process.env.SITE_VERIFY_BAIDU }])
}
if (process.env.SITE_VERIFY_SHENMA) {
  verifyMetas.push(['meta', { name: 'shenma-site-verification', content: process.env.SITE_VERIFY_SHENMA }])
}

function toCanonicalPath(relativePath: string): string {
  if (relativePath === 'index.md') return '/'
  if (relativePath === '404.md') return '/404.html'
  const cleaned = relativePath.replace(/index\.md$/, '').replace(/\.md$/, '/')
  return '/' + cleaned.replace(/^\/+/, '')
}

function buildBreadcrumbs(canonicalPath: string, pageTitle: string) {
  const items = [{ '@type': 'ListItem', position: 1, name: '首页', item: `${ORIGIN}/` }]
  if (canonicalPath === '/' || canonicalPath === '/404.html') return items
  const segMap: Record<string, string> = {
    prices: '价格核查',
    deals: '优惠追踪',
    brands: '品牌档案',
    compare: '品牌比较',
    guides: '消费指南',
    tools: '决策工具',
    research: '知识研究',
    knowledge: '知识百科',
  }
  const parts = canonicalPath.split('/').filter(Boolean)
  let acc = ''
  parts.forEach((seg, idx) => {
    acc += `/${seg}/`
    const isLast = idx === parts.length - 1
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: isLast ? pageTitle : segMap[seg] || seg,
      item: `${ORIGIN}${acc}`,
    })
  })
  return items
}

/**
 * 从 Markdown 原文中提取可见 FAQ 章节的 ### 问题与紧随答案，
 * 确保 FAQPage JSON-LD 与可见 DOM 逐字一致（错位数 = 0）。
 */
function extractVisibleFaqsFromFile(relativePath: string): { question: string; answer: string }[] {
  try {
    const abs = path.resolve(process.cwd(), 'docs', relativePath)
    if (!fs.existsSync(abs)) return []
    const raw = fs.readFileSync(abs, 'utf8')
    const sections = raw.split(/\n(?=##\s+)/)
    const faqSection = sections.find((s) => /^##\s+.*(?:常见问题|FAQ|核查问答)/.test(s.trim()))
    if (!faqSection) return []
    const body = faqSection.replace(/^##\s+[^\n]+\n/, '')
    const items = body.split(/\n(?=###\s+)/)
    return items
      .filter((blk) => blk.trim().startsWith('### '))
      .map((blk) => {
        const lines = blk.trim().split(/\r?\n/)
        const question = lines[0]
          .replace(/^###\s+/, '')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/`/g, '')
          .replace(/\*\*/g, '')
          .trim()
        const answer = lines
          .slice(1)
          .join(' ')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/[`*_>#]/g, '')
          .replace(/\s+/g, ' ')
          .trim()
        return { question, answer }
      })
      .filter((x) => x.question && x.answer)
  } catch {
    return []
  }
}

export default defineConfig({
  lang: 'zh-CN',
  title: SITE_CONFIG.brandName,
  titleTemplate: ':title｜1元机场',
  description: SITE_CONFIG.description,
  cleanUrls: false,
  lastUpdated: false,
  appearance: false,
  metaChunk: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: '1元机场（1元jichang.cc）RSS 订阅', href: `${ORIGIN}/rss.xml` }],
    ['meta', { name: 'theme-color', content: '#E84623' }],
    ['meta', { property: 'og:site_name', content: `${SITE_CONFIG.brandName}（${SITE_CONFIG.displayDomain}）` }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ...verifyMetas,
  ],

  markdown: {
    linkify: false,
    headers: {
      level: [2, 3],
    },
    config: (md) => {
      const defaultRender =
        md.renderer.rules.link_open ||
        function (tokens, idx, options, _env, self) {
          return self.renderToken(tokens, idx, options)
        }
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const href = tokens[idx].attrGet('href') || ''
        if (/^https?:\/\//i.test(href) && !href.startsWith(ORIGIN)) {
          tokens[idx].attrSet('target', '_blank')
          const existingRel = tokens[idx].attrGet('rel') || ''
          if (!existingRel.includes('sponsored')) {
            tokens[idx].attrSet('rel', 'noopener noreferrer')
          }
        }
        return defaultRender(tokens, idx, options, env, self)
      }

      // Auto-wrap all Markdown tables in responsive scroll containers
      const origTableOpen =
        md.renderer.rules.table_open ||
        function (tokens, idx, options, _env, self) {
          return self.renderToken(tokens, idx, options)
        }
      const origTableClose =
        md.renderer.rules.table_close ||
        function (tokens, idx, options, _env, self) {
          return self.renderToken(tokens, idx, options)
        }
      md.renderer.rules.table_open = (tokens, idx, options, env, self) =>
        `<div class="ed-table-scroll">${origTableOpen(tokens, idx, options, env, self)}`
      md.renderer.rules.table_close = (tokens, idx, options, env, self) =>
        `${origTableClose(tokens, idx, options, env, self)}</div>`
    },
  },

  themeConfig: {
    siteTitle: SITE_CONFIG.brandName,
    indexable: INDEXABLE,
    siteMode: SITE_MODE,
  } as any,

  transformHead({ pageData }) {
    const fm = pageData.frontmatter || {}
    const canonicalPath = toCanonicalPath(pageData.relativePath)
    const canonicalUrl = `${ORIGIN}${canonicalPath}`
    const isNoIndexPage =
      !INDEXABLE ||
      pageData.relativePath === '404.md' ||
      canonicalPath === '/search/' ||
      fm.noindex === true

    const toYmd = (val: unknown, fallback = '2026-12-19'): string => {
      if (!val) return fallback
      if (val instanceof Date && !Number.isNaN(val.getTime())) return val.toISOString().slice(0, 10)
      const m = String(val).match(/(\d{4}-\d{2}-\d{2})/)
      return m ? m[1] : fallback
    }
    const pageTitle = fm.seoTitle || pageData.title || SITE_CONFIG.brandName
    const pageDesc = fm.description || pageData.description || SITE_CONFIG.description
    const datePublished = toYmd(fm.datePublished, '2026-12-19')
    const dateModified = toYmd(fm.dateModified, '2026-12-19')
    const schemaType = fm.schemaType || (canonicalPath === '/' ? 'WebPage' : 'Article')

    const heads: HeadConfig[] = [
      ['meta', { name: 'robots', content: isNoIndexPage ? 'noindex, nofollow' : 'index, follow' }],
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:type', content: canonicalPath === '/' ? 'website' : 'article' }],
      ['meta', { property: 'og:image', content: `${ORIGIN}/brand/og-cover.png` }],
      ['meta', { name: 'twitter:title', content: pageTitle }],
      ['meta', { name: 'twitter:description', content: pageDesc }],
      ['meta', { name: 'twitter:image', content: `${ORIGIN}/brand/og-cover.png` }],
    ]

    if (canonicalPath === '/') {
      heads.push([
        'link',
        { rel: 'preload', as: 'image', href: '/brand/hero-price-tag.webp', type: 'image/webp' },
      ])
    }

    // Build Schema.org @graph
    const graph: any[] = [
      {
        '@type': 'Organization',
        '@id': `${ORIGIN}/#organization`,
        name: SITE_CONFIG.brandName,
        alternateName: SITE_CONFIG.displayDomain,
        url: `${ORIGIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${ORIGIN}/brand/logo-mark.svg`,
          width: 40,
          height: 40,
        },
        sameAs: [SITE_CONFIG.contactTelegramUrl],
      },
      {
        '@type': 'WebSite',
        '@id': `${ORIGIN}/#website`,
        url: `${ORIGIN}/`,
        name: SITE_CONFIG.brandName,
        alternateName: SITE_CONFIG.displayDomain,
        inLanguage: 'zh-CN',
        publisher: { '@id': `${ORIGIN}/#organization` },
      },
    ]

    if (pageData.relativePath !== '404.md') {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: buildBreadcrumbs(canonicalPath, pageData.title || SITE_CONFIG.brandName),
      })

      const pageNode: any = {
        '@type': schemaType,
        '@id': `${canonicalUrl}#main`,
        url: canonicalUrl,
        name: pageTitle,
        headline: pageTitle,
        description: pageDesc,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': `${ORIGIN}/#website` },
        breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
        datePublished,
        dateModified,
      }
      if (schemaType === 'Article' || schemaType === 'TechArticle') {
        pageNode.author = { '@id': `${ORIGIN}/#organization` }
        pageNode.publisher = { '@id': `${ORIGIN}/#organization` }
        pageNode.mainEntityOfPage = canonicalUrl
      }
      if (schemaType === 'WebApplication') {
        pageNode.applicationCategory = 'FinanceApplication'
        pageNode.operatingSystem = 'Web'
        pageNode.offers = { '@type': 'Offer', price: '0', priceCurrency: 'CNY' }
      }
      graph.push(pageNode)

      const faqs = extractVisibleFaqsFromFile(pageData.relativePath)
      if (faqs.length > 0 && !isNoIndexPage) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        })
      }
    }

    heads.push([
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
    ])

    return heads
  },

  vite: {
    define: {
      __SITE_INDEXABLE__: JSON.stringify(INDEXABLE),
      __SITE_MODE__: JSON.stringify(SITE_MODE),
    },
    resolve: {
      alias: {
        '@data': path.resolve(process.cwd(), 'data'),
      },
    },
  },
})
