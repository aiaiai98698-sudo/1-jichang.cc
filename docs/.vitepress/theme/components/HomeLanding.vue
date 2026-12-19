<script setup lang="ts">
import { computed } from 'vue'
import { BRANDS, PRICE_SNAPSHOT, EVIDENCE_ASSETS, PROMOTIONS, getPlansByBrand, formatCentsYuan } from '../utils/data-loader'
import QuoteCalculator from './QuoteCalculator.vue'
import PriceComparisonTable from './PriceComparisonTable.vue'
import PriceDistributionChart from './PriceDistributionChart.vue'
import PriceEvidenceBadge from './PriceEvidenceBadge.vue'
import AffiliateLink from './AffiliateLink.vue'
import CommercialDisclosure from './CommercialDisclosure.vue'

const recommendedBrands = computed(() => BRANDS.filter((b) => b.commercialRank !== null))
const gsyPlans = computed(() => getPlansByBrand('guangsuyun'))

const INVESTIGATIONS = [
  {
    eyebrow: '焦点深度研究 · 01',
    title: '光速云年付，首笔到底要付多少？',
    summary: '把“8.25 元/月”还原成 99 元一次性年付现金流，核对 69GB/月重置边界、不打折条款、25 元月付极速版与 147 元 247GB 一次性档的真实成本分水岭。',
    href: '/brands/guangsuyun/',
    meta: '旗舰万字研究 · 含 6 份实测与流媒体截图',
    featured: true,
  },
  {
    eyebrow: '消费核查 · 02',
    title: '首月优惠，第二个月怎么算？',
    summary: '拆解新人首月特价与常规续费差额，演示当续费价未知时为何不能用首月价估算全年支出。',
    href: '/deals/renewal/',
    meta: '优惠与续费专题',
    featured: false,
  },
  {
    eyebrow: '口径对比 · 03',
    title: '5 元月付和年付折合 5 元有哪些区别？',
    summary: '同样标榜“每月 5 元”，一个是今日仅付 5 元随时停用，一个是今日预付 60 元承担全年风险。',
    href: '/compare/monthly-vs-annual/',
    meta: '周期决策研究',
    featured: false,
  },
  {
    eyebrow: '样本报告 · 04',
    title: '资料里的 93 条月付报价能发现什么？',
    summary: '≤1 元为 0 条，≤5 元为 1 条，≤15 元剔除历史与节假日限时后仅剩 3 条记录、涉及 2 家品牌。',
    href: '/research/price-reports/',
    meta: '价格调查报告',
    featured: false,
  },
  {
    eyebrow: '单价陷阱 · 05',
    title: '低价套餐的流量单价为什么容易误读？',
    summary: '5 元 600GB 满额仅 0.83 分/GB，但月用 50GB 时有效成本飙升 12 倍至 10 分/GB。',
    href: '/prices/cost-per-gb/',
    meta: '成本模型研究',
    featured: false,
  },
]
</script>

