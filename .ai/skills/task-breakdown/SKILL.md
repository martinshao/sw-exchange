---
name: task-breakdown
description: 依据规格与技术设计拆分实施任务、依赖和验收映射；不编码。
---

# task-breakdown

只执行 `tasks` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：design。
产物：`tasks.json`。

读取当前 spec.json 和 design.md，仅拆解实施任务。

保存 tasks.json，包含 tasks 数组；每项记录 TASK- ID、title、designIds、requirementIds、acceptanceIds、files、dependsOn、verification。任务按垂直业务切片组织，文件范围不得超出规格授权；依赖不能成环、引用必须存在、每项验收必须有任务覆盖。每个任务应能独立说明完成条件，不为小功能创建无用层级。

如设计或规格缺失，记录 blocked，不替用户执行上游节点。完成后停止，不准备 Git、不实现。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
