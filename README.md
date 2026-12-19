<div align="center">
  <img src="docs/public/brand/logo-horizontal.svg" alt="1元机场 1元jichang.cc" width="240" height="49" />
  <h1>1元机场（<code>1元jichang.cc</code>）</h1>
  <p><strong>看懂每一笔价格，选对每一份套餐。</strong></p>
  <p>独立中文低价机场价格调查、整数分真实成本复算、证据归档与消费决策平台</p>

  <p>
    <img src="https://img.shields.io/badge/VitePress-1.6.4-E84623?style=flat-square" alt="VitePress 1.6.4" />
    <img src="https://img.shields.io/badge/Vue-3.5-191919?style=flat-square" alt="Vue 3.5" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-303237?style=flat-square" alt="TypeScript 5.7" />
    <img src="https://img.shields.io/badge/Pagefind-1.6%20Extended-4F46E5?style=flat-square" alt="Pagefind Extended" />
    <img src="https://img.shields.io/badge/Indexable-true%20(Production%20Default)-16734A?style=flat-square" alt="Production Indexable True" />
    <img src="https://img.shields.io/badge/Built%20Pages-81%20(80%20Indexable)-0F766E?style=flat-square" alt="81 Built Pages" />
    <img src="https://img.shields.io/badge/Han%20Chars-390K%2B-C93619?style=flat-square" alt="390K+ Han Chars" />
    <img src="https://img.shields.io/badge/Deploy-Cloudflare%20Pages%20%2B%20Apache-A65B00?style=flat-square" alt="Dual Deploy Ready" />
  </p>

  <p>
    <a href="https://xn--1jichang-q55m.cc/">正式站点（<code>1元jichang.cc</code>）</a> ·
    <a href="reports/prelaunch-final-report.md">V6.0 上线前终审报告</a> ·
    <a href="reports/search-platform-setup.md">搜索平台接入指南</a> ·
    <a href="deployment/apache-vhost-and-htaccess.md">Apache / Cloudflare 部署手册</a>
  </p>

  <br />
  <img src="docs/public/brand/og-cover.png" alt="1元机场（1元jichang.cc）品牌封面" width="760" />
</div>

---

## 核心定位与反虚构原则

- **正式展示域名**：`1元jichang.cc`｜**IDNA Punycode 规范源**：`https://xn--1jichang-q55m.cc`（经标准 IDNA 双向转换校验）
- **视觉与编辑风格**：原创朱砂橙红（`#E84623`）+ 暖白（`#FCFAF7`）消费调查编辑风，配套实体价格标签 Logo、棚拍级静物主视觉、等宽数字账单与可折叠公式拆解。
- **核心研究命题**：拆解低价订阅的真实首次实付、月付与年付折算陷阱、首购与续费价差、标称每 GB 单价与实际用量成本落差、节点倍率隐性缩水与长期预付风险。
- **事实透明与反虚构承诺**：
  - 站名「1元机场」是独立消费调查品牌名称，**绝不代表所有收录套餐均以 1 元出售**；当前母档案的 `93` 条月付样本中，`≤1 元` 记录为 **`0` 条**，已如实披露。
  - 唯一第一主推品牌 **光速云**（`/brands/guangsuyun/`）同样**不是** 1 元月付机场；商业推荐与客观价格数据库严格分离，全站所有推广入口均附带强制披露文案，且页脚支持一键关闭全站推广模块而不影响数据查询与工具使用。

---

## 全站核实规模与质量基线

> 以下统计均由自动化校验脚本对当前构建产物实测生成（无虚构排名、无假评分、无假测速）。

