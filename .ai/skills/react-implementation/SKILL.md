---
name: react-implementation
description: 依据规格、设计与任务实现 Exchange Web 功能和必要测试；不自动推进验证或交付。
---

# react-implementation

只执行 `implement` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：tasks。
产物：`implementation.json`。

读取当前规格、设计、任务和 `.ai/rules/architecture.md`；写 Next.js 代码前阅读本地 `node_modules/next/dist/docs/` 相关文档。保留用户已有变更，只实现授权范围；Feature 通过公共 index 访问，Domain 不依赖 UI/网络。

按任务实现代码及必要测试，逐条映射验收。保存 implementation.json：summary、files、completedTaskIds、traceability（acceptanceId/taskIds/codeFiles/testFiles/evidence）、localChecks、remainingIssues。证据区分测试存在、实际执行和通过；Mock 不写成真实服务。

发现规格必须改变时记录 blocked 并停止，不通过弱化验收、改门禁换绿。可以运行实现所需局部检查，但不能宣布 verify/review 已完成。节点完成后停止，不自动跑整个验证节点、不提交。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
