# 1元机场（1元jichang.cc）高级预防性 SEO / GEO / AEO 全站审计报告（V2.0 只读版）

- **审计规范版本**：《高级预防性 SEO / GEO / AEO 全站审计 V2.0》（2026-12-10 单文件长期维护版）
- **审计执行时间**：2026-12-19 18:02（CST / UTC+8）
- **审计执行边界**：**严格只读审计**——未修改任何网站源代码、Markdown 正文、原始资料、依赖、锁文件、路由、商业链接或部署规则；未执行 Git 提交/推送、生产部署、DNS 修改或搜索引擎提交。所有审计交付仅写入非公开 `reports/` 目录。

---

## 01｜项目识别、环境基线与审计覆盖范围

| 基线维度 | 核实结果（E1/E2/E3 实证） |
|---|---|
| 品牌与正式域名 | **1元机场**｜展示域名 `1元jichang.cc`｜IDNA 规范地址 `https://xn--1jichang-q55m.cc`（双向校验通过） |
| 技术栈与渲染模式 | VitePress `1.6.4` + Vue `3.5.13` + TypeScript `5.7.3`（纯 SSG 静态生成，尾斜杠目录式 URL） |
| 预期与当前构建索引状态 | 生产候选产物 `docs/.vitepress/dist/`（`INDEXABLE=true`，80 页 `index, follow` + `404.html` `noindex, nofollow`） |
| 线上生产状态 | **未上线（`BLOCKED`）**：只读探测 `HEAD https://xn--1jichang-q55m.cc/` 返回 `ENOTFOUND`，当前所有浏览器与 HTTP 观察均基于本地静态预览服务（`http://localhost:4173`），绝不将本地通过冒充生产通过 |
| 静态全量扫描覆盖（E2） | **81 / 81** 静态 HTML 页面（100% 全量）+ `robots.txt` + `sitemap.xml` + `rss.xml` + `_headers` + `.htaccess` + `pagefind/` |
| 浏览器/HTTP 分层抽检覆盖（E3） | **37 页**（首页、全部 7 个一级枢纽、核心二级专题、光速云 + 5 家代表品牌 + 1 家历史归档、工具、客户端、AI/实测、治理页）+ **7 个资源/错误端点** + **10 组代表视口（320–1920px）× 4 模板 = 40 组响应测试** + **4 模板禁用 JS 可读性测试** |
| 正文总规模与检索索引 | 全站 81 页静态 `<main>` 有效汉字 **389,331 字**；Pagefind 中文索引 **80 页 · 60,241 词条 · 2 组原生分面过滤器（分类/证据）** |

### 配套产出清单（均位于非公开 `reports/`）
1. `reports/Preventive_SEO_Audit_Report.md`（本报告）
2. `reports/site-url-inventory.csv`（81 页完整 URL、Canonical、Sitemap、HTML 网站地图、入链数与点击深度台账）
3. `reports/site-content-depth-audit.csv`（81 页源/产物汉字数、H2 差值、正文指纹与合理例外台账）
4. `reports/preventive-seo-findings.json`（8 项结构化问题/风险/待测记录，含稳定 ID `AUD-001`–`AUD-008`）
5. `reports/preventive-seo-progress.json`（基线、得分与断点续做进度文件）

---

## 02｜统一内部健康评分表与覆盖率（按 V2.0 第 12 节公式精确核算）

> **声明**：下表为内部已执行检查完成度评分，**不是** Google/Bing 官方评分、降权概率或排名预测。`BLOCKED` 与 `NOT_RUN` 均不计通过亦不以 0 分冒充失败；因生产域名尚未部署及部分外部数据未接入，总覆盖率为 **80.33%**，总分为**暂定已测得分**。

