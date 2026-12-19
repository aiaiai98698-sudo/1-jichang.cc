---
title: 28 款第三方代理客户端大全与跨平台费用兼容百科
seoTitle: 机场代理客户端大全：28款Windows/macOS/Android/iOS/Linux/OpenWrt软件兼容指南
description: 完整收录28款主流第三方代理客户端（Clash Verge Rev、Mihomo、v2rayN、v2rayNG、FlClash、Shadowrocket、Stash、sing-box、Hiddify、Karing、OpenClash等），聚焦平台支持、内核与附加软件成本。
breadcrumbTitle: 客户端百科
wide: true
schemaType: TechArticle
evidenceType: user_supplied
reviewStatus: pending_human_review
datePublished: 2026-12-19
dateModified: 2026-12-19
sourceNote: 完整导入《通用机场代理客户端大全与 SEO/GEO/AEO 知识库 V2.0》（50 条平台记录归并为 28 个独立软件实体）。
---

# 28 款第三方代理客户端大全与跨平台费用兼容百科

<div class="answer-box">
  <div class="answer-box-eyebrow">消费决策先决条件</div>
  <p>在购买任何 19–25 元月付、79–99 元轻度年付或一次性不限时套餐之前，务必先完成三项客户端先决核查：<strong>第一，您手头全部设备（Windows、macOS、Android、iOS/iPadOS、Linux、OpenWrt 软路由）分别装哪款活跃维护软件；第二，目标机场的目标低价档位是否开放第三方标准订阅链接（而非强制闭源专属客户端）；第三，iOS 或 macOS 端的商业付费软件购置费是否已计入您的首年总账单。</strong>必须牢记：<strong>代理客户端软件本身不包含任何代理节点与流量，机场套餐也几乎从不附赠 App Store 商业客户端授权。</strong></p>
</div>

许多新手在选购低价代理服务时，把全部精力花在对比“20 元 120GB 还是 25 元 150GB”，却忽略了**客户端软件选型与兼容门槛**同样直接决定消费体验与真实总支出。有人买完套餐才发现老电脑上装的旧版 Clash for Windows 早已停更、根本打不开 VLESS 或 AnyTLS 订阅；有人在安卓应用商店不小心下了同名第三方仿冒版 NekoBox 引发安全隐患；还有人给家里买了支持 OpenClash 的软路由，结果订购的却是明确不提供第三方订阅链接的专属客户端品牌。

本百科将《通用机场代理客户端大全与知识库 V2.0》中的 **50 条平台记录**严格去重归并为 **28 款独立第三方软件实体**，下方先提供实时可筛选的官方入口核查组件，随后从六大平台深度选型矩阵、Mihomo / Xray / sing-box 三大内核架构对比、苹果生态隐藏软件成本核算、停更/改名软件平滑迁移清单，以及安全下载与订阅导入标准作业流程（SOP）五大维度展开完整消费解析。

## 一、全部 28 款代理客户端实时筛选与官方入口核查表

以下交互组件直接读取 `data/clients/clients.json` 全部 28 款客户端档案，支持按操作系统平台与关键词快速筛选，并附带官方项目页或官方商店核验入口：

<ClientCompatibility />

## 二、六大操作系统平台深度选型矩阵（28 款软件全景定位）

不同操作系统的权限模型、应用商店政策与硬件架构差异极大，不存在“一套软件无脑通吃全部六大平台且完全零门槛”的神话。下面我们将全部 28 款已入库客户端按六大平台逐一拆解，明确每款软件的真实定位、维护动态与避坑边界：

### 1. Windows 桌面平台（主力免费开源阵地，共 10 款支持）

Windows 是第三方代理客户端生态最成熟、且几乎**完全零软件购置费**的平台。入库支持 Windows 的客户端包括 **Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Hiddify、Karing、Clash Mi、Clash Party、v2rayA、sing-box for Desktop**。

| 推荐定位与适用人群 | 代表客户端（已入库） | 核心特点与维护要点 | 新手避坑警示 |
|---|---|---|---|
| **Clash YAML 规则派主力** | Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Party | 基于 Mihomo（原 Clash Meta）生态，完美支持规则分流、策略组测速、系统代理与 TUN 模式；**Clash Party** 为更名后现用项目名（保留旧别名）；**FlClash** 原仓库已跳转至 `concord-net/FlClash` | 彻底卸载已归档停更的旧版 Clash for Windows；安装 TUN 服务模式需确认管理员权限及防火墙放行 |
| **多核心全能派** | v2rayN、Hiddify、Karing、Clash Mi | **v2rayN** 支持 Xray 与 sing-box 等多核心切换，适合单节点/混合协议精细管理；**Hiddify / Karing / Clash Mi** 覆盖五大主流系统，适合多设备界面统一 | 核对 v2rayN 所选核心版本是否支持目标机场最新协议；切勿把桌面端 v2rayN 与安卓端 v2rayNG 混为一谈 |
| **极客/轻量桌面派** | sing-box for Desktop、v2rayA | **sing-box for Desktop** 为官方原生桌面入口；**v2rayA** 为 Web 界面管理客户端，适合熟悉浏览器后台配置的进阶用户 | 官方原生 sing-box 客户端更偏向原生 JSON 配置语法，纯新手导入传统 Clash YAML 时需额外注意转换 |

### 2. macOS 平台（开源免费与商业调试并存，共 11 款支持）

入库支持 macOS 的客户端涵盖 **Clash Verge Rev、FlClash、v2rayN、Clash Nyanpasu、Hiddify、Karing、Clash Mi、Clash Party、v2rayA**，以及 macOS 专属的两款重磅软件——**Surge Mac** 与 **sing-box for macOS（SFM）**。