<template>
  <div class="home-page" data-pagefind-body>
    <!-- 1. Editorial Hero -->
    <section class="hero-band">
      <div class="ed-container hero-grid">
        <div class="hero-copy">
          <div class="ed-eyebrow">
            <span class="hero-dot" aria-hidden="true"></span>
            低价订阅调查 · 1元jichang.cc
          </div>
          <h1 class="hero-h1">
            1元机场，<br />
            真的只付<span class="hero-accent">1元</span>吗？
          </h1>
          <p class="hero-sub">拆开首付、折算和续费，读懂每一笔报价。</p>

          <div class="hero-actions">
            <a href="#home-calculator" class="btn-primary">核对一笔报价</a>
            <a href="/guides/one-yuan/" class="btn-secondary">查看价格调查</a>
          </div>

          <div class="answer-box hero-answer" data-testid="hero-direct-answer">
            <div class="answer-box-eyebrow">统计核查直接结论（动态源于 2026-12-09 资料库）</div>
            <p class="hero-answer-text">{{ PRICE_SNAPSHOT.heroDirectAnswer }}</p>
            <div class="hero-stat-strip tabular">
              <span><strong>{{ PRICE_SNAPSHOT.totalBrands }}</strong> 家品牌档案</span>
              <span><strong>{{ PRICE_SNAPSHOT.totalRawPriceRows }}</strong> 条原始报价</span>
              <span><strong>{{ PRICE_SNAPSHOT.monthlyStats.totalMonthlyRows }}</strong> 条月付样本</span>
              <span><strong>{{ PRICE_SNAPSHOT.monthlyStats.le1Yuan }}</strong> 条 ≤1元月付</span>
            </div>
          </div>
        </div>

        <figure class="hero-visual">
          <img
            src="/brand/hero-price-tag.webp"
            alt="朱砂红色纸质价格标签配立体白色人民币符号、编织红绳、微卷空白账单与金属硬币的静物摄影"
            width="1152"
            height="864"
            fetchpriority="high"
            decoding="async"
            class="hero-img"
          />
          <figcaption class="hero-figcap">
            1元机场为独立消费调查品牌名称，并非宣称所有套餐均售 1 元。
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- 2. Full-Width Apricot Horizontal Quote Calculator -->
    <section id="home-calculator" class="ed-section ed-section--apricot">
      <div class="ed-container">
        <div class="ed-eyebrow">原创旗舰工具 · 01</div>
        <h2 class="ed-section-title">先算账，再下单：横向报价核算器</h2>
        <p class="ed-section-sub">
          输入标价、付款周期、流量与预计月用量，立即拆解今日首次实付、折合月均价、续费变化、每 GB 有效单价与闲置流量成本。
        </p>
        <QuoteCalculator :compact="true" initial-preset="gsy99" />
      </div>
    </section>

    <!-- 3. Magazine-Style Asymmetric Price Investigations -->
    <section class="ed-section">
      <div class="ed-container">
        <div class="section-header-row">
          <div>
            <div class="ed-eyebrow">深度消费调查</div>
            <h2 class="ed-section-title">价格调查精选专题</h2>
          </div>
          <a href="/research/price-reports/" class="section-more-link">查看全部调查报告 →</a>
        </div>

        <div class="inv-grid">
          <article class="inv-lead">
            <span class="ed-badge ed-badge--brand">{{ INVESTIGATIONS[0].eyebrow }}</span>
            <h3>
              <a :href="INVESTIGATIONS[0].href">{{ INVESTIGATIONS[0].title }}</a>
            </h3>
            <p>{{ INVESTIGATIONS[0].summary }}</p>
            <div class="inv-lead-metrics tabular">
              <div>
                <span>轻量版年付实付</span>
                <strong>¥99 / 年</strong>
                <small>折合 ¥8.25/月 · 69GB/月</small>
              </div>
              <div>
                <span>极速版真正月付</span>
                <strong>¥25 / 月</strong>
                <small>168GB/月 · 标称 ¥0.1488/GB</small>
              </div>
              <div>
                <span>斯诺克一次性包</span>
                <strong>¥147</strong>
                <small>247GB 总量（非每月重置）</small>
              </div>
            </div>
            <a :href="INVESTIGATIONS[0].href" class="btn-primary" style="margin-top: 18px;">阅读光速云完整消费分析 →</a>
          </article>

          <div class="inv-list">
            <article v-for="item in INVESTIGATIONS.slice(1)" :key="item.href" class="inv-row">
              <div class="inv-row-meta">{{ item.eyebrow }} · {{ item.meta }}</div>
              <h3><a :href="item.href">{{ item.title }}</a></h3>
              <p>{{ item.summary }}</p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Price Database + Distribution Chart -->
    <section class="ed-section ed-section--warm">
      <div class="ed-container">
        <div class="section-header-row">
          <div>
            <div class="ed-eyebrow">统一价格调查数据底座</div>
            <h2 class="ed-section-title">按付款周期分口径核查 231 条原始报价</h2>
            <p class="ed-section-sub">
              严格隔离真正月付、年付折算、一次性总量与历史归档；客观价格排序绝不掺杂商业推荐权重。
            </p>
          </div>
          <a href="/prices/" class="btn-secondary">进入完整 231 条价格库</a>
        </div>

        <PriceDistributionChart mode="monthly_histogram" />
        <PriceComparisonTable default-scope="under_15" :show-controls="true" />
      </div>
    </section>

    <!-- 5. Flagship Brand Module: Guangsuyun (Commercial Separation!) -->
    <section class="ed-section">
      <div class="ed-container">
        <div class="flagship-shell">
          <div class="flagship-main">
            <div class="flagship-badges">
              <span class="ed-badge ed-badge--brand">本站第一主推品牌</span>
              <PriceEvidenceBadge status="measured" custom-label="含 6 份实测与解锁原图" />
              <PriceEvidenceBadge status="conflict" custom-label="跨文件 4档/7档 已标注" />
            </div>
            <h2 class="ed-section-title" style="margin-top: 10px;">光速云：消费账单与证据专题研究</h2>
            <p class="flagship-intro">
              光速云为本站指定商业推荐主推品牌（<strong>非 1 元月付机场</strong>）。品牌资料记载自 2020 年运营，支持支付宝/微信/USDT 与 Clash/Shadowrocket/自研客户端。专档覆盖 99 元/年轻量版、25 元/月极速版、147 元 247GB 一次性套餐及 680 元定制版，母档案另含 34/68/138 元三档月付记录。
            </p>

            <div class="ed-table-scroll" style="margin: 16px 0;">
              <table class="ed-table">
                <thead>
                  <tr>
                    <th>光速云套餐</th>
                    <th>周期</th>
                    <th class="num">首期实付</th>
                    <th class="num">折合月价</th>
                    <th>流量与重置</th>
                    <th>折扣与口径备注</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in gsyPlans" :key="p.id">
                    <td><strong>{{ p.planName }}</strong></td>
                    <td>{{ p.rawCycleText }}</td>
                    <td class="num"><strong>{{ formatCentsYuan(p.priceCents) }}</strong></td>
                    <td class="num">{{ p.monthlyEquivalentCents ? `${formatCentsYuan(p.monthlyEquivalentCents)}/月` : '一次性总量' }}</td>
                    <td>{{ p.rawTrafficText }}（{{ p.resetRuleRaw }}）</td>
                    <td style="font-size: 12px; color: var(--ink-muted)">
                      {{ p.isDiscountExcluded ? '专档注明不打折' : p.planName.includes('极速') ? '资料称支持长周期折扣（待核实）' : '在售与条件待核实' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="flagship-actions">
              <AffiliateLink brand-id="guangsuyun" label="查看光速云套餐与注册页面" placement="home_flagship" />
              <a href="/brands/guangsuyun/" class="btn-secondary">阅读万字消费分析与 6 份实测图</a>
            </div>
          </div>

          <aside class="flagship-side">
            <h3>购前必须知晓的 4 条边界</h3>
            <ul>
              <li><strong>非 1 元月付：</strong>8.25 元/月系 99 元年付折算，今日实付仍为 99 元，且该档不打折。</li>
              <li><strong>147 元非每月重置：</strong>247GB 为一次性总量，“永久”属品牌原始描述，不构成永久存续承诺。</li>
              <li><strong>优惠码 AMM 折扣未知：</strong>资料标注新人优惠券，具体折扣比例与适用档位需在结算页核实。</li>
              <li><strong>AI 解锁存在节点分化：</strong>2026-08-19 实测切片中 Gemini 仅新加坡/土耳其/马来西亚解锁，香港 OpenAI 为“仅APP”。</li>
            </ul>
            <div style="margin-top: 14px;">
              <CommercialDisclosure :compact="true" />
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- 6. Decision Tools Workbench -->
    <section class="ed-section ed-section--warm">
      <div class="ed-container">
        <div class="ed-eyebrow">独立消费决策工具箱</div>
        <h2 class="ed-section-title">无需注册，全本地复算的 6 项核查工具</h2>
        <p class="ed-section-sub">不收集您的订阅链接、账号密码或支付信息，所有运算均在当前浏览器本地执行。</p>

        <div class="tools-grid">
          <a href="/tools/quote-checker/" class="tool-entry">
            <span class="tool-num tabular">01</span>
            <h3>报价核算器</h3>
            <p>账单式拆解首付、折合月价、续费差额、有效每 GB 成本与闲置流量支出。</p>
          </a>
          <a href="/tools/budget/" class="tool-entry">
            <span class="tool-num tabular">02</span>
            <h3>低价真实性筛选器</h3>
            <p>按真正月付、首付上限与流量需求严苛筛查，1 元预算绝不偷换展示 10 元套餐。</p>
          </a>
          <a href="/tools/renewal/" class="tool-entry">
            <span class="tool-num tabular">03</span>
            <h3>续费与优惠核查台</h3>
            <p>测算首月特价结束后的全年总支出，查验优惠码真实折扣状态与长周期折扣模拟。</p>
          </a>
          <a href="/compare/" class="tool-entry">
            <span class="tool-num tabular">04</span>
            <h3>2–4 家品牌横向对比</h3>
            <p>从 34 家品牌中任选 2 至 4 家，并排对比价格、客户端限制与实测证据完整度。</p>
          </a>
          <a href="/tools/plan-matcher/" class="tool-entry">
            <span class="tool-num tabular">05</span>
            <h3>套餐匹配与可用期限</h3>
            <p>按预计月流量与节点倍率反算每 GB 真实成本及一次性流量包可用月数。</p>
          </a>
          <a href="/tools/compatibility/" class="tool-entry">
            <span class="tool-num tabular">06</span>
            <h3>28 款客户端兼容查询</h3>
            <p>按 Windows/macOS/iOS/Android/Linux/OpenWrt 核查软件与付费授权附加成本。</p>
          </a>
        </div>
      </div>
    </section>

    <!-- 7. Commercial Recommended 15 Brands Directory (Clearly Separated) -->
    <section class="ed-section">
      <div class="ed-container">
        <div class="section-header-row">
          <div>
            <div class="ed-eyebrow">34 家品牌数据库 · 指定商业推荐展示区</div>
            <h2 class="ed-section-title">15 家商业推荐品牌顺序索引</h2>
            <p class="ed-section-sub">
              以下按指定商业推荐顺序展示，与客观价格表完全分离；另有 19 家其他收录与历史档案品牌见<a href="/brands/">完整 34 家品牌目录</a>。
            </p>
          </div>
          <CommercialDisclosure :compact="true" />
        </div>

        <div class="brand-roster">
          <a
            v-for="b in recommendedBrands"
            :key="b.slug"
            :href="`/brands/${b.slug}/`"
            class="roster-item"
            :class="{ 'roster-item--featured': b.commercialRank === 1 }"
          >
            <div class="roster-top">
              <span class="roster-rank tabular">{{ String(b.commercialRank).padStart(2, '0') }}</span>
              <strong>{{ b.name }}</strong>
              <span v-if="b.evidenceImageIds.length" class="ed-badge ed-badge--positive" style="margin-left: auto; font-size: 11px;">
                {{ b.evidenceImageIds.length }}图实测
              </span>
            </div>
            <div class="roster-angle">{{ b.researchAngle }}</div>
          </a>
        </div>
      </div>
    </section>

    <!-- 8. Deals, Guides & Trust -->
    <section class="ed-section ed-section--warm">
      <div class="ed-container three-col-editorial">
        <div>
          <div class="ed-eyebrow">优惠与续费追踪</div>
          <h3>当前登记的优惠线索</h3>
          <p class="col-desc">仅记录资料有据可查的优惠码与活动，共登记 {{ PROMOTIONS.length }} 条线索，均标注核验状态。</p>
          <ul class="clean-list">
            <li><a href="/deals/coupons/">光速云新人优惠码 <code>AMM</code>（折扣与范围待核实）</a></li>
            <li><a href="/deals/seasonal/">唯兔云节假日限时 14.9 元/月与 79.9 元限量年付</a></li>
            <li><a href="/deals/renewal/">首月优惠结束后第二个月续费成本测算</a></li>
          </ul>
          <a href="/deals/" class="section-more-link">进入优惠追踪中心 →</a>
        </div>

        <div>
          <div class="ed-eyebrow">消费指南与避坑</div>
          <h3>不同预算与场景怎么选</h3>
          <p class="col-desc">所有技术、客户端、流媒体与 AI 内容均围绕“真实总支出与避坑”展开。</p>
          <ul class="clean-list">
            <li><a href="/guides/one-yuan/">1元机场真的存在吗？完整价格调查</a></li>
            <li><a href="/guides/low-budget/">5–25 元低预算用户周期选择策略</a></li>
            <li><a href="/guides/backup/">备用机场一年到底要花多少钱？</a></li>
            <li><a href="/research/ai/">AI 办公、短剧算力与免费资源的真实限制</a></li>
          </ul>
          <a href="/guides/" class="section-more-link">浏览全部消费指南 →</a>
        </div>

        <div>
          <div class="ed-eyebrow">证据与编辑透明</div>
          <h3>{{ EVIDENCE_ASSETS.length }} 份原始实测截图留痕</h3>
          <p class="col-desc">覆盖 18 家品牌的单次测试切片，保留 0B、低速、送中(CN)与高延迟原貌，绝不生成假测速图。</p>
          <ul class="clean-list">
            <li><a href="/research/performance/">查看全部 24 份实测与解锁证据归档</a></li>
            <li><a href="/methodology/">价格统计口径与整数分计算公式公开</a></li>
            <li><a href="/editorial-policy/">人工审核机制与事实纠错规则</a></li>
            <li><a href="/commercial-disclosure/">商业合作与编辑评价分离声明</a></li>
          </ul>
          <a href="/about/" class="section-more-link">了解 1元机场 透明原则 →</a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-band {
  background: linear-gradient(180deg, #FFFFFF 0%, #FCFAF7 100%);
  border-bottom: 1px solid var(--border-hairline);
  padding: 44px 0 56px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 48px;
  align-items: center;
}
@media (max-width: 960px) {
  .hero-grid { grid-template-columns: 1fr; gap: 28px; }
}
.hero-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--brand-primary);
  display: inline-block;
}
.hero-h1 {
  font-size: clamp(36px, 5vw, 56px);
  line-height: 1.14;
  letter-spacing: -0.03em;
  color: var(--ink-heading);
  margin: 8px 0 16px;
  font-weight: 900;
}
.hero-accent {
  color: var(--brand-primary);
}
.hero-sub {
  font-size: clamp(17px, 2vw, 20px);
  color: var(--ink-body);
  margin: 0 0 24px;
  line-height: 1.55;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}
.hero-answer {
  margin: 0;
}
.hero-answer-text {
  margin: 0 0 10px;
  font-size: 14.5px;
  color: var(--ink-heading);
  font-weight: 500;
}
.hero-stat-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 12.5px;
  color: var(--ink-muted);
  border-top: 1px dashed var(--border-strong);
  padding-top: 8px;
}
.hero-stat-strip strong {
  color: var(--ink-heading);
}
.hero-visual {
  margin: 0;
}
.hero-img {
  width: 100%;
  height: auto;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-hairline);
  box-shadow: 0 18px 42px rgba(25, 25, 25, 0.08);
  display: block;
}
.hero-figcap {
  margin-top: 10px;
  font-size: 12px;
  color: var(--ink-muted);
  text-align: right;
}

