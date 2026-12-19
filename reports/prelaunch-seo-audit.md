# 1元机场（1元jichang.cc）上线前搜索引擎 SEO / GEO / AEO 基础设施基线审计报告（V6.0）

- **审计日期**：`2026-12-19`
- **审计框架**：上线前搜索引擎 SEO / GEO / AEO 基础设施初始化 V6.0（继承并闭环 V2.0 高级预防性全站审计）
- **正式展示域名**：`1元jichang.cc`
- **ASCII / Punycode 规范域名**：`xn--1jichang-q55m.cc`（Node `domainToASCII` / `domainToUnicode` 双向校验通过）
- **正式规范源（Canonical Origin）**：`https://xn--1jichang-q55m.cc`
- **当前总阶段**：`awaiting-deployment`（本地预览态 PASS ｜ 本地生产候选态 PASS ｜ 线上生产环境待部署验证 ｜ 搜索平台待人工验证提交）

---

## 一、V2.0 预防性审计问题继承与闭环状态

本项目此前已完成只读预防性审计（`reports/Preventive_SEO_Audit_Report.md`）并在获得明确授权后完成了全部 4 项代码级 P2 缺陷修复。V6.0 初始化阶段直接复用既有数据与高质量正文（390,185 构建汉字），零重复重写，并新增 `/corrections/` 与 `/tools/cost-per-gb/` 语义内链补强，使全站 80 个可索引页正文语义内链最低值由 `1` 提升至 `2`。

| 编号 | 级别 | 审计项 | 状态 | 复核结果 |
|---|---|---|---|---|
| `AUD-001` | P0/S | 正式域名 DNS / TLS / 生产边缘响应 | `BLOCKED` | 线上尚未解析与部署，属生产部署阻塞项（非本地代码缺陷） |
| `AUD-002` | P1/A | 231 条报价与 80 页人工实测签字核验 | `WARN` | `verifiedInStockCount=0`、80 页诚实标注 `pending_human_review`，待人工签字 |
| `AUD-003` | P2/B | `/brand/og-cover.png` 社交封面体积优化 | `PASS` | 已从 `617 KB` 优化至 `156.3 KB`（`160,014 bytes`），压缩 74% |
| `AUD-004` | P2/B | 全站 `<head>` RSS 自动发现标签 | `PASS` | 全站 `81/81` HTML 页面已输出 `application/rss+xml` 标签 |
| `AUD-005` | P2/B | JSON-LD 日期 `YYYY-MM-DD` 规范化 | `PASS` | 全站 81 页 JSON-LD 与可见 HTML 含 `T00:00:00.000Z` 数为 `0` |
| `AUD-006` | P2/B | 研究页、治理页与工具页正文语义内链 | `PASS` | 全站 80 个可索引页正文语义内链最小值 `2`，6,877 条内链 0 失效 |
| `AUD-007` | P2/B | 部分实测截图日期/水印局限披露 | `WARN` | 已在 `data/evidence/evidence-assets.json` 与页面显式披露“条件不完整” |
| `AUD-008` | P3/C | 跨站语料查重 / GSC / CrUX 现场数据 | `NOT_RUN` | 跨站语料未提供、GSC/Bing 与 28 天 CrUX 需上线后接入 |

---

## 二、双模式索引构建与隔离验证（E2 实测）

通过 `npm run verify:modes`（`scripts/verify-modes.mjs`）验证了默认生产候选态与隔离预览态的动态切换，构建结束后自动恢复默认生产索引态（遵循永久站点上线默认规范 `process.env.INDEXABLE !== 'false'`）：

| 验证模式 | 命令参数 | `dist/robots.txt` | 公开页 `<meta name="robots">` | `404.html` robots | Pagefind 中文索引 | 校验结论 |
|---|---|---|---|---|---|---|
| **隔离预览态** | `INDEXABLE=false SITE_MODE=preview` | `User-agent: *` + `Disallow: /` | `noindex, nofollow`（80/80） | `noindex, nofollow` | 80 页 / 60,255+ 词 / 2 筛选器 | `PASS` |
| **生产候选态（默认）** | `INDEXABLE=true SITE_MODE=production` | `Allow: /` + `Sitemap: https://xn--1jichang-q55m.cc/sitemap.xml` | `index, follow`（80/80） | `noindex, nofollow` | 80 页 / 60,264 词 / 2 筛选器 | `PASS` |

---

## 三、V6.0 四门禁自动验收基线（`npm run audit:prelaunch`）

执行 `scripts/audit-prelaunch-seo.mjs` 对 `docs/.vitepress/dist/` 全量 81 页执行只读验收，结果同步写入 `reports/prelaunch-seo-validation.json`、`reports/site-url-inventory.csv` 与 `reports/site-content-depth-audit.csv`：

### Gate A：内容深度、真实性与零泄露
- **构建页数**：`81` 页（`80` 个规范可索引页 + `1` 个真实 `404.html`）
- **静态构建汉字总量**：`390,185` 字（各层级均高于预设最低汉字阈值，自动返工队列 `items = 0`）
- **排版与语法质量**：未解析 `**` 为 `0`、重复 `<h2>` 为 `0`、紧邻中文标点裸 URL 为 `0`、原始状态枚举泄露为 `0`、原始 ISO 零点时间戳泄露为 `0`
- **私有资料与本机路径检查**：`dist/` 中私有来源目录与本机绝对路径泄露数为 `0`