| 维度 | 实测指标 | 核查说明 |
|---|---:|---|
| **静态构建页面** | **81 页**（80 可索引 + 1 个真实 `404.html`） | 覆盖全部 37 个一二级专题集群、34 家品牌档案、6 大工具与治理页 |
| **静态构建汉字总量** | **390,185 字** | 含光速云旗舰万字深度研究、16 家重点深度品牌档案与全套专题实操指南 |
| **结构化品牌与报价底座** | **34 品牌 / 231 原始含价行** | 15 家指定商业推荐 + 15 家其他收录 + 4 家历史归档；月付 93 · 年付 41（另含 2 条 1 年）· 一次性 36 · 季付 19 · 半年付 16 · 两年付 12 · 三年付 12 |
| **≤15 元月付核查结果** | **5 条原始 / 3 条常规** | 剔除历史归档与节假日限时后剩 3 条 / 2 品牌（在售状态均诚实标注待核实） |
| **无裁剪实测原图证据** | **24 份 WebP**（覆盖 18 品牌） | 完整保留原始异常节点、SHA-256 与测试条件局限披露（含光速云 6 份） |
| **技术与扩展知识底座** | **28 客户端 / 133 扩展实体** | 28 款全平台代理客户端 + 45 AI 工具 + 48 免费资源 + 40 AI 短剧工具 |
| **GEO / AEO 结构化数据** | **71 页 `FAQPage`（576 条问答）** | 与页面可见 `<h3>` DOM **逐字一致（错位 0）**；0 虚假 `AggregateRating`；日期 100% `YYYY-MM-DD` |
| **内链、外链与图片规范** | **6,877 内链 / 175 外链 / 209 图片** | 0 失效链接、0 断锚点、0 孤立页、最大点击深度 2、图片 100% 显式宽高 |
| **站内中文全文检索** | **80 页 / 60,264 词 / 2 筛选器** | Pagefind v1.6.0 Extended 原生中文分词 + `分类`/`证据` 原生筛选 |
| **自动化验证门禁** | **12/12 单测 · 11/11 E2E · 11×5 UA** | 整数分精度单测、9 档视口 320–1920px 零溢出、无 JS 可读、5 爬虫 UA 无差别响应 |

---

## 核心交互工具与原创能力

所有消费决策工具均在浏览器本地执行计算（**无需登录、零隐私上传、整数分防浮点误差**）：

- **报价核算器（`/tools/quote-checker/`）**：支持全站价格表与品牌页一键 `代入核算 →`（URL 查询参数自动水合），拆解首期实付、折合月均、全年预估、标称 vs 实际每 GB 成本、流量利用率与续费缺口，支持账单打印与方案快照对比。
- **真实低价筛选器（`/tools/budget/` & `/prices/`）**：严格区分真正月付、年付折算、一次性总量包、历史归档与限时活动；筛选「1 元真正月付」严格返回 `0` 条，绝不暗中放宽条件。
- **优惠码与续费核查台（`/tools/renewal/` & `/deals/coupons/`）**：明示首购优惠与常规续费差额；未知续费价与未核实折扣（如光速云 `AMM`）诚实返回未知，绝不虚构折扣。
- **流量单价与倍率计算器（`/tools/cost-per-gb/`）**：直观量化 `0.5×–3×` 节点倍率与月度清零浪费（如 5 元 600GB 仅用 50GB 时，实际单价从 `0.0083` 元/GB 跃升 12 倍至 `0.1000` 元/GB）。
- **套餐匹配器（`/tools/plan-matcher/`）& 2–4 家品牌横向对比（`/compare/`）**：基于真实月用量、预算上限与设备兼容性交叉筛查。
- **客户端兼容性速查（`/tools/compatibility/`）**：按 Windows / macOS / Android / iOS / Linux / OpenWrt 检索 28 款代理客户端维护状态与协议支持。

---

## 目录结构

```text
├── .node-version                  # 指定 Node 22，适配 Cloudflare Pages 零配置构建
├── package.json                   # engines >= 20 与全部构建、测试、审计、IndexNow 命令
├── data/                          # 单一结构化数据底座（34 品牌、231 报价、证据、客户端、关键词）
├── docs/                          # VitePress 站点源码与原创消费编辑主题
│   ├── .vitepress/                # 动态 INDEXABLE 配置、Schema.org、整数分引擎、Vue 交互组件
│   ├── brands/                    # 光速云旗舰深度研究 + 33 家差异化品牌独立档案
│   ├── prices/                    # 231 条总库、93 条月付、年付、一次性、10/20 元档、单价与方法论
│   ├── deals/                     # 优惠码核查、新人首购、续费跳涨与限时活动追踪
│   ├── compare/                   # 2–4 家品牌对比、月付 vs 年付、一次性 vs 月重置
│   ├── guides/                    # 1元机场真相调查、低预算、首购避坑、备用机场等消费指南
│   ├── tools/                     # 6 项全本地零上传交互决策工具
│   ├── research/                  # 价格统计报告、24 份实测原图归档、AI 成本与风控研究
│   ├── knowledge/                 # 客户端、协议、网络质量与排错百科
│   └── public/                    # 原创 SVG/WebP/OG 资产、24 份实测 WebP、_headers、.htaccess、robots/sitemap/rss
├── scripts/                       # 数据导入、双模式验证、Pagefind、Sitemap、IndexNow 与全套审计脚本
├── tests/                         # Vitest 整数分精度与数据一致性单元测试
├── deployment/                    # Apache 2.4 与 Cloudflare Pages 生产运维手册
└── reports/                       # V2.0 预防性审计与 V6.0 预上线全套报告（零本机绝对路径）
```