- **CPU 架构二选一必查**：下载任何开源桌面安装包（`.dmg`）前，务必点击苹果菜单查看芯片类型：M1/M2/M3/M4 系列选 **`arm64` / Apple Silicon**，老款英特尔芯片选 **`x86_64` / Intel**。装错架构虽可能通过 Rosetta 转译勉强运行，但会显著增加内存占用与网络转发延迟。
- **免费开源方案已能满足 95% 个人需求**：对于普通办公、学术检索与海外 AI 编程，免费的 **Clash Verge Rev** 或 **FlClash** 在 macOS 上已具备极其完善的系统代理、增强模式（TUN）与规则覆写能力，完全没有必要在预算紧张时为了“仪式感”购买昂贵的专业商业网络调试软件。
- **商业软件分发渠道核查**：根据官方核对记录，**Surge Mac** 属于面向专业网络调试与规则定制的商业授权软件，且官方购买说明明确指出 **Surge Mac 并非通过 Mac App Store 分发**，而是经由官方网站独立发布与授权。购买前需结合自身是否真的需要深度抓包、MitM 调试与跨设备规则同步来评估投入产出比。

### 3. Android 移动端（开源免费全覆盖，共 8 款支持）

入库支持 Android 的客户端包括专注安卓生态的 **v2rayNG、Clash Meta for Android、NekoBox for Android（已归档）、sing-box for Android**，以及跨平台阵营的 **FlClash、Hiddify、Karing、Clash Mi**。

- **主力推荐格局**：如果您偏爱简洁稳定的 Xray/v2fly 节点列表管理，首选 **v2rayNG**；如果您习惯机场下发的 Clash YAML 规则分流，首选 **FlClash** 或 **Clash Meta for Android**（官方包名 `com.github.metacubex.clash.meta`）；如果您需要同时导入多家不同格式订阅或追求全平台统一体验，可考虑 **Karing**、**Hiddify** 或 **sing-box for Android**。
- **最高级别安全警示（NekoBox for Android）**：根据本站客户端库核验记录，**NekoBox for Android 原开源项目已于 2026-11-21 正式归档停止维护，且原资料明确记录其同名 Google Play 商店版本存在被第三方控制的严重安全警告**。仍在手机上使用旧版 NekoBox 的用户，应立即按本文第五节的迁移清单切换至 v2rayNG、FlClash 或 Clash Meta for Android，绝不要在商店更新或下载来历不明的同名包。
- **APK 架构与省电保活**：现代安卓手机基本为 **`arm64-v8a`** 架构；在国产定制安卓系统上，配置完成后需为代理软件开启“允许后台高耗电 / 锁定最近任务 / 关闭自动冻结”，否则息屏 5 分钟后系统强杀 VPN 进程会导致微信消息卡顿或海外 AI 断连。

### 4. iOS / iPadOS 苹果移动端（隐性软件费高发区，共 11 款支持）

iOS / iPadOS 是所有六大平台中**最容易产生预期外额外支出**的系统。入库共 11 款软件，明显分化为“App Store 商业付费阵营”与“免费/开源分发阵营”：

| 阵营类别 | 已入库代表软件 | 核心能力与定位 | 消费者费用与获取边界 |
|---|---|---|---|
| **App Store 主流商业付费软件** | **Shadowrocket、Stash、Quantumult X、Surge 5** | **Shadowrocket** 是最普及的轻量规则全能入口；**Stash** 深度兼容 Clash 风格规则与覆写；**Quantumult X** 擅长高级重写、脚本与 DNS 定制；**Surge 5** 主打专业级移动网络诊断与规则引擎 | 均需通过非中国大陆区 Apple ID 在官方 App Store 单独付费购买或进行应用内购买；**具体地区商店实时售价与内购授权以官方商店页面为准，与机场套餐费用完全独立** |
| **开源/免费及多模式商店软件** | **Hiddify、Karing、Clash Mi、sing-box for iOS（SFI）、Streisand、Potatso、OneClick** | **Karing / Hiddify / Clash Mi** 支持跨平台统一配置；**sing-box for iOS** 遵循官方 SFI 命名体系；**Streisand** 覆盖 VLESS/VMess/Trojan/Hysteria 等多协议；**Potatso** 商店资料称兼容 Mihomo 并列出月/年/一次性购买选项；**OneClick** 定位轻量基础协议 | 大多数基础使用免费（部分软件如 Potatso 含商店订阅或一次性内购选项），但仍受不同地区 App Store 上架政策动态影响，下载前务必通过官方项目页核对最新商店入口与真实开发者身份 |

### 5. Linux 桌面与服务器平台（共 10 款支持）

入库覆盖 Linux 的客户端包括 **Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Hiddify、Karing、Clash Mi、Clash Party、v2rayA、sing-box for Desktop**。

- **桌面图形环境（Ubuntu/Fedora/Arch 等）**：优先选择提供标准 `.deb`、`.rpm` 或 `AppImage` 发行版的 **Clash Verge Rev** 或 **FlClash**，一键配置系统代理与 TUN 网卡。
- **无桌面环境 / 局域网服务器 / 远程开发机**：优先选择 **v2rayA**（通过本地或内网浏览器 Web UI 管理 Xray 核心与透明代理）或直接结合 **sing-box / Mihomo** 核心服务运行。在 Linux 上开启透明代理或 TUN 模式时，务必留意 `root`/网络权限能力（`CAP_NET_ADMIN`）以及本地 `systemd-resolved` 的 DNS 端口冲突排查。

