#!/usr/bin/env node
/**
 * 视觉资产与实测证据图片优化脚本
 * - 将原创 Hero 棚拍静物图转码为 WebP 并生成 OG 封面
 * - 将 24 份实测与解锁原图无裁切、无改写地转码为 WebP，保留完整原图 SHA-256、尺寸与元信息
 * - 运行期通过参数或环境变量接收外部源图路径，不向仓库写入任何本机绝对路径
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'

const ROOT = process.cwd()
const BRAND_OUT_DIR = path.join(ROOT, 'docs', 'public', 'brand')
const EVIDENCE_OUT_DIR = path.join(ROOT, 'docs', 'public', 'evidence')
const DATA_EVIDENCE_PATH = path.join(ROOT, 'data', 'evidence', 'evidence-assets.json')
const SPEEDTEST_MANIFEST_PATH = path.join(ROOT, 'private-sources', 'speedtest-meta', 'speedtest-manifest.json')

fs.mkdirSync(BRAND_OUT_DIR, { recursive: true })
fs.mkdirSync(EVIDENCE_OUT_DIR, { recursive: true })
fs.mkdirSync(path.dirname(DATA_EVIDENCE_PATH), { recursive: true })

const HERO_SRC = process.env.HERO_IMAGE_SRC || ''
const SPEEDTEST_DIR = process.env.SPEEDTEST_SRC_DIR || ''
const GSY_DIR = process.env.GSY_SRC_DIR || ''

const BRAND_NAME_TO_ID = {
  'SOGO云': 'sogoyun',
  'U1S1': 'u1s1',
  '二猫云': 'ermaoyun',
  '飞猫云': 'flycat',
  '光年梯': 'guangnianti',
  '光速云': 'guangsuyun',
  '极连云': 'jilianyun',
  '可信云': 'kexinyun',
  '快狸': 'kuaili',
  '灵猫网络': 'civetnet',
  '全球云': 'globalcloud',
  '速界': 'speedworld',
  '唯兔云': 'weitu',
  '星岛梦': 'xingdaomeng',
  '一翻云': 'yifanyun',
  '宇宙云': 'yuzoucloud',
  '微风': 'breezenet',
  '微风网络': 'breezenet',
  '无忧链接': 'worryfree',
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex')
}

async function processHeroAndOg() {
  if (!HERO_SRC || !fs.existsSync(HERO_SRC)) {
    console.log('[assets] Skipping hero conversion (HERO_IMAGE_SRC not provided)')
    return
  }
  const heroOutWebp = path.join(BRAND_OUT_DIR, 'hero-price-tag.webp')
  const heroMeta = await sharp(HERO_SRC)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 86, effort: 5 })
    .toFile(heroOutWebp)
  console.log(`[assets] Hero WebP created: ${heroMeta.width}x${heroMeta.height} (${heroMeta.size} bytes)`)

  // Create clean 1200x630 editorial OG cover combining warm-white canvas + studio photo + crisp typography
  const ogRight = await sharp(HERO_SRC)
    .resize(580, 580, { fit: 'cover', position: 'center' })
    .png()
    .toBuffer()

  const ogSvgOverlay = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#FCFAF7"/>
    <rect x="0" y="0" width="1200" height="10" fill="#E84623"/>
    <rect x="64" y="88" width="184" height="36" rx="4" fill="#FFF2E9" stroke="#E84623" stroke-opacity="0.35"/>
    <text x="84" y="112" fill="#C93619" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="18" font-weight="600">低价订阅价格调查</text>
    <text x="64" y="218" fill="#191919" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="60" font-weight="800">1元机场，</text>
    <text x="64" y="294" fill="#191919" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="60" font-weight="800">真的只付<tspan fill="#E84623">1元</tspan>吗？</text>
    <text x="64" y="362" fill="#303237" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="24">拆开首付、折算和续费，读懂每一笔报价。</text>
    <line x1="64" y1="420" x2="560" y2="420" stroke="#E8E6E3" stroke-width="2"/>
    <text x="64" y="468" fill="#667085" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="20">34 家品牌 · 231 条原始报价 · 93 条月付核查样本</text>
    <text x="64" y="544" fill="#191919" font-family="ui-monospace,Menlo,monospace" font-size="22" font-weight="700">1元jichang.cc</text>
    <text x="270" y="544" fill="#667085" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="18">中文低价机场价格调查与消费决策平台</text>
  </svg>`)

  const ogOutPath = path.join(BRAND_OUT_DIR, 'og-cover.png')
  await sharp(ogSvgOverlay)
    .composite([{ input: ogRight, left: 600, top: 25 }])
    .png({ palette: true, quality: 82, compressionLevel: 9, effort: 10 })
    .toFile(ogOutPath)
  console.log('[assets] OG Cover created: 1200x630 (palette compressed)')
}

async function processEvidenceImages() {
  const assets = []

  // 1. 16 brand speedtests from 2026-08-11 manifest
  if (SPEEDTEST_DIR && fs.existsSync(SPEEDTEST_MANIFEST_PATH)) {
    const manifest = JSON.parse(fs.readFileSync(SPEEDTEST_MANIFEST_PATH, 'utf8'))
    for (const item of manifest.assets) {
      const srcPath = path.join(SPEEDTEST_DIR, item.file)
      if (!fs.existsSync(srcPath)) continue
      const brandId = BRAND_NAME_TO_ID[item.brand]
      if (!brandId) continue
      const buf = fs.readFileSync(srcPath)
      const hash = sha256(buf)
      const outName = `${brandId}-speedtest-2026-08-11.webp`
      const outPath = path.join(EVIDENCE_OUT_DIR, outName)
      const meta = await sharp(buf).webp({ quality: 82, effort: 4 }).toFile(outPath)
      const timeOnly = item.testedAt.replace('T', ' ').replace('+08:00', ' CST')
      const limitations = [
        '单日切片记录，仅代表该测试时刻与测试后端环境结果',
        '不同品牌测试时间不同，不构成受控横向性能排名',
        '不证明 ChatGPT / Netflix 等 AI 或流媒体解锁能力',
        '不证明长期稳定性、晚高峰表现或线路物理拓扑',
        '保留原图中的 0B、低速、高延迟与 Unknown UDP 原始记录，未做删改美化',
      ]
      if (item.reviewNote) limitations.unshift(`日期复核提示：${item.reviewNote}`)
      assets.push({
        id: `ev-${brandId}-speedtest-20260811`,
        brandId,
        brandName: item.brand,
        category: 'speedtest',
        title: `${item.brand} 节点测速原始截图（2026-08-11）`,
        publicPath: `/evidence/${outName}`,
        width: meta.width,
        height: meta.height,
        originalFileName: item.file,
        originalSha256: hash,
        testedAt: item.testedAt,
        measurementDate: '2026-08-11',
        measurementTimezone: 'Asia/Shanghai',
        dateConfidence: item.dateConfidence,
        protocolDisplayed: item.protocolDisplayed,
        toolFamily: item.toolFamily,
        backendNote: item.protocolDisplayed === 'VLESS'
          ? '珠海联通 9Gbps / 32 线程（主端 4.3.3 / 喵速 4.7.0）'
          : '珠海联通 5Gbps / 32 线程 / Ping 5 次（MAI-TEST-BOT 2.0.0-dev）',
        dataStatus: 'measured',
        reviewStatus: 'pending_human_review',
        caption: `测试时间：${timeOnly}。本图记录当次测试环境下的节点延迟与吞吐结果，仅代表该时间点和测试线路，不代表长期表现或所有用户体验。`,
        altText: `${item.brand} 2026-08-11 节点测速截图，包含节点地区、${item.protocolDisplayed} 协议、延迟与速度结果。`,
        limitations,
        observedHighlights: [
          `截图显示测试协议：${item.protocolDisplayed}`,
          `测试时间：${timeOnly}`,
          `原图分辨率：${meta.width} × ${meta.height} px（无裁切保留）`,
        ],
      })
    }

    // 2. Supplemental 微风 (2026-07-19) & 无忧链接 (2026-07-18 x2)
    const supplemental = [
      {
        file: '微风-节点测速实测.png',
        brandId: 'breezenet',
        brandName: '微风网络',
        category: 'speedtest',
        outName: 'breezenet-speedtest-2026-07-19.webp',
        testedAt: '2026-07-19T18:38:20+08:00',
        measurementDate: '2026-07-19',
        protocol: 'VLESS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0',
        backend: '珠海联通 9Gbps 32 线程（50/50 节点）',
        highlights: [
          '图内共测试 50 个 VLESS 节点（香港 15、台湾 5、新加坡 10、日本 10、美国 10）',
          '香港节点该次测试平均速度在 468–546 MB 区间，同时台湾 02 显示 0.00B、日本 05 显示 8.00KB（如实保留异常项）',
        ],
      },
      {
        file: '无忧链接.jpg',
        brandId: 'worryfree',
        brandName: '无忧链接',
        category: 'speedtest',
        outName: 'worryfree-speedtest-2026-07-18.webp',
        testedAt: '2026-07-18T21:40:48+08:00',
        measurementDate: '2026-07-18',
        protocol: 'VLESS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0',
        backend: '珠海联通 9Gbps 32 线程（50/50 节点）',
        highlights: [
          '晚间 21:40 测试 50 个 VLESS 节点，按 HTTP 延迟降序排列',
          '香港多数节点平均速度超 500 MB，新加坡 SIN-02 为 17.59KB（如实保留波动项）',
        ],
      },
      {
        file: '无忧链接2.jpg',
        brandId: 'worryfree',
        brandName: '无忧链接',
        category: 'streaming_unlock',
        outName: 'worryfree-streaming-2026-07-18.webp',
        testedAt: '2026-07-18T21:47:23+08:00',
        measurementDate: '2026-07-18',
        protocol: 'VLESS',
        toolFamily: 'MiaoKo 御三家流媒体检测（主端 4.3.3 / 喵速 4.7.0）',
        backend: '珠海联通 9Gbps 32 线程（50/50 节点）',
        highlights: [
          '检测 YouTube、Netflix、Disney+ 三项基础流媒体状态',
          '多数节点标注地区解锁，但香港 HKG-01 的 YouTube 标注“送中(CN)”，证明解锁状态存在单节点差异',
        ],
      },
    ]

    for (const sup of supplemental) {
      const srcPath = path.join(SPEEDTEST_DIR, sup.file)
      if (!fs.existsSync(srcPath)) continue
      const buf = fs.readFileSync(srcPath)
      const outPath = path.join(EVIDENCE_OUT_DIR, sup.outName)
      const meta = await sharp(buf).webp({ quality: 84, effort: 4 }).toFile(outPath)
      assets.push({
        id: `ev-${sup.brandId}-${sup.category}-${sup.measurementDate.replace(/-/g, '')}`,
        brandId: sup.brandId,
        brandName: sup.brandName,
        category: sup.category,
        title: `${sup.brandName} ${sup.category === 'streaming_unlock' ? '御三家流媒体检测截图' : '节点测速截图'}（${sup.measurementDate}）`,
        publicPath: `/evidence/${sup.outName}`,
        width: meta.width,
        height: meta.height,
        originalFileName: sup.file,
        originalSha256: sha256(buf),
        testedAt: sup.testedAt,
        measurementDate: sup.measurementDate,
        measurementTimezone: 'Asia/Shanghai',
        dateConfidence: 'visible-in-image',
        protocolDisplayed: sup.protocol,
        toolFamily: sup.toolFamily,
        backendNote: sup.backend,
        dataStatus: 'measured',
        reviewStatus: 'pending_human_review',
        caption: `测试时间：${sup.testedAt.replace('T', ' ').replace('+08:00', ' CST')}。本图记录当次测试条件下的节点结果，不代表长期表现或全套餐通用体验。`,
        altText: `${sup.brandName} ${sup.measurementDate} ${sup.category === 'streaming_unlock' ? '流媒体解锁检测' : '节点测速'}原始截图。`,
        limitations: [
          '单次实验性测试截图，仅反映拍摄时点与特定测试后端网络表现',
          '流媒体/速度结果随 IP 池与平台风控动态变化，不构成长期承诺',
        ],
        observedHighlights: sup.highlights,
      })
    }
  }

  // 3. Guangsuyun 5 MiaoKo test & unlock images (2026-08-19)
  if (GSY_DIR && fs.existsSync(GSY_DIR)) {
    const gsySpecs = [
      {
        file: 'photo_2026-08-19_12-13-01.jpg',
        outName: 'guangsuyun-miaoko-ct-2026-08-19.webp',
        category: 'unlock_and_speed',
        title: '光速云 三网测速与流媒体/AI 检测（长沙电信 2Gbps）',
        protocol: 'Shadowsocks',
        toolFamily: 'MiaoKo 主端 4.3.3 (697) / 喵速 SC-2.3.1',
        backend: 'A-长沙电信 @2Gbps，6 线程，62/62 节点',
        highlights: [
          '涵盖日本/香港专线/新加坡/台湾/美国/马来西亚/欧美等 62 个 Shadowsocks 节点',
          '平均速度区间约 4.32KB（德国 01）至 49.38MB（日本 09），IPType 标注为商宽/机房 IP',
          'AI 差异明显：新加坡/土耳其/马来西亚显示解锁 Gemini，香港/日本/台湾/美国多为失败；香港 OpenAI 标注“仅APP(HK)”',
        ],
      },
      {
        file: 'photo_2026-08-19_12-13-50.jpg',
        outName: 'guangsuyun-miaoko-cmcc-2026-08-19.webp',
        category: 'unlock_and_speed',
        title: '光速云 三网测速与流媒体/AI 检测（广西移动 2Gbps）',
        protocol: 'Shadowsocks',
        toolFamily: 'MiaoKo 主端 4.3.3 (697) / 喵速 SC-2.3.1',
        backend: 'A-广西移动 @2Gbps，6 线程，62/62 节点',
        highlights: [
          '同一批 62 节点在移动入口下的平均速度最高达 53.12MB（新加坡 01），德国 01 为 43.08KB',
          '台湾 5 节点 Disney+ 标注失败，Netflix/YouTube 标注解锁，体现同区域不同平台分化',
        ],
      },
      {
        file: 'photo_2026-08-19_12-13-58.jpg',
        outName: 'guangsuyun-miaoko-cu-2026-08-19.webp',
        category: 'unlock_and_speed',
        title: '光速云 三网测速与流媒体/AI 检测（河北联通 2Gbps）',
        protocol: 'Shadowsocks',
        toolFamily: 'MiaoKo 主端 4.3.3 (697) / 喵速 SC-2.3.1',
        backend: '河北联通 @2Gbps，6 线程，62/62 节点',
        highlights: [
          '北方联通入口下，新加坡 01 平均速度 41.85MB，台湾 01 为 4.79MB，部分香港专线 HTTPS 延迟升至 1200ms 以上',
          '直观说明跨运营商入口会显著影响同一套餐的延迟与体感',
        ],
      },
      {
        file: 'photo_2026-08-19_12-18-40.jpg',
        outName: 'guangsuyun-miaoko-streaming-2026-08-19.webp',
        category: 'streaming_unlock',
        title: '光速云 基础流媒体与 OpenAI 检测（珠海联通 9Gbps）',
        protocol: 'VLESS / AnyTLS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0',
        backend: '珠海联通 9Gbps 单线程，70/70 节点（含 60 VLESS + 10 AnyTLS）',
        highlights: [
          '检测 YouTube、Netflix、Disney+、Bilibili、TikTok、DAZN、Abema、巴哈姆特、OpenAI 与 Steam 货币区',
          '如实呈现分化：新加坡与台湾多数节点 YouTube 显示“送中(CN)”，部分节点出现 N/A 或请求失败，香港节点 TikTok 多为失败或 ALISG',
        ],
      },
      {
        file: 'photo_2026-08-19_12-20-10.jpg',
        outName: 'guangsuyun-miaoko-speed9g-2026-08-19.webp',
        category: 'speedtest',
        title: '光速云 订阅速度与 UDP 类型检测（珠海联通 9Gbps 单线程）',
        protocol: 'VLESS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0',
        backend: '珠海联通 9Gbps 单线程，70 节点（截图展示 1–60 号）',
        highlights: [
          '香港节点该次测试平均速度在 375–424 MB 区间，UDP 多为 FullCone',
          '美国 02 出现 1.60KB 低速异常，部分日本/台湾节点 UDP 为 Unknown 或 RestrictedCone（保留未删改）',
        ],
      },
    ]

    for (let i = 0; i < gsySpecs.length; i++) {
      const sp = gsySpecs[i]
      const srcPath = path.join(GSY_DIR, sp.file)
      if (!fs.existsSync(srcPath)) continue
      const buf = fs.readFileSync(srcPath)
      const outPath = path.join(EVIDENCE_OUT_DIR, sp.outName)
      const meta = await sharp(buf).webp({ quality: 84, effort: 4 }).toFile(outPath)
      assets.push({
        id: `ev-guangsuyun-miaoko-${i + 1}`,
        brandId: 'guangsuyun',
        brandName: '光速云',
        category: sp.category,
        title: sp.title,
        publicPath: `/evidence/${sp.outName}`,
        width: meta.width,
        height: meta.height,
        originalFileName: sp.file,
        originalSha256: sha256(buf),
        testedAt: null,
        measurementDate: '2026-08-19',
        measurementTimezone: 'Asia/Shanghai',
        dateConfidence: 'filename-timestamp-only-no-in-image-date',
        protocolDisplayed: sp.protocol,
        toolFamily: sp.toolFamily,
        backendNote: sp.backend,
        dataStatus: 'measured',
        reviewStatus: 'pending_human_review',
        caption: `归档日期（按文件时间戳）：2026-08-19｜测试后端：${sp.backend}。图内未印完整日期水印，仅作为用户提供的单次测试切片留痕，不代表长期可用性或全区稳定解锁。`,
        altText: `${sp.title}原始截图，展示 ${sp.protocol} 协议节点测试状态。`,
        limitations: [
          '原图底部无完整日历日期水印，日期系依据用户提供文件的时间戳 2026-08-19 归档（条件不完整项已如实注明）',
          '仅反映当次测试环境与节点快照，不能推演为永久解锁或全天稳定',
          '图内失败、仅APP、送中(CN)与 KB 级低速节点均完整保留',
        ],
        observedHighlights: sp.highlights,
      })
    }
  }

  fs.writeFileSync(DATA_EVIDENCE_PATH, JSON.stringify(assets, null, 2) + '\n', 'utf8')
  console.log(`[assets] Processed ${assets.length} real visual evidence WebP files into docs/public/evidence/`)
}

async function main() {
  await processHeroAndOg()
  await processEvidenceImages()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
