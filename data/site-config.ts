export interface NavSubItem {
  title: string
  description: string
  link: string
  badge?: string
}

export interface NavItem {
  id: string
  title: string
  link: string
  description: string
  children?: NavSubItem[]
}

export const SITE_CONFIG = {
  brandName: '1元机场',
  displayDomain: '1元jichang.cc',
  asciiDomain: 'xn--1jichang-q55m.cc',
  canonicalOrigin: 'https://xn--1jichang-q55m.cc',
  lang: 'zh-CN',
  tagline: '看懂每一笔价格，选对每一份套餐。',
  description:
    '1元机场（1元jichang.cc）是独立的中文低价机场价格调查与消费决策平台，拆解真实付款门槛、月付与年付折算、首购与续费差异、流量有效单价与低价风险。',
  featuredBrandId: 'guangsuyun',
  featuredBrandName: '光速云',
  contactTelegramHandle: '@XXFF555333',
  contactTelegramUrl: 'https://t.me/XXFF555333',
  commercialDisclosureText: '含推广链接，通过链接注册可能为本站带来佣金。',
  defaultCommercialEnabled: true,
  defaultIndexable:
    typeof process !== 'undefined' && process.env
      ? process.env.INDEXABLE !== 'false'
      : true,
  siteMode:
    typeof process !== 'undefined' && process.env && process.env.SITE_MODE === 'preview'
      ? 'preview'
      : 'production',
  palette: {
    brandPrimary: '#E84623',
    brandDeep: '#C93619',
    inkHeading: '#191919',
    inkBody: '#303237',
    inkMuted: '#667085',
    bgMain: '#FFFFFF',
    bgWarm: '#FCFAF7',
    bgApricot: '#FFF2E9',
    border: '#E8E6E3',
    positive: '#16734A',
    caution: '#A65B00',
  },
  dataSnapshotDate: '2026-12-19',
  sourceCorpusDate: '2026-12-09',
} as const