.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 24px;
}
.section-more-link {
  font-size: 14px;
  font-weight: 700;
  color: var(--brand-deep);
  text-decoration: none;
}
.section-more-link:hover {
  text-decoration: underline;
}

/* Asymmetric Magazine Investigations */
.inv-grid {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 36px;
  align-items: start;
}
@media (max-width: 900px) {
  .inv-grid { grid-template-columns: 1fr; gap: 24px; }
}
.inv-lead {
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-top: 4px solid var(--brand-primary);
  border-radius: var(--radius-md);
  padding: 28px;
}
.inv-lead h3 {
  margin: 12px 0 10px;
  font-size: 24px;
  line-height: 1.3;
}
.inv-lead h3 a {
  color: var(--ink-heading);
  text-decoration: none;
}
.inv-lead h3 a:hover {
  color: var(--brand-deep);
}
.inv-lead p {
  font-size: 15px;
  color: var(--ink-body);
  margin: 0 0 18px;
}
.inv-lead-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  border-top: 1px solid var(--border-hairline);
  padding-top: 16px;
}
@media (max-width: 560px) {
  .inv-lead-metrics { grid-template-columns: 1fr; }
}
.inv-lead-metrics div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.inv-lead-metrics span {
  font-size: 12px;
  color: var(--ink-muted);
}
.inv-lead-metrics strong {
  font-size: 20px;
  color: var(--ink-heading);
}
.inv-lead-metrics small {
  font-size: 11.5px;
  color: var(--ink-muted);
}
.inv-list {
  display: flex;
  flex-direction: column;
}
.inv-row {
  padding: 16px 0;
  border-bottom: 1px solid var(--border-hairline);
}
.inv-row:first-child {
  padding-top: 0;
}
.inv-row-meta {
  font-size: 12px;
  font-weight: 700;
  color: var(--brand-deep);
  margin-bottom: 4px;
}
.inv-row h3 {
  margin: 0 0 6px;
  font-size: 18px;
  line-height: 1.35;
}
.inv-row h3 a {
  color: var(--ink-heading);
  text-decoration: none;
}
.inv-row h3 a:hover {
  color: var(--brand-deep);
  text-decoration: underline;
}
.inv-row p {
  margin: 0;
  font-size: 14px;
  color: var(--ink-muted);
}

