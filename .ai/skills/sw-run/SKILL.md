---
name: sw-run
description: 按 SweetWave 风格逐个执行或自动推进工程节点，支持人工检查、暂停和恢复。
---

# sw-run

所有路径相对项目根目录；由 AGENTS.md / CLAUDE.md 显式路由，不声称已全局安装原仓库技能。

读取 .ai/workflows/adapters/sweetwave/README.md。`pnpm workflow -- sw-run --id <ID> --stage <prepare|implement|verify|review|deliver>` 读取当前节点，不能跳过前置规划或依靠聊天记忆。

manual 模式本次只执行指定节点：Agent 类型按 packet 完成结果后 complete；确定性类型用 advance --stage。完成后展示 HANDOFF.md、实际检查与 checkpoint digest，等待用户审查，禁止自动批准。已有用户明确确认只适用于对应摘要，不能覆盖变化后的版本。

auto 模式在当前会话循环 next → 完成一个节点 → next；遇到人工 checkpoint、pause、真实阻塞或任务完成停止。Runner 没有额外调用 Claude/Codex 子进程；角色在本会话中切换，不伪造独立子 Agent 派发凭证。用户可随时要求暂停或转手动；状态由 Runner 唯一写入。