### Gate B：技术 SEO / GEO / AEO 与 URL 一致性
- **IDNA 校验**：`1元jichang.cc` ⇄ `xn--1jichang-q55m.cc` 双向通过
- **Head 元信息**：`80/80` 唯一 `<title>`、`80/80` 唯一 `<meta name="description">`、`81/81` 单个 `<h1>`、`81/81` 规范 `canonical`、`81/81` RSS 自动发现标签
- **结构化数据（JSON-LD）**：`81/81` 合法 JSON、`0` 虚假 `AggregateRating`、`71` 页 `FAQPage`（共 `576` 条问答）与可见 `<h3>` DOM **逐字一致（错位数 `0`）**
- **Sitemap / RSS / OG**：`sitemap.xml` 收录 `80` 个 `200` 规范 URL（不含 `404.html` 与 `/search/`，`lastmod` 均为 `YYYY-MM-DD`）；`rss.xml` 含 `30` 条最新条目；`og-cover.png` 体积 `156.3 KB`
- **验证钩子安全**：`SITE_VERIFY_GOOGLE / BING / BAIDU / SHENMA` 仅通过环境变量注入，HTML 中占位符数量为 `0`

### Gate C：内链、资源、搜索与本地模拟 UA 兼容性
- **链接健康**：`6,877` 条内部链接与 `175` 条外部链接 `0` 失效、`0` 断锚点、`0` 孤立页面、最大点击深度 `2`、可索引页正文语义内链最小值 `2`
- **图片与无障碍**：`209` 个 `<img>` 标签 `100%` 声明显式 `width` / `height` 且含描述性 `alt`；全站 `81/81` 具备 `lang="zh-CN"` 与跳过导航链接
- **商业推广合规**：34 条推广配置完整校验，光速云推广链接 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y` 逐字符保持并附带强制披露文案
- **本地模拟爬虫 UA 检查（E3 本地模拟）**：启动本机临时端口静态服务对 `11` 类核心端点 × `5` 种 UA（`Standard` / `Googlebot` / `bingbot` / `Baiduspider` / `yisouspider`）共 `55` 次 GET 实测，结果全部一致：

| 测试路径 | 预期状态 | 实测状态（5 UA 一致） | Content-Type | 字节数 | 5 UA 响应体一致 |
|---|---:|---:|---|---:|---|
| `/` | 200 | `200` | `text/html; charset=utf-8` | 58,982 | 是 |
| `/prices/` | 200 | `200` | `text/html; charset=utf-8` | 152,986 | 是 |
| `/brands/guangsuyun/` | 200 | `200` | `text/html; charset=utf-8` | 89,634 | 是 |
| `/tools/quote-checker/` | 200 | `200` | `text/html; charset=utf-8` | 69,792 | 是 |
| `/guides/one-yuan/` | 200 | `200` | `text/html; charset=utf-8` | 86,445 | 是 |
| `/robots.txt` | 200 | `200` | `text/plain; charset=utf-8` | 74 | 是 |
| `/sitemap.xml` | 200 | `200` | `application/xml; charset=utf-8` | 9,011 | 是 |
| `/rss.xml` | 200 | `200` | `application/xml; charset=utf-8` | 18,879 | 是 |
| `/pagefind/pagefind.js` | 200 | `200` | `application/javascript; charset=utf-8` | 47,228 | 是 |
| `/brand/og-cover.png` | 200 | `200` | `image/png` | 160,014 | 是 |
| `/non-existent-v6-404/` | 404 | `404` | `text/html; charset=utf-8` | 3,559 | 是 |

> **诚实边界说明**：上表仅为本地静态构建产物在临时 HTTP 端口上的模拟 UA 兼容测试（E3 本地模拟），仅用于证明站点不存在针对爬虫的差异化输出（Cloaking）、状态码错误或 MIME 缺失；**不代表正式域名已完成上线，也不代表官方爬虫已真实抓取**。

### Gate D：双平台部署准备与搜索平台就绪度
- **Cloudflare Pages 零配置就绪**：`.node-version` = `22`、`package.json` `engines.node` = `>=20`、`docs/public/_headers` 配置完整安全头与分资源缓存（不含 `X-Robots-Tag: noindex`）
- **Apache 静态部署就绪**：`docs/public/.htaccess` 包含 `Options -Indexes`、`ErrorDocument 404 /404.html`、Pagefind MIME 声明、防循环 HTTPS/www 301 规则及 Gzip 压缩配置（详见 `deployment/apache-vhost-and-htaccess.md`）
- **IndexNow 工具就绪**：`npm run indexnow` 默认执行 `--dry-run`（已验证 80 条去重规范 URL，未对外发起请求）
- **待人工与线上解锁项**：DNS 解析、HTTPS 证书、正式服务器/Cloudflare 部署、编辑人工事实核验签字、以及 Google / Bing / 百度 / 神马站长平台验证与提交（详见 `reports/search-platform-setup.md`）。
