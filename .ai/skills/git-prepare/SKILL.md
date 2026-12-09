---
name: git-prepare
description: 手动检查并记录 Git 基线及已授权的任务分支准备；不提交或推送。
---

# git-prepare

只执行 `prepare` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：tasks。
产物：`preparation.json`。

读取规格、设计、任务，检查当前 Git 分支、HEAD、工作区和已配置远端，不修改用户已有文件。

保存 preparation.json：baseCommit、branch、workingTreeChanges、remote（脱敏）、specRevision、scope、actions、limitations。已有工作区修改作为基线记录，不全量暂存、重置或清理。任务分支只在用户已授权需要分支时创建；不主动创建远端或修改 Git 身份。不需要独立分支时记录使用现有工作区的实际决定。Git 不可用或必要前提不足时标记 blocked，不伪造 SHA。

本节点不提交、不推送、不编码。业务实现可在用户明确不需要 Git 准备时跳过本节点，在状态中记录原因；不能跳过规格、设计和任务。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
