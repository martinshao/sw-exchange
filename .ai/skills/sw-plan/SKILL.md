---
name: sw-plan
description: 按 SweetWave 风格手动推进当前项目的分析、规格和计划节点，并交接工程阶段。
---

# sw-plan

所有路径相对项目根目录；由 AGENTS.md / CLAUDE.md 显式路由，不声称已全局安装原仓库技能。

读取 .ai/workflows/adapters/sweetwave/README.md。使用 `pnpm workflow -- sw-plan --id <ID> --stage <analyze|specify|plan>` 获取当前节点，只加载 packet 指定 Skill 和输入。

manual 模式一次只完成用户选定节点，提交 complete 后展示产物、风险、摘要和审查命令，遇到 awaiting-human 必须停止。用户对该 checkpoint 作出明确审查决定后，使用精确 digest approve 或 reject；Agent 不代替用户作出人工批准。完成规划只宣布 READY_TO_RUN 并交接 sw-run，不悄悄开始工程。

auto 模式由当前 Agent 按已授权目标持续执行规划范围，遇到指定 checkpoint、暂停或真实阻塞停止；如用户明确要求全流程自动模式，可由 deliver-requirement 接续工程。
