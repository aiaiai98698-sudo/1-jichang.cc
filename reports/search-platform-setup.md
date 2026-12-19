# 1元机场（1元jichang.cc）上线后搜索引擎平台验证、Sitemap 与 IndexNow 实操手册

- **适用域名**：`1元jichang.cc`（ASCII Punycode：`xn--1jichang-q55m.cc`）
- **正式规范源**：`https://xn--1jichang-q55m.cc`
- **XML Sitemap**：`https://xn--1jichang-q55m.cc/sitemap.xml`（80 个规范可索引 URL）
- **RSS Feed**：`https://xn--1jichang-q55m.cc/rss.xml`（30 条最新条目）
- **HTML 网站地图**：`https://xn--1jichang-q55m.cc/sitemap/`
- **当前状态**：**尚未执行任何线上验证或提交**（零占位符密钥，须在正式部署并核验 HTTPS 200 后由站点负责人人工完成）。

---

## 第 0 步：部署与线上边缘核验（所有平台提交的前置条件）

在向任何搜索引擎提交站点之前，必须先完成生产部署（Apache 虚拟主机或 Cloudflare Pages 二选一）并通过以下真实线上校验：

### 0.1 部署配置确认
- **方案 A：Cloudflare Pages**
  - Build command：`npm run build`
  - Build output directory：`docs/.vitepress/dist`
  - Node 版本：已通过仓库根目录 `.node-version`（`22`）自动选择，无需额外手动设置 `NODE_VERSION`
  - 自定义域名：绑定 `xn--1jichang-q55m.cc`；如需同时解析 `www.xn--1jichang-q55m.cc`，请在 Cloudflare Dashboard 的 **Rules → Redirect Rules** 添加单跳 `301` 规则将 `www.xn--1jichang-q55m.cc/*` 规范重定向至 `https://xn--1jichang-q55m.cc/${1}`（`_headers` 已配置安全头与缓存，且不含 `X-Robots-Tag: noindex`）
- **方案 B：Apache 2.4+ 静态托管**
  - 将 `docs/.vitepress/dist/` 全量同步至虚拟主机 `DocumentRoot`（包含隐藏文件 `.htaccess`）
  - 确认已启用 `mod_rewrite`、`mod_headers`、`mod_mime`、`mod_deflate`，并设置 `AllowOverride All`（详见 `deployment/apache-vhost-and-htaccess.md`）

### 0.2 线上 HTTP / 状态码 / 头信息核验命令
部署完成后，在终端执行以下核验（预期结果写在注释中）：

```bash
# 1. 首页 HTTPS 200，且响应头不得出现 X-Robots-Tag: noindex
curl -I https://xn--1jichang-q55m.cc/

# 2. HTTP / www 应单跳 301 至 https://xn--1jichang-q55m.cc/（无多跳与死循环）
curl -I http://xn--1jichang-q55m.cc/
curl -I https://www.xn--1jichang-q55m.cc/

# 3. 爬虫核心入口均返回 200 且 Content-Type 正确
curl -I https://xn--1jichang-q55m.cc/robots.txt
curl -I https://xn--1jichang-q55m.cc/sitemap.xml
curl -I https://xn--1jichang-q55m.cc/rss.xml
curl -I https://xn--1jichang-q55m.cc/pagefind/pagefind.js
curl -I https://xn--1jichang-q55m.cc/brand/og-cover.png

# 4. 不存在的路径必须返回真实 HTTP 404（禁止 200 软 404 或 301 到首页）
curl -I https://xn--1jichang-q55m.cc/non-existent-check-404/
```

---

## 第 1 步：Google Search Console（GSC）接入

