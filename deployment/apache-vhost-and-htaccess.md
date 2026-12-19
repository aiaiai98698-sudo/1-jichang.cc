# Apache 静态部署与 Cloudflare Pages 双平台配置说明

## 1. 静态构建产物目录

执行 `npm run build` 后，完整可部署静态产物输出至：

```text
docs/.vitepress/dist/
```

产物包含：全部静态 HTML、CSS/JS、`brand/` 与 `evidence/` WebP 图像、`pagefind/` 中文全文索引、`sitemap.xml`、`rss.xml`、`robots.txt`、`404.html`、Apache `.htaccess` 以及 Cloudflare Pages `_headers`。

---

## 2. Apache 2.4 部署要求与模块依赖

`docs/public/.htaccess` 已自动打包进 `docs/.vitepress/dist/.htaccess`，包含：

- **目录索引与真实 404**：`DirectoryIndex index.html` 与 `ErrorDocument 404 /404.html`（严禁将不存在路径软重定向回首页）。
- **规范域名与 HTTPS**：仅匹配 `xn--1jichang-q55m.cc` / `www.xn--1jichang-q55m.cc` 并兼顾反代 `X-Forwarded-Proto`，避免循环重定向。
- **Pagefind 静态索引 MIME**：显式声明 `.wasm`、`.pf_fragment`、`.pf_index`、`.pf_meta`、`.json`、`.webp`。
- **安全与缓存头**：启用 `nosniff`、`SAMEORIGIN`、`Permissions-Policy` 与分层缓存，且**绝不写入 `X-Robots-Tag: noindex`**。

### 模块依赖与降级兼容方案

| Apache 模块 | 用途 | 宿主不支持时的兼容处理 |
|---|---|---|
| `mod_rewrite` | 规范域名与 HTTPS 301 | 在上游 CDN / Nginx 反代层完成 HTTPS 与 `www` 跳转，`.htaccess` 已用 `<IfModule>` 包裹不会报错 |
| `mod_headers` | 安全头与 Cache-Control | 在主机面板或 Cloudflare 规则层配置响应头，站点仍可正常访问 |
| `mod_deflate` | Gzip 文本压缩 | 开启 CDN 边缘压缩（Gzip/Brotli）即可 |
| `mod_mime` | Pagefind 与 WebP MIME | 确保服务器全局 `mime.types` 包含 `.wasm` 与 `.webp` |

### 生产上线前域名/DNS/SSL 实测核验清单（禁止假定已完成）

1. 核验中文域名 `1元jichang.cc`（Punycode：`xn--1jichang-q55m.cc`）注册到期与解析状态。
2. 核验 `A/AAAA` 或 `CNAME` 记录指向目标服务器且 SSL 证书覆盖 `xn--1jichang-q55m.cc`。
3. 核验 `https://xn--1jichang-q55m.cc/404-test-url/` 返回真实 HTTP `404` 状态码而非 `200` 或 `301` 回首页。
4. 核验 `/pagefind/pagefind.js` 与 `/pagefind/pagefind-ui.js`（及 `.pf_fragment`）返回 HTTP `200`。

---

## 3. Cloudflare Pages 零配置部署

仓库已内置：
- `.node-version`（`22`）与 `package.json` `"engines": { "node": ">=20" }`
- 构建命令：`npm run build`
- 输出目录：`docs/.vitepress/dist`
- 响应头规则：`docs/public/_headers`（构建自动复制至 `dist/_headers`）

如需构建临时不收录的内部预览环境，在部署环境变量中设置 `INDEXABLE=false`（或本地执行 `npm run build:preview`）。