export const PRIMARY_NAV: NavItem[] = [
  {
    id: 'home',
    title: '首页',
    link: '/',
    description: '低价订阅价格调查首页、报价核算器与最新核查结论',
  },
  {
    id: 'prices',
    title: '价格核查',
    link: '/prices/',
    description: '基于 231 条原始报价与 93 条月付样本的真实付款与折算核查',
    children: [
      { title: '价格调查总库', description: '全部 231 条原始记录与多口径切换', link: '/prices/' },
      { title: '真正月付价格表', description: '93 条按月实际付款记录，拒绝年付伪装', link: '/prices/monthly/' },
      { title: '年付折算与首付门槛', description: '41 条年付记录的一次性实付总额核查', link: '/prices/annual/' },
      { title: '一次性不限时流量', description: '36 条总量套餐口径与单价分析', link: '/prices/one-time/' },
      { title: '10 元 / 20 元以下月付', description: '低预算月付样本真实清单与限制核对', link: '/prices/under-10/' },
      { title: '单位流量成本研究', description: '标称每 GB 单价与实际用量成本落差', link: '/prices/cost-per-gb/' },
      { title: '价格统计与核查口径', description: '分母、排除项、计算公式与历史记录说明', link: '/prices/methodology/' },
    ],
  },
  {
    id: 'deals',
    title: '优惠追踪',
    link: '/deals/',
    description: '优惠码、新人折扣、续费变化与活动核验状态追踪',
    children: [
      { title: '优惠追踪总览', description: '所有品牌资料记载的优惠与待核实项', link: '/deals/' },
      { title: '优惠码核查清单', description: '保留原始大小写，明确未知折扣与条件', link: '/deals/coupons/' },
      { title: '新人首购与续费差异', description: '首期减免结束后如何估算全年真实支出', link: '/deals/renewal/' },
      { title: '限时与节假日活动', description: '区分限量款与常规在售报价', link: '/deals/seasonal/' },
    ],
  },
  {
    id: 'brands',
    title: '品牌档案',
    link: '/brands/',
    description: '34 家机场品牌独立消费研究档案与实测证据留痕',
    children: [
      { title: '34 家品牌总库', description: '15 家商业推荐与 19 家其他收录完整索引', link: '/brands/' },
      { title: '光速云旗舰消费研究', description: '主推品牌万字价格、折扣与实测深度拆解', link: '/brands/guangsuyun/', badge: '主推' },
      { title: '品牌横向对比工作台', description: '同时选取 2-4 家品牌同口径对比价格与证据', link: '/compare/' },
      { title: '月付 vs 年付成本决策', description: '拆解首付现金流、预付风险与回本周期', link: '/compare/monthly-vs-annual/' },
      { title: '不限时 vs 每月重置', description: '低频与高频用户的有效流量利用率核算', link: '/compare/prepaid-vs-reset/' },
    ],
  },
  {
    id: 'guides',
    title: '消费指南',
    link: '/guides/',
    description: '围绕不同预算与使用场景的低价避坑与购前核查指南',
    children: [
      { title: '1 元机场真的存在吗？', description: '核查 93 条月付样本与低价宣传话术拆解', link: '/guides/one-yuan/' },
      { title: '低预算选购实操指南', description: '5–25 元预算区间如何设定周期与流量', link: '/guides/low-budget/' },
      { title: '首次购买防踩坑清单', description: '支付前必须逐条核对的 10 项条款', link: '/guides/first-purchase/' },
      { title: '备用机场与低频方案', description: '一年实际要花多少钱才不浪费流量', link: '/guides/backup/' },
      { title: '学生与多设备成本分析', description: '单人轻度办公与多终端共享费用拆解', link: '/guides/student/' },
      { title: '退款与长期预付风险', description: '如何阅读退款条件与识别历史异常档案', link: '/guides/refund/' },
    ],
  },
  {
    id: 'tools',
    title: '决策工具',
    link: '/tools/',
    description: '全本地零收集、整数分精确复算的消费决策工具箱',
    children: [
      { title: '报价核算器', description: '账单式拆解首付、折合月价、续费与有效单价', link: '/tools/quote-checker/', badge: '核心' },
      { title: '低价真实性筛选器', description: '按真实预算与付款周期严苛筛查，绝不偷换预算', link: '/tools/budget/' },
      { title: '续费与优惠核查台', description: '对比首购折扣、多年折算与续费未知风险', link: '/tools/renewal/' },
      { title: '流量单价与倍率计算', description: '测算未用完流量隐性成本与高倍率真实消耗', link: '/tools/cost-per-gb/' },
      { title: '套餐匹配与使用期限', description: '按月用量匹配合理周期与一次性包可用月数', link: '/tools/plan-matcher/' },
      { title: '客户端兼容性查询', description: '28 款跨平台代理软件支持与附加费用核对', link: '/tools/compatibility/' },
    ],
  },
  {
    id: 'research',
    title: '知识研究',
    link: '/research/',
    description: '价格调查报告、实测证据方法、客户端与扩展成本专题',
    children: [
      { title: '93 条月付价格调查报告', description: '完整样本分布、中位数与低价门槛发现', link: '/research/price-reports/' },
      { title: '实测截图与证据方法论', description: '18 品牌 24 份实测原图条件、异常值与局限', link: '/research/performance/' },
      { title: '客户端与系统知识百科', description: '28 款客户端与 Windows/macOS/iOS/Android 适配', link: '/knowledge/clients/' },
      { title: '协议、线路与倍率百科', description: 'IEPL/IPLC、VLESS、倍率如何影响真实账单', link: '/knowledge/protocols/' },
      { title: 'AI 与流媒体流量预算', description: 'AI 工具、短剧创作与免费资源的真实费用边界', link: '/research/ai/' },
      { title: '低价风险与避坑专题', description: '预付风险、停更与跑路界定、虚假宣传辨别', link: '/research/risk/' },
    ],
  },
]
