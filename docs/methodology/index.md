---
title: 价格调查与成本计算方法论
seoTitle: 1元机场研究方法论：价格清洗、整数分复算与实测截图证据规则
description: 详述 1元机场 的数据导入、跨文件冲突登记、整数分成本计算公式、实测原图 SHA-256 存证与单一快照历史曲线禁令。
breadcrumbTitle: 研究方法
schemaType: TechArticle
evidenceType: editor_calculated
reviewStatus: pending_human_review
datePublished: 2026-12-19
dateModified: 2026-12-19
sourceNote: 与 /prices/methodology/ 及自动化校验脚本保持完全一致。
---

# 价格调查与成本计算方法论

1. **统一数据底座**：全站所有页面、表格、图表与交互工具均从 `data/` 目录单一结构化 JSON 底座读取数据，禁止在不同页面重复硬编码相互矛盾的套餐价格。
2. **整数分精度演算**：所有金额统一换算为整数分（fen）进行四则运算，彻底规避 JavaScript 浮点精度误差，并由 Vitest 自动化测试覆盖 7 项核心边界用例。
3. **未知值绝不填 0**：缺失的流量、未知的续费价格、未核实的优惠码折扣比例统一标记为 `null`（展示“未知/资料缺失”），严禁使用 0 或猜测值代替。
4. **原始测试图只读留痕**：所有 24 份实测与解锁原图均保存原图 SHA-256 哈希与完整尺寸，无裁切展示时间戳、工具版本、后端信息与异常失败节点。
5. **延伸阅读**：查看 [价格统计分母与口径细则](/prices/methodology/) 与 [24 份实测证据方法论](/research/performance/)。