1. 访问 [Google Search Console](https://search.google.com/search-console) 并添加资源：
   - **优先推荐「网域（Domain）」资源类型**：输入 `xn--1jichang-q55m.cc`（自动覆盖全部协议与子域），按提示在域名 DNS 管理后台添加 TXT 记录完成验证。
   - **备选「网址前缀（URL Prefix）」资源类型**：输入 `https://xn--1jichang-q55m.cc/`，获取 `google-site-verification` 验证码后，在构建环境变量中配置：
     ```bash
     SITE_VERIFY_GOOGLE="<真实验证码>" npm run build
     ```
     （`docs/.vitepress/config.mts` 已预置零占位符钩子，未设置时不会输出任何空或虚假标签。）
2. 验证成功后，在左侧 **索引编制 → 站点地图（Sitemaps）** 提交：
   `https://xn--1jichang-q55m.cc/sitemap.xml`
3. 使用 **网址检查（URL Inspection）** 优先测试以下 6 个核心入口的实时抓取与渲染结果（不代表强制加速收录，仅用于核实 Googlebot 可见内容与结构化数据无报错）：
   - `https://xn--1jichang-q55m.cc/`
   - `https://xn--1jichang-q55m.cc/prices/`
   - `https://xn--1jichang-q55m.cc/brands/guangsuyun/`
   - `https://xn--1jichang-q55m.cc/guides/one-yuan/`
   - `https://xn--1jichang-q55m.cc/tools/quote-checker/`
   - `https://xn--1jichang-q55m.cc/sitemap/`

---

## 第 2 步：Bing Webmaster Tools 与 IndexNow 接入

1. 访问 [Bing Webmaster Tools](https://www.bing.com/webmasters)：
   - 若已完成 GSC 验证，可直接选择 **Import from Google Search Console** 一键导入。
   - 若独立验证，可配置构建环境变量：
     ```bash
     SITE_VERIFY_BING="<真实 msvalidate.01 验证码>" npm run build
     ```
2. 在 **Sitemaps** 提交 `https://xn--1jichang-q55m.cc/sitemap.xml`。
3. **配置 IndexNow（可选，强烈建议用于后续价格快照与内容变更增量通知）**：
   - 本地生成 32 位十六进制随机密钥（示例命令：`openssl rand -hex 16`）。
   - 在 `docs/public/` 下创建同名验证文件 `docs/public/<你的真实密钥>.txt`，文件内容仅包含 `<你的真实密钥>`（无多余空格）。
   - 重新执行 `npm run build` 并部署，先确认 `curl https://xn--1jichang-q55m.cc/<你的真实密钥>.txt` 返回 HTTP 200 且正文与密钥完全一致。
   - 执行安全演练（不发起外网请求）：
     ```bash
     INDEXNOW_KEY="<你的真实密钥>" npm run indexnow
     ```
   - 确认无误后，人工执行首次提交或后续增量单页提交：
     ```bash
     # 全量提交（80 条规范 URL，已自动去重与排除 404/search）
     INDEXNOW_KEY="<你的真实密钥>" node scripts/indexnow.mjs --submit

     # 仅提交本次更新的特定页面
     INDEXNOW_KEY="<你的真实密钥>" node scripts/indexnow.mjs --submit --urls=/prices/,/brands/guangsuyun/
     ```

---

## 第 3 步：百度搜索资源平台接入

1. 访问 [百度搜索资源平台](https://ziyuan.baidu.com/)，添加网站 `https://xn--1jichang-q55m.cc`（注意协议选择 `HTTPS`）。
2. 验证归属（二选一）：
   - **HTML 标签验证**：配置环境变量 `SITE_VERIFY_BAIDU="<真实验证码>"` 后重新构建部署。
   - **文件验证**：将百度下载的验证 HTML 文件放入 `docs/public/` 后构建部署。
3. 验证完成后：
   - 在 **普通收录 → Sitemap** 提交 `https://xn--1jichang-q55m.cc/sitemap.xml`（若账户具备该权限）。
   - 在 **抓取诊断** 对首页 `/` 与核心价格页 `/prices/` 发起一次诊断，核实 Baiduspider 获取到完整静态 HTML（含价格表与核心正文，无需执行 JS）。
   - 后续重要更新可通过普通收录接口手工提交变更 URL，严禁提交 `404`、空筛选参数页或重复路径。

---

## 第 4 步：神马 / UC / 夸克站长平台接入（按需）

1. 访问神马站长平台添加 `https://xn--1jichang-q55m.cc`。
2. 配置环境变量 `SITE_VERIFY_SHENMA="<真实验证码>"` 完成标签验证（或采用官方验证文件放入 `docs/public/`）。
3. 提交 `https://xn--1jichang-q55m.cc/sitemap.xml` 并验证移动端（360px / 390px）首屏渲染无横向溢出。

---

## 第 5 步：上线后 7 天 / 28 天真实数据复盘规范

- **严禁事项**：不得虚构收录数量、搜索展示量、点击率、关键词排名或 AI 引用次数；不得在未开启真实统计前捏造增长曲线。
- **7 天检查点**：核查 GSC / Bing 索引覆盖率报告，排查 `Excluded`、`Crawled - currently not indexed`、软 404 或 Canonical 改写告警。
- **28 天检查点**：导出真实搜索查询词、展示/点击数据及 CrUX 现场 Core Web Vitals（LCP / CLS / INP），对照 `data/keywords/` 识别高展示低点击页面并按单页精准更新 `dateModified`。
- **增量维护边界**：单页内容修订时，仅更新被修改页面的 `dateModified`（保持 `YYYY-MM-DD`），严禁为刷时间而批量改动未修改页面的 `<lastmod>`。