/* Flagship Brand Module */
.flagship-shell {
  display: grid;
  grid-template-columns: 1.55fr 0.9fr;
  gap: 32px;
  align-items: start;
}
@media (max-width: 960px) {
  .flagship-shell { grid-template-columns: 1fr; }
}
.flagship-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.flagship-intro {
  font-size: 15px;
  color: var(--ink-body);
  margin: 8px 0 14px;
}
.flagship-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: flex-start;
  margin-top: 16px;
}
.flagship-side {
  background: var(--bg-warm);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  padding: 22px;
}
.flagship-side h3 {
  margin: 0 0 12px;
  font-size: 16px;
  color: var(--ink-heading);
}
.flagship-side ul {
  margin: 0;
  padding-left: 18px;
  font-size: 13.5px;
  color: var(--ink-body);
}
.flagship-side li {
  margin-bottom: 10px;
}

/* Tools Grid */
.tools-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
@media (max-width: 900px) {
  .tools-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 560px) {
  .tools-grid { grid-template-columns: 1fr; }
}
.tool-entry {
  display: block;
  background: #FFFFFF;
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-md);
  padding: 20px;
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease;
}
.tool-entry:hover {
  border-color: var(--brand-primary);
  transform: translateY(-2px);
}
.tool-num {
  font-size: 12px;
  font-weight: 800;
  color: var(--brand-deep);
  font-family: var(--font-mono);
}
.tool-entry h3 {
  margin: 6px 0 6px;
  font-size: 17px;
  color: var(--ink-heading);
}
.tool-entry p {
  margin: 0;
  font-size: 13.5px;
  color: var(--ink-muted);
  line-height: 1.55;
}