### 6. OpenWrt 软路由平台（全家透明代理，共 4 款专用插件）

对于希望电视机、游戏主机（PS5/Switch/Xbox）与全家手机无需逐台安装客户端的用户，OpenWrt 软路由是终极方案。但入库 4 款软路由插件对**固件版本、Linux 内核、防火墙框架与硬件架构**有着极其严苛的前置要求，绝不可盲目通刷：

| OpenWrt 插件 | 底层核心 | 严苛硬件与固件前置条件 | 核心避坑点 |
|---|---|---|---|
| **OpenClash** | Mihomo / Clash | 依赖较多（Ruby/核心组件），对老旧 16MB 闪存硬路由极不友好 | 需预留充足 ROM 闪存与 RAM 内存（建议至少 128MB 闪存 / 256MB+ 内存的软路由或高性能硬路由） |
| **PassWall2** | Xray / sing-box 多核心 | OpenWrt LuCI 界面管理，支持按局域网设备精细访问控制 | 适合偏好节点分流与多核心灵活切换的玩家，需核对对应固件包管理器（`opkg` 或新版 `apk`） |
| **Nikki** | Mihomo 透明代理 | **项目 README 明确要求：OpenWrt 不低于 24.10、Linux 内核不低于 5.13、且必须使用 `firewall4`** | 旧版 OpenWrt 21/22/23 或仍使用旧 `iptables` 防火墙的固件**无法直接安装运行** |
| **HomeProxy** | sing-box 路由代理 | **项目说明明确限定定位 ImmortalWrt，且指向 ARM64 / AMD64 架构** | **绝不能将其误认为适配全部普通 OpenWrt 路由器设备**，MIPS 老路由无法直接使用 |

