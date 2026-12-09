---
name: requirement-analysis
description: 独立分析原始业务需求，澄清规则并保存分析产物；不生成规格或编码。
---

# requirement-analysis

只执行 `analyze` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：无；用户提供原始业务需求即可。
产物：`requirement.txt`, `analysis.json`。

分析用户提供的原始需求与当前实现，不依赖 packet。读取 `.ai/context/index.yaml`、相关业务源码及 `.ai/rules/spec-governance.md`。保存原始需求，区分用户原话、现状事实（文件路径/定位）、已确认规则、建议和假设；Bug 保存复现证据，重构记录行为不变量。

`analysis.json` 包含 goal、currentBehavior、targetBehavior、sourceFiles、scope、nonGoals、confirmedRules、assumptions、questions、answers、risks。questions 每项有 id、question、impact、blocking、status；answers 引用真实会话答复及对应 questionId。

只问影响范围、业务结果和验收的问题，不重复询问原文明确的规则。提问前先保存分析草稿并设置 waiting-input；用户回答后更新同一任务的分析和状态。未回答的问题不能自行填成已决策。关键问题解决后标记 completed；不生成规格，不改业务代码。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
