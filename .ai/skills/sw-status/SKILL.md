---
name: sw-status
description: 查看 SweetWave 适配工作流的规划、执行、产物、人工审查与恢复位置。
---

# sw-status

所有路径相对项目根目录；由 AGENTS.md / CLAUDE.md 显式路由，不声称已全局安装原仓库技能。

执行 `pnpm workflow -- sw-status --id <ID>`，读取 HANDOFF.md 和 state.json 生成的 PLAN_STATE/RUN_STATE 视图。报告当前节点、manual/auto 模式、最后错误、待审查产物与精确恢复命令。此入口只查看，不推进、不批准、不重写状态。人工编辑 Markdown 视图不会推进机器状态。