**软路由用户的套餐前置红线**：无论您的软路由性能多强，如果购买了 [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[SOGO云](/brands/sogoyun/)、[闪跃](/brands/flashleap/) 或 [全球云](/brands/globalcloud/) 这类明确不提供第三方标准订阅链接的专属客户端品牌，软路由都无法直接导入使用！下单前请务必先核查品牌单页的第三方订阅支持状态。

## 三、全部 28 款已入库代理客户端逐一档案速查表（零遗漏全览）

为了方便跨平台用户快速比对每一款软件的真实定位、系统覆盖、底层核心与收费口径，下表完整汇总本站 `data/clients/clients.json` 归并后的全部 **28 款独立第三方软件实体**（按桌面综合、安卓专精、苹果移动、苹果桌面、通用多端及 OpenWrt 软路由六组排列）：

| 编号 | 客户端名称 | 支持平台 | 核心架构与核验特性摘要 | 费用模式口径 |
|---:|---|---|---|---|
| 1 | **Clash Verge Rev** | Windows / macOS / Linux | 基于 Mihomo 内核，支持 Clash YAML 规则、系统代理与 TUN 模式，桌面端活跃主力 | 开源免费分发 |
| 2 | **v2rayN** | Windows / macOS / Linux | 支持 Xray、sing-box 等多核心切换，适合单节点管理与多协议精细调试 | 开源免费分发 |
| 3 | **FlClash** | Windows / macOS / Android / Linux | 基于 ClashMeta 跨平台规则管理；原仓库已跳转至 `concord-net/FlClash` | 开源免费分发 |
| 4 | **Clash Nyanpasu** | Windows / macOS / Linux | 面向桌面端配置增强与多内核切换管理，适合旧 Clash 用户迁移 | 开源免费分发 |
| 5 | **Hiddify** | Windows / macOS / Android / iOS / Linux | 覆盖五大系统，资料列 sing-box、Xray 与多协议配置导入 | 开源免费分发 |
| 6 | **Karing** | Windows / macOS / Android / iOS / Linux | sing-box 系五端跨平台客户端，支持 Clash 与 sing-box 路由规则及多订阅管理 | 开源免费分发 |
| 7 | **Clash Mi** | Windows / macOS / Android / iOS / Linux | 明确覆盖五类系统的 Mihomo 跨平台图形客户端，兼容标准 YAML 配置 | 开源免费分发 |
| 8 | **Clash Party** | Windows / macOS / Linux | 现已正式更名为 Clash Party（保留旧别名），支持桌面配置迁移与规则覆写 | 开源免费分发 |
| 9 | **v2rayNG** | Android | 经典安卓客户端，支持 Xray 与 v2fly 核心，注意与桌面端 v2rayN 区分 | 开源免费分发 |
| 10 | **Clash Meta for Android** | Android | 官方仓库规则隧道应用，认准包名 `com.github.metacubex.clash.meta` | 开源免费分发 |
| 11 | **NekoBox for Android** | Android | **历史风险提醒：原项目已于 2026-11-21 归档，且同名 Google Play 版本存在被第三方控制警告** | 开源已归档（建议迁移） |
| 12 | **sing-box for Android** | Android | sing-box 官方安卓图形客户端，采用原生 JSON 配置规范 | 开源免费分发 |
| 13 | **Shadowrocket** | iOS / iPadOS | 苹果端普及度最高的轻量规则代理与订阅管理工具，不附送任何机场节点 | App Store 付费软件 |
| 14 | **Stash** | iOS / iPadOS | 深度兼容 Clash 风格规则、策略组与覆写，适合习惯桌面 Clash 规则的苹果用户 | App Store 付费软件 |
| 15 | **Quantumult X** | iOS / iPadOS | 主打高级规则、请求重写、脚本与 DNS 深度定制，适合高阶网络折腾玩家 | App Store 付费软件 |
| 16 | **Surge 5** | iOS / iPadOS | 面向移动端的专业级网络诊断、抓包与规则引擎，采用应用内购授权模式 | App Store 付费/内购 |
| 17 | **sing-box for iOS** | iOS / iPadOS | 官方 Apple 体系（SFI）客户端，商店名称与分发渠道可能变化，须从官方文档复核入口 | 开源/免费分发 |
| 18 | **Streisand** | iOS / iPadOS | 苹果端多协议工具，资料列举 VLESS、VMess、Trojan 与 Hysteria 等支持 | 免费分发（按商店核对） |
| 19 | **Potatso** | iOS / iPadOS | 商店资料称兼容 Mihomo，提供月订阅、年订阅或一次性购买模式（旧描述属历史资料） | 商店免费下载/含订阅内购 |
| 20 | **OneClick** | iOS / iPadOS | 轻量基础客户端，商店资料列 Shadowsocks、Trojan、VMess 及订阅链接能力 | 免费分发（按商店核对） |
| 21 | **Surge Mac** | macOS | 桌面专业网络调试与规则工具，**官方明确并非 Mac App Store 分发**，经官网独立授权 | 官网商业付费授权 |
| 22 | **sing-box for macOS** | macOS | 官方 Apple 体系（SFM）独立安装包，下载前需按芯片核对 arm64 与 Intel 架构 | 开源免费分发 |
| 23 | **v2rayA** | Windows / macOS / Linux | 基于 Web 界面管理的 Xray 系客户端，非常适合 Linux 主机与服务器透明代理场景 | 开源免费分发 |
| 24 | **sing-box for Desktop** | Windows / Linux | sing-box 官方桌面图形客户端入口，需与纯命令行核心程序区分 | 开源免费分发 |
| 25 | **OpenClash** | OpenWrt | 经典的 OpenWrt 路由规则代理插件，支持 Mihomo/Clash 生态，需核对闪存与依赖 | 开源免费分发 |
| 26 | **PassWall2** | OpenWrt | OpenWrt LuCI 多核心（Xray/sing-box）代理应用，支持局域网精细访问控制 | 开源免费分发 |
| 27 | **Nikki** | OpenWrt | 轻量 Mihomo 透明代理插件，**硬性要求 OpenWrt ≥24.10、Linux 内核 ≥5.13 与 firewall4** | 开源免费分发 |
| 28 | **HomeProxy** | OpenWrt（ImmortalWrt） | sing-box 路由代理，**明确限定定位 ImmortalWrt 且指向 ARM64/AMD64**，不适配全量 OpenWrt | 开源免费分发 |

## 四、Mihomo vs Xray vs sing-box：三大底层内核消费级对比

打开 28 款客户端的“核心设置”页面，您几乎一定会遇到三个高频英文词：**Mihomo（原 Clash Meta）**、**Xray（含 v2fly 生态）** 与 **sing-box**。它们才是真正负责加密、分流和连接节点的底层发动机。普通消费者无需读懂源码，只需看懂下表就能精准避开“订阅导入失败”与“协议不兼容”：

| 对比维度 | Mihomo（原 Clash Meta） | Xray（含 v2fly 系） | sing-box |
|---|---|---|---|
| **代表图形客户端** | Clash Verge Rev、FlClash、Clash Mi、Clash Party、Stash、OpenClash、Nikki | v2rayN、v2rayNG、v2rayA、PassWall2 | sing-box 官方全平台客户端（SFI/SFM/Desktop/Android）、Karing、Hiddify、HomeProxy |
| **默认配置文件格式** | **YAML**（人类可读性强，中文机场最普及的一键订阅格式） | **JSON / 分享链接列表**（单节点分享链接直观，适合逐条管理） | **原生 JSON**（结构现代严格，部分跨平台前端如 Karing 兼容直接导入 Clash 规则） |
| **现代协议覆盖能力** | 极全面：Shadowsocks、VLESS（含 Reality）、Trojan、Hysteria 2、较新版本支持 AnyTLS | 强项在 VLESS / VMess / Trojan / Shadowsocks 与 XTLS-Reality 原生引领 | 极其全面且更新极快：全面覆盖 SS、VLESS、Trojan、Hysteria 2、TUIC、AnyTLS 等新协议 |
| **规则分流与策略组体验** | **生态最成熟**：海量现成中文分流规则、延迟自动测速切换、故障转移、规则覆写脚本 | 基础路由分流稳定，但在图形端做复杂策略组自动测速的易用度略逊于 Mihomo 系 | 规则集（Rule-set 二进制格式）内存占用极低，非常契合低内存软路由与苹果移动端内存限制 |
| **对普通低预算用户的核心意义** | **最省心通用基准**：绝大多数开放订阅的机场默认提供 Clash/Mihomo 订阅，导入即用 | **最稳健备选工具**：遇到单节点分享链接或 VLESS-Reality 特殊参数调试时兼容性极佳 | **未来趋势与多协议保底**：遇到 AnyTLS 或极新协议导致旧软件报错时，sing-box 系通常最快跟进支持 |

## 五、隐藏的苹果生态成本核算：把客户端软件费算进首年总账单

在 [93 条月付价格分布调查报告](/research/price-reports/) 中，我们看到许多用户被“79–99 元/年轻度年付小包”吸引。但如果您的主力设备包含 **iPhone、iPad 或 MacBook**，却忽略了苹果生态独特的软件获取成本，首年真实账单往往会远超心理预期。

### 苹果生态三类隐性附加成本拆解

1. **海外区 App Store 商业软件一次性买断或内购成本**：Shadowrocket、Stash、Quantumult X 与 Surge 5 均不在中国大陆区 App Store 上架，需要借助合规的非大陆区 Apple ID 购买。不同地区商店的币种定价与税率存在差异（本站绝不虚构固定美元或人民币定价，实际请以官方实时商店页面为准），但对预算仅有 80–100 元/年的极低预算用户而言，一款商业软件的购置费就可能相当于**半年甚至一整年的代理流量费**。
2. **多平台重复购置问题**：在苹果生态中，iOS 端付费软件授权与 macOS 端往往并不互通（例如 **Surge 5** 走 iOS App Store 授权，而 **Surge Mac** 走官网独立商业授权体系，属于完全独立的两笔开支）。好在 macOS 端拥有 **Clash Verge Rev、FlClash、v2rayN** 等极其优秀的免费开源客户端，绝大多数个人用户完全无需在 Mac 上重复花钱。
3. **非正规渠道“共享免费 Apple ID”引发的致命锁机风险**：为了省下几十元正版软件费，部分新手会在贴吧、网盘或电报群搜索所谓的“免费共享外区 Apple ID 下载小火箭”。**这是苹果生态最高危的操作陷阱！** 一旦有人误将该共享 ID 登录进系统的“设置 → iCloud”而非仅登录 App Store，或者遭遇恶意号主开启“查找我的 iPhone”远程锁定，您的整部 iPhone 将直接变砖并面临勒索。

### 苹果用户低预算合规省钱策略

- **策略 A（最稳妥平衡）**：在 iOS 端评估合规自建外区账号，优先尝试开源/免费客户端（如 **Karing、Hiddify、Clash Mi、sing-box for iOS** 或 **Streisand**），核对能否稳定导入目标机场订阅；若追求极致的省电与规则稳定性，再一次性正规购入一款主流基础软件（如 Shadowrocket）长期复用（软件买断后即使未来更换十家不同机场也无需重复花钱）。
- **策略 B（极简免折腾）**：如果您完全不打算折腾海外区 Apple ID，且没有 OpenWrt 软路由需求，在选购机场时可优先核查该品牌是否提供**合规且持续更新的官方客户端**，不过务必同时权衡闭源专属软件的局限性。
- **策略 C（桌面端坚决零软件费）**：无论 iPhone 上是否购买了付费软件，在 Windows、macOS、Android 与 Linux 端一律优先使用开源免费的 **Clash Verge Rev / FlClash / v2rayN / v2rayNG**，把宝贵的预算全部留给稳定的网络线路本身。

## 六、已停更、已归档与更名客户端平滑迁移清单

开源代理客户端的生命周期更迭非常快。如果您的电脑或手机里还装着三年前教程推荐的老旧软件，不仅会频繁遇到 **VLESS Reality、Hysteria 2、AnyTLS 协议导入失败**，更可能暴露在已知安全漏洞或第三方抢注仿冒包风险之下。请立刻对照下表完成资产清理与平滑迁移：

| 旧软件名称 / 风险状态 | 风险与停更事实说明 | 推荐无缝迁移目标（已入库活跃项目） | 迁移实操注意事项 |
|---|---|---|---|
| **旧版 Clash for Windows / 原 Clash 内核** | 经典原版项目早已归档停更，不再支持 VLESS、Hysteria 2、AnyTLS 等现代协议 | Windows/macOS/Linux → **Clash Verge Rev**、**FlClash** 或 **Clash Party** | 原有 Clash YAML 订阅链接可直接导入新软件；迁移后删除旧版残留开机启动项与旧 TUN 虚拟网卡驱动 |
| **NekoBox for Android（已归档）** | **原项目已于 2026-11-21 归档，且同名 Google Play 版本存在被第三方控制的安全警告** | Android → **v2rayNG**（Xray 派）、**FlClash** 或 **Clash Meta for Android**（Clash 派）、**Karing**（sing-box 派） | 彻底卸载旧版及任何非官方商店同名应用；若曾导入过敏感订阅链接，迁移后建议在机场后台顺手重置一次订阅 token |
| **FlClash 旧仓库地址** | 原仓库 `chen08209/FlClash` 访问已跳转至 `concord-net/FlClash` | 保留 **FlClash** 继续使用，但更新下载源需认准迁移后的官方跳转仓库 | 核对官方 Release 发布页，切勿在搜索引擎下载第三方二次打包的所谓“中文高速版” |
| **Clash Party 旧名称** | 项目已正式更名为 **Clash Party**（官方发布页留存历史发布记录） | 更新至 **Clash Party** 官方当前版本，或平行选用 **Clash Verge Rev** | 旧名称仅作为历史检索别名，切勿将已改名项目误判为仿冒或去第三方站点下旧版 |
| **旧版 v2rayN / v2rayNG 老核心** | 老版本内置旧 v2fly 内核不支持新版 Reality 与 sing-box 路由特性 | 从官方 GitHub Release 更新至最新 **v2rayN**（桌面）与 **v2rayNG**（安卓）并同步更新内置核心 | 覆盖升级前先导出备份自定义路由规则；确认桌面端（N）与安卓端（NG）各自独立更新 |
| **老旧 OpenWrt 插件与旧内核** | 老旧 SSR Plus+ 或旧 Clash 插件不支持现代协议与新版 `firewall4` | 固件升级至 OpenWrt 24.10+ 后迁移至 **Nikki** 或新版 **OpenClash / PassWall2**（ImmortalWrt ARM64/AMD64 可选 **HomeProxy**） | 路由器刷机升级前务必备份原厂固件与网络拨号配置，避免全家断网 |

## 七、多端局域网共享与常见客户端故障急救手册

买完套餐、装好客户端只是开始。在日常跨设备使用中，合理利用客户端内置的**局域网共享能力**能帮您省去重复购买额外软件或硬件的开支，同时掌握四类高频客户端故障的 1 分钟自救方法，能避免反复重装系统或误以为“机场挂了”而多花冤枉钱。

### 1. 零成本局域网共享（Allow LAN）：一台电脑带动游戏机与未装软件的手机

如果您家里有一台常开的 Windows 或 Mac 电脑已经装好了免费的 Clash Verge Rev、FlClash 或 v2rayN，而您只是偶尔想给 Nintendo Switch、PlayStation 5、智能电视，或是暂未折腾外区 Apple ID 的 iPhone/iPad 连一下海外网络，完全不需要花几百元买软路由：

1. **打开局域网共享开关**：在桌面客户端设置中开启“允许局域网连接（Allow LAN）”，记下混合代理端口（通常为 `7890` 或 `7897`）以及您电脑在家庭 Wi-Fi 下的局域网内网 IP（例如 `192.168.1.105`）。
2. **放行本机防火墙入站规则**：在 Windows Defender 防火墙或 macOS 防火墙中允许该代理客户端接收局域网连接，否则其他设备连过来会被直接拦截超时。
3. **在目标设备上手动填写 HTTP 代理**：打开手机或游戏机的 Wi-Fi 详情页 → 配置代理 → 手动 → 服务器填电脑内网 IP、端口填客户端混合端口。**用完切记关回“关闭代理”**，否则电脑一旦休眠或关机，手机就会立刻断网。

### 2. 四类最高频客户端“假断网”故障 60 秒自救法

| 常见故障现象 | 90% 的真实根因 | 60 秒无损修复步骤 |
|---|---|---|
| **关掉代理软件后，电脑浏览器全部提示“无法访问此网站”** | 强制杀进程或异常关机导致操作系统的“系统代理（127.0.0.1:7890）”残留未清除 | 重新打开客户端开关一次“系统代理”，或进入 Windows“设置 → 网络和 Internet → 代理”手动关闭“使用代理服务器”开关即可瞬间恢复 |
| **手机开着代理，微信发不出图、外卖定位失灵或国内银行 App 闪退** | 误开了“全局代理（Global）”或国产手机分应用代理把国内金融软件圈了进去 | 立刻切换为“规则模式（Rule）”，并在安卓客户端的“分应用代理（绕过模式）”里把银行、医保、政务、打车和国内支付 App 全部加入直连白名单 |
| **客户端点击“更新订阅”一直报超时或 SSL 握手失败** | 机场面板原订阅域名在本地直连环境下被干扰，或电脑系统时间不准 | 先尝试在客户端勾选“通过当前代理更新订阅”，并核对操作系统时钟误差不超过 30 秒；若仍失败，登录机场官网核查是否更换了新订阅域名 |
| **在安卓或 iOS 后台锁屏几分钟就断网，切回 App 又正常** | 手机系统激进的省电策略杀掉了后台 VPN 隧道进程，或开启了 iOS 低电量模式 | 安卓端关闭该客户端的电池优化、允许自启动并在多任务栏加锁；iOS 端确保内存占用轻量化（避免同时加载数十万条臃肿广告规则导致 iOS 15MB/50MB 网络扩展内存溢出闪退） |

## 八、客户端安全下载、订阅导入与防坑标准作业流程（SOP）

在低价机场消费者遇到的真实安全事故中，<strong>“在百度/必应搜客户端名字点进假官网，下载了捆绑木马或剪贴板劫持病毒的安装包”</strong>高居榜首。请严格遵循以下 6 步安全作业流程（SOP），彻底隔绝假冒客户端与配置错乱：

1. **第一步：绝不通过搜索引擎广告下载客户端**。务必从本站 [28 款客户端官方入口核查表](#一、全部-28-款代理客户端实时筛选与官方入口核查表) 进入对应开源项目的真实 **GitHub Releases** 页面或苹果官方 **App Store** 产品页；任何号称“Clash 中文官方高速下载站”的陌生网站，几乎全部是第三方广告打包站或恶意仿冒站点。
2. **第二步：核对系统架构与安装包哈希**。Windows 现代 64 位电脑选 `x64`/`amd64`；Mac 区分 `arm64`（M 系列）与 `x86_64`（Intel）；安卓手机主流选 `arm64-v8a`。有条件时可在终端校验下载文件的 `SHA-256` 值是否与官方 Release 页一致。
3. **第三步：直接复制原生订阅链接导入，拒绝陌生在线订阅转换**。登录机场控制台后，优先复制标注为“Clash / Mihomo 订阅”或“通用订阅”的原始链接直接粘贴进客户端。不要把含 `token` 的明文订阅链接交给来路不明的免费在线转换网站，防止流量被盗刷。
4. **第四步：立即确认代理模式为“规则模式（Rule）”而非“全局（Global）”**。导入节点并完成一次延迟测速后，第一件事是检查模式开关：保持 **规则分流（Rule）**，确保中国大陆网站、网银、国内网盘、国内 AI 工具（DeepSeek/可灵/即梦）全部直连，只让海外流量走代理。
5. **第五步：按需开启系统代理或 TUN 模式并验证分流生效**。普通浏览器访问只需开启“系统代理（System Proxy）”；若终端 CLI（如 Git、Claude Code、Codex）或特定桌面 App 无法连通，再开启 **TUN 虚拟网卡模式**，同时打开客户端实时连接日志（Connections）观察国内站点是否确实显示 `DIRECT`（直连），防止流量偷跑。
6. **第六步：建立双订阅主备容灾切换习惯**。现代客户端（Clash Verge Rev、FlClash、v2rayN、Shadowrocket、Karing 等）均支持同时管理多份订阅配置。若您有持续稳定的办公需求，建议在客户端内同时保留“主力月付/年付订阅”与“第二家品牌 100GB 一次性不限时备用订阅”，遇到主力临时维护时 3 秒即可一键切到备用节点，彻底告别工作中断。

## 九、品牌订阅策略与 28 款客户端适配对照（把机场档案与软件选型连起来看）

很多消费者已经熟记了 28 款第三方客户端的名字，也知道该装 Clash Verge Rev 还是 Shadowrocket，但在真正挑机场下单时依然踩坑——原因在于忽略了 <strong>“上游机场的订阅开放政策”直接决定了这 28 款第三方客户端能不能用得上</strong>。结合本站 `data/brands/brands.json` 对全部 34 家收录品牌的客户端政策核查，市场上的机场订阅形态清晰划分为四大类，对应完全不同的选型动作：

| 机场订阅形态分类 | 本站 34 家品牌档案中的典型案例 | 对 28 款第三方客户端的适配结果 | 消费者对应选型建议 |
|---|---|---|---|
| **类型 1：明确开放第三方通用订阅（或同时提供自研）** | [光速云](/brands/guangsuyun/)（列自研及 Clash/Shadowrocket）、[小明 Cloud](/brands/xiaoming-cloud/)（列 Clash/Shadowrocket）、[可信云](/brands/kexinyun/)（列第三方支持），以及列自研与第三方订阅的 [大佬云](/brands/dalaoyun/)、[极连云](/brands/jilianyun/)、[速界](/brands/speedworld/)、[光年梯](/brands/guangnianti/)、[梯子云](/brands/tiziyun/) 等 | 可适配 Clash Verge Rev、FlClash、v2rayN、v2rayNG、Shadowrocket、Stash、Karing 及 OpenWrt 软路由插件（仍须按具体套餐档位复核） | **多平台、AI 精细分流与软路由用户的首选组别**；下单前再核对一次最低价档是否同样开放订阅 |
| **类型 2：按套餐类型限制第三方订阅开放** | [快狸](/brands/kuaili/)（资料明确注明自研客户端为主，Clash 与 Shadowrocket 仅限一次性订阅） | 购买普通月付档时可能无法直接导入第三方客户端，仅限特定档位开放标准订阅 | 切忌看到品牌首页写着“支持 Clash”就直接买最便宜月付档，必须核对具体档位权益明细 |
| **类型 3：明确强制专属客户端、不提供通用订阅链接** | [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[SOGO云](/brands/sogoyun/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/) | **本页 28 款第三方客户端与 4 款 OpenWrt 软路由插件原则上均无法直接导入**，只能使用服务商提供的专属软件登录 | 仅适合不想折腾第三方配置、无软路由需求且接受闭源客户端的纯手机/电脑轻度用户；有软路由或自定义 AI 分流需求者应直接绕开 |
| **类型 4：新旧文档存在客户端归属冲突或信息缺失** | [无忧链接](/brands/worryfree/)、[Firefly](/brands/firefly/)（正文注明专属客户端但旧汇总提及第三方）；以及部分未明确列单的品牌 | 在官方实时结账页或工单核实之前，**绝不可默认自动兼容第三方客户端** | 购前先通过 [客户端兼容核查工具](/tools/compatibility/) 对照，并先买最低月付单月验证，绝不带着猜测冲年付 |

### 客户端日常维护与版本升级的三条防翻车原则

在长期使用 28 款第三方开源客户端的过程中，许多用户最头疼的问题不是首次安装，而是软件自动更新或系统大版本升级后突然无法联网。遵循以下三条维护原则，可以大幅降低日常折腾成本：

1. **升级客户端或核心前先导出本地覆写规则与订阅备份**：无论是 Clash Verge Rev 的全局扩展脚本、v2rayN 的自定义路由分流表，还是 OpenClash 与 PassWall2 的路由器配置，在大版本升级前务必花 10 秒导出备份。一旦新版出现兼容回退或配置文件字段变更，您可以立刻一键回滚到旧版稳定发行包。
2. **不要盲目追最新测试版（Alpha / Nightly），优先用稳定正式版（Stable Release）**：除非您手里的机场刚刚新增了 AnyTLS 或极新的实验协议且当前稳定版确实报错无法解析，否则日常办公主力设备应始终停留在官方标记为正式版（Latest Release）的发行包，避免测试版引入内存泄漏或 TUN 网卡断流缺陷影响正常工作。
3. **养成定期清理“已停更旧软件残留”的习惯**：同一台电脑上同时保留旧版 Clash for Windows、新版 Clash Verge Rev 与某机场自研客户端，极易造成 7890 端口冲突、系统代理被互相篡改以及开机后台多进程耗电。确认新客户端连续稳定运行一周后，应彻底卸载已淘汰的旧软件并重启一次操作系统清理残留驱动。

### 给多设备用户的终极省心架构备忘

如果您同时拥有一台 Windows/macOS 办公电脑、一部手机（Android 或 iOS）以及潜在的家庭软路由扩展计划，最不容易后悔的黄金法则是：**始终把“是否支持标准第三方通用订阅”设为筛选机场的一票否决项**。一旦锁定标准订阅，您的所有规则分流习惯、自定义 AI 节点策略组以及主备容灾切换体验，就可以在 28 款活跃开源客户端之间自由迁移复用，永远不会被单一服务商的专属 App 锁死。

## 第三方代理客户端常见问题（核查问答）

### Windows、macOS、Android 和 iOS 各自最适合新手的一站式免费客户端是什么？

在 Windows、macOS 和 Linux 桌面端，最适合新手的开源免费主力是 **Clash Verge Rev** 或 **FlClash**（习惯单节点列表管理可选 **v2rayN**）；在 Android 手机端，开源免费主力是 **v2rayNG**、**FlClash** 或 **Clash Meta for Android**；在 iOS 端，若暂不打算购买商业付费软件，可先核查开源跨平台方案（如 **Karing、Hiddify、Clash Mi** 或 **sing-box for iOS**）在当前地区商店的上架与适配情况。

### 为什么我买了 19–25 元的机场套餐，却在后台找不到 Clash 或 Shadowrocket 订阅链接？

因为并非所有机场品牌都开放第三方通用订阅。例如在本站 34 家品牌档案中，隐形人、灵猫网络、SOGO云、闪跃与全球云明确标注使用专属客户端且不提供通用订阅链接；快狸则标注 Clash 与 Shadowrocket 仅限一次性订阅；无忧链接与 Firefly 存在新旧文本口径冲突。因此有第三方客户端或软路由需求的用户，下单前必须先核实目标档位的订阅开放政策。

### 为什么 NekoBox for Android 被本站标为风险迁移对象？老用户该换什么？

根据本站核验记录，NekoBox for Android 原开源项目已于 2026-11-21 正式归档停更，且资料明确提示其同名 Google Play 商店版本存在被第三方控制的安全警告。建议仍在使用的安卓用户尽快彻底卸载，并平滑迁移至仍在活跃维护的 **v2rayNG**、**FlClash**、**Clash Meta for Android** 或 **Karing**。

### Surge Mac 和 Surge 5 买了其中一个，能不能在 iPhone 和 Mac 上通用？

不能默认通用。根据官方发布与购买说明核对，**Surge 5** 面向 iOS / iPadOS 并通过 App Store 应用内购买分发，而 **Surge Mac** 面向 macOS 且通过官方网站独立发布与商业授权，并非 Mac App Store 分发。对于预算有限的普通消费者，macOS 端直接使用开源免费的 Clash Verge Rev 或 FlClash 即可满足日常需求，无需额外支出高额桌面软件费。

### 为什么很多老教程里推荐的 Clash for Windows 现在导入新机场订阅老是报错？

因为原版 Clash for Windows 及其旧版内核早已归档停止维护，无法识别近年来机场广泛采用的 **VLESS（含 Reality）、Hysteria 2、AnyTLS** 等新协议与新字段，导入时极易报解析错误或节点全部超时。只需改用内置活跃 Mihomo 内核的 **Clash Verge Rev、FlClash** 或 **Clash Party**，即可直接兼容新订阅。

### 我想在家里路由器上跑 OpenWrt 透明代理，Nikki、HomeProxy、OpenClash 和 PassWall2 怎么选？

选型完全取决于您的路由器固件与硬件规格：如果固件版本较老或习惯图形规则生态且闪存/内存充裕，优先 **OpenClash** 或 **PassWall2**；如果已升级至 **OpenWrt 24.10 及以上且使用 Linux 内核 5.13+ 与 firewall4**，可考虑轻量现代的 **Nikki**；只有当您运行的是 **ImmortalWrt 且硬件为 ARM64/AMD64 架构**时，才适合选用基于 sing-box 的 **HomeProxy**。

### iOS 上 Shadowrocket、Stash、Quantumult X 这几款付费软件怎么选最不浪费钱？

如果是首次接触苹果端代理的普通低预算消费者，最务实的选择是 **Shadowrocket**（生态最普及、几乎所有开放订阅的机场都直接适配、轻量省电）；如果您重度依赖 Clash YAML 规则体系与策略组覆写，选 **Stash** 更顺手；只有当您明确需要复杂网络请求重写、JavaScript 脚本去广告与深度调试能力时，再考虑 **Quantumult X** 或 **Surge 5**。

### 为什么绝对不能在网盘或群里找“免费共享外区 Apple ID”来下载付费代理软件？

将陌生人的共享 Apple ID 登录到手机系统设置（iCloud）存在极高的**远程抹除数据与激活锁变砖勒索风险**；即便仅登录 App Store，也面临软件后续无法正常更新、账号随时失效锁定以及隐私安全隐患。为了省下几十元一次性软件费而冒着数千元手机变砖的风险，在消费经济学上极不划算。

### 同一款软件（比如 Clash Verge Rev 或 v2rayN）下载页面有十几个文件，新手怎么选才不会下错？

只需要看准“操作系统 + 芯片架构 + 安装包格式”三个标签：Windows 绝大多数现代电脑选 `x64`（或 `amd64`）后缀的 `.exe` 安装程序；Mac 芯片电脑（M1–M4）选 `arm64` 或 `aarch64` 的 `.dmg`，老款英特尔 Mac 选 `x64`/`x86_64` 的 `.dmg`；Android 手机主流选 `arm64-v8a` 的 `.apk`。不确定架构时，避免下载标注 `armv7`、`386` 或 `mips` 的冷门架构包。

### 换了新客户端之后，原本买好的机场套餐流量和剩余有效期会受影响吗？

完全不会受影响。您的套餐剩余流量、到期时间与账号资产全部保存在机场服务商的云端后台，而不是保存在本地客户端软件里。只要您使用同一条有效订阅链接导入新客户端并卸载旧软件，全部节点与剩余配额都会原样同步，不会产生任何额外费用或流量清零。
