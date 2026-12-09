---
name: delivery-feedback
description: 记录交付反馈、缺陷和回归建议，形成知识沉淀候选；不自动修改工程规则。
---

# delivery-feedback

只执行 `feedback` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：deliver。
产物：`feedback.json`。

读取交付收据、用户反馈、实际缺陷和可读取的运行证据。保存 feedback.json：sources、observations、issues、rootCauseHypotheses、regressionSuggestions、knowledgeSuggestions、followUps、limitations。

区分事实、假设和建议；没有线上来源时明确无生产反馈，不捏造指标、Incident 或发布成功。为缺陷关联需求/验收/任务和真实复现；建议新增回归场景及知识维护位置。若用户已要求写入知识文档，可保存审查后的脱敏摘要至 docs/lessons-learned/；否则只列建议，不自动修改规则/Skill/门禁或开启新任务。结束后停止。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
