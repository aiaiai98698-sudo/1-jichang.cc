# 1元机场 运维、增量数据更新与搜索反馈维护指南

## 1. 日常增量更新流程（新增品牌 / 调整价格 / 更新链接）

原始授权 TXT 文件存放在被 `.gitignore` 保护的 `private-sources/txt/` 目录，绝不进入公开仓库或静态构建产物。

当母档案或品牌资料更新后，按以下 6 步增量执行：

```bash
# 1. 重新解析授权 TXT 并更新 data/ 统一数据底座与 DATA-AUDIT.md
npm run data:import

# 2. 比对本次更新与上一次基线的价格、品牌与冲突差异
npm run data:diff

# 3. 校验数据完整性、成本计算单元测试与 IDNA/推广链接
npm run data:validate
npm run test

# 4. 仅重建 33 家数据驱动品牌页（绝不覆盖手写的光速云旗舰研究页）
node scripts/generate-brand-pages.mjs

# 5. 执行全量构建（含 Pagefind、真实 lastmod Sitemap 与 RSS）与全部 8 项审计
npm run check

# 6. 执行多视口浏览器验收
npm run test:e2e
```

## 2. 索引模式切换

- **生产构建（默认开启收录 `indexable: true`）**：`npm run build` 或 `npm run build:production`
- **本地/测试预览构建（强制 `noindex, nofollow` 与 `Disallow: /`）**：`npm run build:preview`

## 3. 站长平台验证与搜索增长反馈

- 零占位符验证钩子：在部署环境变量中按需配置 `SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA`（未配置时不会输出任何空 `<meta>` 标签）。
- IndexNow 推送：`npm run indexnow` 默认以 `--dry-run` 安全模式运行；仅在生产上线获得授权并设置 `INDEXNOW_KEY` 后执行 `node scripts/indexnow.mjs --submit`。
- 匿名事件钩子：前端已预留 `window` 自定义事件 `yiyuan:analytics`（涵盖 `affiliate_clicked` 等交互点），不收集订阅链接、账号密码或支付凭据；后续可在获批后按需对接无 Cookie 合规统计。

## 4. 大体积图片仓库推送 GitHub 命令

本仓库包含 24 份实测 WebP 原图，后续经您授权推送 GitHub 时建议使用大缓冲 HTTP/1.1 参数：

```bash
git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push -u origin main
```