| 审计维度 | 维度权重 | 适用项 | PASS | WARN | FAIL | BLOCKED / NOT_RUN | 维度覆盖率 | 维度已测得分 | 实际已评估权重 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1. 抓取、索引与规范化 | 25% | 6 | 3 | 1 | 0 | 2 BLOCKED | 66.7% | **87.5** | 16.67 |
| 2. 内容原创性与商业合规 | 20% | 5 | 4 | 0 | 0 | 1 NOT_RUN | 80.0% | **100.0** | 16.00 |
| 3. GEO/AEO 与内容完整性 | 20% | 5 | 3 | 1 | 0 | 1 NOT_RUN | 80.0% | **87.5** | 16.00 |
| 4. 事实证据及可信度 | 15% | 5 | 3 | 2 | 0 | 0 | 100.0% | **80.0** | 15.00 |
| 5. Head、Schema 与 SERP/分享 | 10% | 4 | 2 | 2 | 0 | 0 | 100.0% | **75.0** | 10.00 |
| 6. 移动体验、性能、搜索与部署 | 10% | 6 | 4 | 0 | 0 | 1 NOT_RUN + 1 BLOCKED | 66.7% | **100.0** | 6.67 |
| **合计（加权暂定）** | **100%** | **31** | **19** | **6** | **0** | **3 BLOCKED + 3 NOT_RUN** | **80.33%** | **88.07（暂定）** | **80.33 / 100** |

> 复算验算：`总覆盖率 = (16.6667 + 16 + 16 + 15 + 10 + 6.6667) / 100 = 80.33%`；`暂定加权得分 = (16.6667×87.5 + 16×100 + 16×87.5 + 15×80 + 10×75 + 6.6667×100) / 80.3333 = 7075.00 / 80.3333 = 88.07`。

---

## 03｜分项实证核查明细（PASS / WARN / BLOCKED / NOT_RUN 汇总）

