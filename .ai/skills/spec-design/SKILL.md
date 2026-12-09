---
name: spec-design
description: 将已澄清需求生成为可追踪业务规格和验收场景；不做技术设计。
---

# spec-design

只执行 `specify` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：analyze。
产物：`spec.json`, `acceptance.feature`。

读取已完成的 analysis.json、原始需求和真实澄清答复，以及 `.ai/rules/spec-governance.md`。仅生成业务规格，不混入技术方案和任务拆解。

以 `specs/templates/workflow-spec.json` 为字段基础，填写 goal、risk、scope、nonGoals、constraints、exceptions、risks、requirements、acceptance、openQuestions。需求使用 FR-/BR-/NFR- 稳定 ID；每条 AC- 验收引用需求 ID，给出 Given/When/Then 和验证方式。覆盖正常、空状态、异常与恢复，按实际复杂度裁剪，不扩展业务。

生成 acceptance.feature，将 AC ID 写入场景标签；这是验收场景文本，不代表已接入可执行 BDD 或已经通过测试。检查每项需求都有验收、无悬空引用。关键规则未定则保存 draft 并 waiting-input。只有规则明确且已有必要的真实授权才记录 readiness=baseline-ready（节点状态使用 completed）；不要伪造人工批准。完成后停止，不自动开始技术设计。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
