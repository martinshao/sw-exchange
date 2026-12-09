---
name: verification-review
description: 按规格和真实验证证据审查当前候选，保存问题与风险；不修复或交付。
---

# verification-review

只执行 `review` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：verify。
产物：`review.json`。

读取当前规格、设计、任务、实现追踪、当前实际 Diff 和 verification.json / 原始日志，重新核对输入及候选摘要。按验收逐项审查行为、边界、回归、复杂度、资源清理和权限；验证缺失或失败不能通过。

保存 review.json：reviewer、reviewerType、independent、findings（id/severity/location/trigger/impact/resolved）、acceptanceEvidence、remainingRisks、accepted。同一会话切换视角必须写 independent=false，不冒充独立 Reviewer；需要独立审核时交给用户在新会话手动调用同一 Skill，不自动派发 Agent。

未解决 blocker/high、关键验收无证据、候选摘要失效均不得 accepted=true。仅审查，不修代码；记录建议回到的节点，完成后停止，不提交。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