> 注：原始私有授权资料归档于 `private-sources/`，已由 `.gitignore` 严格排除，不会进入公开 Git 仓库或静态构建产物。

---

## 本地开发与全链路验证命令

环境要求：`Node.js >= 20`（推荐使用 `.node-version` 指定的 `Node 22`）。

```bash
# 1. 安装依赖
npm install

# 2. 本地开发热更新
npm run dev

# 3. 生产模式构建（默认 INDEXABLE=true + Pagefind + Sitemap + RSS）
npm run build

# 4. 隔离预览模式构建（INDEXABLE=false /全站 noindex + Disallow）
npm run build:preview

# 5. 双模式索引切换自动回归验证（验证预览态 noindex 后自动恢复生产默认态）
npm run verify:modes

# 6. 一键全链路质检（数据校验 + Vitest 单测 + 构建 + 8 项内容/查重/意图/SEO/链接/推广/证据/无障碍审计）
npm run check

# 7. V6.0 上线前四门禁验收（含本地 11 端点 × 5 爬虫 UA 兼容实测）
npm run audit:prelaunch

# 8. Playwright 浏览器端到端验收（自动分配空闲端口，检查 9 档视口、MegaMenu、工具计算与无 JS 可读性）
npm run test:e2e

# 9. IndexNow 安全预演（默认 --dry-run，不发起外网请求）
npm run indexnow
```

---

## 正式部署上线与公网索引说明

仓库默认已开启公网索引（`process.env.INDEXABLE !== 'false'`）：
- `robots.txt` 默认输出 `User-agent: *`、`Allow: /` 与 `Sitemap: https://xn--1jichang-q55m.cc/sitemap.xml`；
- 80 个公开页面默认输出 `<meta name="robots" content="index, follow">`，`404.html` 始终保持 `noindex, nofollow` 并排除出 `sitemap.xml`；
- `_headers` 与 `.htaccess` 均配置完整安全头与分资源缓存，且**绝不包含 `X-Robots-Tag: noindex`**。

### 方案 A：Cloudflare Pages（推荐，零配置直接连接 GitHub）

1. 在 Cloudflare Pages 导入本仓库（`main` 分支）。
2. 构建参数：
   - **Build command**：`npm run build`
   - **Build output directory**：`docs/.vitepress/dist`
   - **Node 版本**：仓库根目录 `.node-version`（`22`）自动生效，无需额外配置。
3. 绑定自定义域名 `xn--1jichang-q55m.cc`（`1元jichang.cc`）；如同时解析 `www`，在 Cloudflare Dashboard **Rules → Redirect Rules** 添加单跳 `301` 规则将 `www.xn--1jichang-q55m.cc/*` 跳转至 `https://xn--1jichang-q55m.cc/${1}`。
4. 如需配置站长平台 HTML 标签验证，可在环境变量中按需添加 `SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA` 后重新触发构建（未配置时不输出任何占位标签）。

### 方案 B：Apache 2.4 静态托管

1. 本地或 CI 执行 `npm run build`，将 `docs/.vitepress/dist/` 全量同步至站点 `DocumentRoot`（确保包含 `.htaccess`）。
2. 确认已开启 `mod_rewrite`、`mod_headers`、`mod_mime`、`mod_deflate` 与 `AllowOverride All`，完整虚拟主机样例见 [deployment/apache-vhost-and-htaccess.md](deployment/apache-vhost-and-htaccess.md)。

### 上线后搜索引擎接入

部署完成并验证 HTTPS 200 与真实 404 后，按 [reports/search-platform-setup.md](reports/search-platform-setup.md) 完成 Google Search Console、Bing Webmaster Tools、百度、神马站长验证与 `https://xn--1jichang-q55m.cc/sitemap.xml` 提交；如需推送 IndexNow，部署 `<真实密钥>.txt` 后手动运行：

```bash
INDEXNOW_KEY="<真实密钥>" node scripts/indexnow.mjs --submit
```

---

## 维护与联系

- **数据增量更新与维护规范**：详见 [deployment/OPERATIONS-GUIDE.md](deployment/OPERATIONS-GUIDE.md)
- **上线前四门禁终审报告**：详见 [reports/prelaunch-final-report.md](reports/prelaunch-final-report.md)
- **勘误反馈与联系**：Telegram [`@XXFF555333`](https://t.me/XXFF555333)