/* Brand Roster */
.brand-roster {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 900px) {
  .brand-roster { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 560px) {
  .brand-roster { grid-template-columns: 1fr; }
}
.roster-item {
  display: block;
  padding: 14px 16px;
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-sm);
  text-decoration: none;
  background: #FFFFFF;
  transition: border-color 0.15s ease;
}
.roster-item:hover {
  border-color: var(--brand-primary);
}
.roster-item--featured {
  background: var(--bg-apricot);
  border-color: rgba(232, 70, 35, 0.4);
}
.roster-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}
.roster-rank {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 800;
  color: var(--brand-deep);
}
.roster-top strong {
  color: var(--ink-heading);
  font-size: 15px;
}
.roster-angle {
  font-size: 12.5px;
  color: var(--ink-muted);
  line-height: 1.45;
}

/* Three col bottom */
.three-col-editorial {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
}
@media (max-width: 900px) {
  .three-col-editorial { grid-template-columns: 1fr; gap: 24px; }
}
.three-col-editorial h3 {
  margin: 4px 0 8px;
  font-size: 19px;
  color: var(--ink-heading);
}
.col-desc {
  margin: 0 0 12px;
  font-size: 13.5px;
  color: var(--ink-muted);
}
.clean-list {
  margin: 0 0 14px;
  padding-left: 18px;
  font-size: 14px;
}
.clean-list li {
  margin-bottom: 7px;
}
.clean-list a {
  color: var(--ink-body);
  text-decoration: none;
}
.clean-list a:hover {
  color: var(--brand-deep);
  text-decoration: underline;
}
</style>
