---
name: quality-verification
description: 手动运行候选代码质量检查并保存真实验收证据；不自动修复。
---

# quality-verification

只执行 `verify` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：implement。
产物：`verification.json`, `checks/`。

读取规格、实现追踪、实际候选文件与 `.ai/workflows/gates/quality.yaml`、`.ai/rules/policy.yaml`。手动调用本 Skill 后由当前 Agent 运行所需确定性检查；这不是自动推进 Workflow。

执行 required_gates 对应命令，页面/路由/样式变更加 ui_gates。每条命令保存 argv、开始/结束时间、退出码、实际日志路径及环境限制到 checks/，再汇总 verification.json：checks、acceptanceEvidence、candidateFiles、candidateDigests、passed、limitations。验收逐项标记 passed/failed/not-verified；静态检查不代替业务验收。受环境限制的检查记 blocked/not-verified，不能记 passed。

检查前后核对候选文件摘要；检查改写了源码或类型入口时记录并使旧证据失效，不丢弃用户改动。失败只保存结果、指出恢复到 implement 的入口，不自动修复、不调用 review。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
