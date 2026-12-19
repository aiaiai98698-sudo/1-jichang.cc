# Playwright 多视口浏览器验收报告

- **执行时间**：2026-12-19
- **浏览器引擎**：本地 Chrome Headless（动态空闲端口隔离预览）
- **控制台错误**：0
- **资源加载失败**：0

## 验收用例清单

- PASS: Homepage + all 6 MegaMenu dropdowns verified 100% inside viewport (0 clipping)
- PASS: QuoteCalculator verified 99元->8.25元/月, 147元->12.35个月, 5元/50GB->0.1000元/GB & unknown renewal
- PASS: QuoteCalculator URL query deep-link auto-hydration verified (109元/年 -> 9.08元/月)
- PASS: BudgetTruthFilter returns strict 0 results for 1元 truly-monthly budget
- PASS: RenewalCouponChecker reports AMM discount as unknown without fabrication
- PASS: Guangsuyun exact affiliate URL, 6 evidence images & commercial-off independent usability verified
- PASS: Article layout verified (/guides/first-purchase/: 28 live TOC links, 8 quick-jump pills, 3 scroll-wrapped tables)
- PASS: Search + Pagefind verified all 11 required queries (1元, 一元机场, 5元, 光速云, 99元, 147, AMM, 年付, 流量单价, 续费, Clash)
- PASS: Invalid URL returns true HTTP 404 (no soft-404)
- PASS: All 9 viewports (320, 360, 390, 430, 768, 1024, 1280, 1440, 1920px) verified with 0 horizontal overflow + mobile 390px screenshots
- PASS: Static HTML core prose & pricing tables 100% readable with JavaScript disabled

## 真实运行截图留痕

- `reports/screenshots/desktop-1440-home.png`
- `reports/screenshots/desktop-1440-quote-checker.png`
- `reports/screenshots/desktop-1440-guangsuyun.png`
- `reports/screenshots/mobile-390-home.png`
- `reports/screenshots/mobile-390-guangsuyun.png`