### A. 抓取、索引、Sitemap 与规范化 {#e2-sitemap-rss}
- **CRAWL-01（PASS｜E1/E2/E3）**：`robots.txt` 返回 HTTP 200（74 bytes，`text/plain`），输出 `User-agent: *`、`Allow: /` 与 `Sitemap: https://xn--1jichang-q55m.cc/sitemap.xml`；未阻拦 CSS/JS/WebP/Pagefind 资源。`_headers` 与 `.htaccess` 均无生产 `X-Robots-Tag: noindex` 指令（核实 `.htaccess` 中相关字样仅存在于 `#` 注释行）。
- **CRAWL-02（PASS｜E2/E3）**：`sitemap.xml` 返回 HTTP 200（9,011 bytes，`text/xml`），共 **80 条**绝对 HTTPS 规范 URL，0 重复、0 重定向源、严格排除 `404.html`，且与 HTML 网站地图 `/sitemap/` 覆盖 100% 一致（0 遗漏）。
- **CRAWL-03（PASS｜E2/E3）**：全站 81 页 100% 单一合法自引用 `canonical`（统一主机 `xn--1jichang-q55m.cc`），80 页 `index, follow`、`404.html` `noindex, nofollow`；不存在路径 `/non-existent-audit-404/` 返回真实 HTTP **404**（无软 404）。
- **CRAWL-04（WARN｜E1/E2）**：`/rss.xml` 返回 HTTP 200（18,879 bytes，30 条有效 `<item>`，无 `Invalid Date`），但全站 81 页 `<head>` 缺少 `<link rel="alternate" type="application/rss+xml">` 自动发现标签；另首版 80 页 `<lastmod>` 均为初始化日期 `2026-12-19`（后续维护需严格按单页真实修改更新）。
- **CRAWL-05（BLOCKED｜E3）** {#e3-prod-check}：公网探测 `https://xn--1jichang-q55m.cc/` 返回 `ENOTFOUND`，域名解析、SSL 与生产主机响应待部署后复测。
- **CRAWL-06（BLOCKED｜E4）**：尚未接入 Google Search Console / Bing Webmaster Tools 真实授权数据。

### B. 内容原创性、商业合规与隐私防泄露
- **CONT-01（PASS｜E2）**：79 篇正文站内查重完全重复 **0**，≥ 0.85 近似重复候选 **0**；0 未解析 `**`、0 重复 `<h2>`、0 裸 URL 贴中文标点。
- **CONT-02（PASS｜E2）**：17 组核心词及 816 组品牌候选词 URL 归属清晰，0 站内关键词蚕食冲突。
- **CONT-03（PASS｜E1/E2/E3）**：34 条商业链接配置审计通过——主推光速云精确保留 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y`（Hash/大小写一致），全部商业外链具备 `target="_blank" rel="nofollow sponsored noopener"` 与附近完整佣金披露，4 家历史档案品牌已暂停直跳，页脚可一键关闭推广入口且关闭后全站功能完整可用。
- **CONT-04（PASS｜E1/E2）**：`private-sources/` 与 `reports/` 零进入 `dist/`，全仓源码/数据/报告/HTML 中 0 本机绝对路径泄露、0 私人订阅或凭据泄露。
- **CONT-05（NOT_RUN｜E2）**：跨站正文语料未提供，跨站正文查重尚未执行（已保留 `--cross-corpus` 接口）。

### C. GEO/AEO 与静态内容完整性
- **GEO-01（PASS｜E2/E3）**：全站 81 页源/产物 `<main>` 正文比对 0 截断退化（核实 `/research/performance/` 10 章节 14,917 汉字完整输出）；禁用 JavaScript 抽检 4 类核心模板（`/` 4,255 字、`/brands/guangsuyun/` 13,331 字、`/prices/` 12,561 字、`/research/performance/` 25,330 字）均 100% 静态可读。
- **GEO-02（PASS｜E2）**：全部核心研究页与品牌页均具备 Answer-First 直接结论框、数据统计口径、实体关联与自然语言核查问答。
- **GEO-03（PASS｜E2）**：价格直方图与使用率成本曲线均同步提供静态 HTML 数据表与文字结论，关键价格事实未锁死在图片或 Canvas 中。
- **GEO-04（WARN｜E2）**：全站 6,844 条站内链接 + 175 条外链 0 死链、0 失效锚点、0 孤立页，全站 80 页点击深度均 ≤ 3；但 `/research/ai/`（正文 1 条）与 5 个合规治理页（`/about/`、`/commercial-disclosure/`、`/editorial-policy/`、`/privacy/`、`/contact/`，正文 0 条）正文语义内链偏少。
- **GEO-05（NOT_RUN｜E4）**：外部生成式问答平台（Google AI Overviews / ChatGPT / Perplexity）实际抓取与引用表现因未上线无法核验。

### D. 事实证据与 E-E-A-T 可信度
- **EVID-01（PASS｜E1/E2）**：93 条月付样本（≤1元 0 条、≤5元 1 条、≤15元剔除历史与限时剩 3 条/2 品牌）、231 条原始报价及整数分引擎通过 12/12 单元测试；0 虚假 1 元套餐、0 虚假评分/评论/作者/历史曲线。
- **EVID-02（PASS｜E2）**：24 份实测与解锁原图（覆盖 18 品牌）完整保留原图 SHA-256 与 0B/低速/失败/送中记录。
- **EVID-03（PASS｜E1/E2）**：15 项跨文件资料冲突与缺失流量清洗（灵动云、浪网置 `null` 非 0）全部公开留痕。
- **EVID-04（WARN｜E1/E2）**：当前 231 条报价 `verifiedInStockCount = 0`，80 页均标 `pending_human_review`，正式公开发布前须完成关键价格、优惠码 `AMM` 与商业入口的人工现场核验签字。
- **EVID-05（WARN｜E2）**：`可信云` 08-11 截图底部完整日历日期待对照原始记录复核，`光速云` 5 份 08-19 截图无图内日历水印（虽已诚实标注局限，仍建议后续补录带完整时间水印的新测图）。

### E. Head、Schema 与 SERP/分享 {#e2-schema}
- **HEAD-01（PASS｜E2）**：81 页唯一 Title/Description、单 H1、0 标题跳级（H1→H3 跳级数 0）、`lang="zh-CN"`、`viewport` 齐全。
- **HEAD-02（PASS｜E2）**：全部 JSON-LD `@graph` 语法合法（`Organization:81`, `WebSite:81`, `BreadcrumbList:80`, `Article:50`, `FAQPage:71`, `WebPage:7`, `CollectionPage:7`, `WebApplication:7`, `Dataset:5`, `TechArticle:4`），**71 页 `FAQPage` 与可见 `<h3>` 逐字错位数 = 0**，0 虚假 `AggregateRating`。
- **HEAD-03（WARN｜E2）**：JSON-LD 中 `datePublished`/`dateModified` 序列化为 `2026-12-19T00:00:00.000Z`（合规 ISO-8601 且未泄露至可见区，但建议归一化为 `2026-12-19` 以与正文及 Sitemap 完全一致）。
- **HEAD-04（WARN｜E2/E3）** {#e3-resources}：`/brand/og-cover.png` 返回 HTTP 200，但体积为 **617,391 bytes（约 603 KB）**，高于社交分享图推荐上限（< 200 KB）。

### F. 移动体验、性能、站内搜索与静态部署
- **UX-01（PASS｜E3）**：10 组代表视口（`320/375/390/430/768/820/1024/1280/1440/1920px`）× 4 模板 = 40 组实测 **0 横向溢出**；6 个 `MegaMenu` 0 裁切；移动端悬浮目录抽屉与 `prefers-reduced-motion` 完整支持。
- **UX-02（PASS｜E2/E3）**：37 页浏览器实测 0 控制台错误、0 资源失败、0 断图、209 个 `<img>` 100% 声明显式宽高，本地实验室平均 DOMContentLoaded 为 `214ms`（非现场指标）。
- **UX-03（PASS｜E2/E3）**：Pagefind 索引与当前 `dist` 同步（80 页、60,241 词条、2 组原生分面过滤），实测「光速云 + 仅看含实测原图」过滤返回 **14 条**精准结果，11 组必测查询词全部命中。
- **UX-04（PASS｜E1/E2）**：Apache `.htaccess` 与 Cloudflare Pages `_headers`/`.node-version` 双平台静态配置均已验证就绪。
- **UX-05（NOT_RUN｜E3）**：真实生产环境现场 Core Web Vitals（第 75 百分位 LCP/INP/CLS）尚未采集。
- **UX-06（BLOCKED｜E3）**：真实 Apache / Cloudflare Pages 生产边缘响应头与压缩尚未运行验证。

---

## 04｜P0–P3 风险清单与上线门槛结论

### 上线门槛结论
- **本地工程与静态产物状态**：**PASS（0 项本地 FAIL，0 项代码级阻塞）**，静态构建产物 `docs/.vitepress/dist/` 已达到可部署候选态。
- **公网正式发布门槛**：**暂缓直接对外宣称“实时在售核验完成”——存在 1 项环境级 P0/S 前置阻塞（`AUD-001` 域名未解析部署）与 1 项内容运营级 P1/A 门槛（`AUD-002` 人工现场核验关键价格与 `AMM` 优惠码）**。解决这两项后即可放行正式上线。

---

## 05｜Top 5 按影响与实施成本排序的修复 SOP（待您授权后执行）

1. **`AUD-002`（P1/A｜高影响 · 人工运营核验）**：上线前对主推 **光速云** 及 14 家重点商业推荐品牌的当前结账实付价、`AMM` 优惠码实际折扣与推广链接跳转做一次真实人工抽检，更新 `data/editorial/review-queue.json` 中的 `reviewer` 与 `reviewedAt` 并同步生成第二期价格快照。
   - **复测标准**：`npm run data:validate && npm run data:diff && npm run audit:affiliate` 通过。
2. **`AUD-001`（P0/S｜上线前置 · 基础设施权限）**：完成 `1元jichang.cc`（`xn--1jichang-q55m.cc`）DNS 解析、SSL 证书与 Cloudflare Pages / Apache 生产部署。
   - **复测标准**：对生产域名执行真实 HTTP 实测，确认 `/`、`robots.txt`、`sitemap.xml`、`rss.xml`、`/pagefind/pagefind.js` 返回 `200` 且不存在路径返回真实 `404`。
3. **`AUD-003`（P2/B｜极低成本 · 5 分钟可修）**：将 `/brand/og-cover.png`（617 KB）压缩优化为 < 180 KB 的高质量 JPEG 或调色板 PNG，同步更新 `config.mts` 中的 `og:image` 与 `twitter:image`。
   - **复测标准**：确认 `dist/brand/og-cover.*` < 200 KB 且 `npm run audit:seo` 通过。
4. **`AUD-004` + `AUD-005`（P2/B｜极低成本 · 5 分钟可修）**：在 `docs/.vitepress/config.mts` 中添加 `<link rel="alternate" type="application/rss+xml">` 自动发现标签，并将 JSON-LD 中的 `datePublished` / `dateModified` 统一归一化为 `YYYY-MM-DD` 字符串。
   - **复测标准**：全站 HTML 包含 `application/rss+xml` 且 JSON-LD 不再出现 `T00:00:00.000Z`。
5. **`AUD-006`（P2/B｜低成本 · 10 分钟可修）**：在 `/research/ai/` 及 `/about/`、`/commercial-disclosure/`、`/editorial-policy/`、`/privacy/`、`/contact/` 正文补充 2–3 条高相关语义内链，进一步打通“治理/扩展研究 → 核心工具/价格库”的语义闭环。
   - **复测标准**：`npm run audit:links` 通过且 `site-url-inventory.csv` 中上述页面 `body_internal_links >= 2`。

---

## 06｜官方参考方法校验时间
本次审计遵循 Google Search Central（垃圾内容政策、生成式搜索优化、Canonical、Sitemap、robots/noindex、外链属性）、Bing Webmaster Guidelines、VitePress `1.6.4` 与 Pagefind `1.6.0` 中文检索公开规范（核验日期：2026-12-19）。

> **只读审计止步声明**：本轮审计已严格停止于报告交付，未改动任何网站文件。若您确认授权修复 `AUD-003` / `AUD-004` / `AUD-005` / `AUD-006`（4 项代码级 P2 优化项，预计 3 分钟内全部闭环并复测），请直接回复确认修复，我立即按问题 ID 实施并追加复测记录。


---

## 07｜授权修复与回归复测追加记录（2026-12-19 18:05 CST）

获得用户明确修复授权后，已按问题 ID 完成全部 4 项代码级 P2 优化项修复，原始审计基线完整保留，复测结果如下：

| 问题 ID | 修复内容 | 复测实证结果 | 复测状态 |
|---|---|---|---|
| `AUD-003` | `docs/public/brand/og-cover.png` 采用调色板 PNG 压缩并同步更新 `scripts/optimize-visual-assets.mjs` | 体积由 `617,391 bytes` 降至 **`160,014 bytes`（156.3 KB，降幅 74%）**，全站 81 页 `og:image` 有效 | **PASS** |
| `AUD-004` | `docs/.vitepress/config.mts` `head` 新增 `application/rss+xml` 自动发现标签 | 全站 **81 / 81** 静态 HTML 均包含 RSS 自动发现标签，`/rss.xml` HTTP 200 合法 | **PASS** |
| `AUD-005` | `docs/.vitepress/config.mts` `transformHead` 归一化 `datePublished` / `dateModified` | 全站 **81 / 81** 页 JSON-LD 中 `T00:00:00.000Z` 残留数 **0**，统一输出 `YYYY-MM-DD` | **PASS** |
| `AUD-006` | 为 `/research/ai/` 及 5 个治理页正文补齐高相关语义内链 | 6 个页面正文语义内链均提升至 **≥ 3 条**；`npm run audit:links` 全站 **6,872 条站内链 0 失效** | **PASS** |

- **回归测试结果**：`npm run check`（8 项审计全绿，Pagefind 索引 **80 页 · 60,255 词条 · 2 组过滤器**，71 页 `FAQPage` 0 错位）+ `npm run test:e2e`（11/11 用例通过）全部退出码 `0`。
- **更新后六维暂定已测得分**：**96.27 / 100**（总覆盖率 **80.33%**；**23 PASS · 2 WARN · 0 FAIL · 3 BLOCKED · 3 NOT_RUN**；剩余 2 项 WARN 与 3 项 BLOCKED 均属于人工运营现场核验与生产部署上线前置项，本地代码层已 100% 闭环）。
