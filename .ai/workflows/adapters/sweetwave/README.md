> 历史记录：此文中的 Runner、自动推进和旧命令已停用。当前入口为 `.ai/workflows/README.md`，不要按本文启动流程。

# SweetWave → Exchange Workflow MVP

本适配基于 [martinshao/sweetwave-claude-skills](https://github.com/martinshao/sweetwave-claude-skills)，2026-12-09 读取固定提交 [12c9d85](https://github.com/martinshao/sweetwave-claude-skills/tree/12c9d85c05ad455e84aa9fb82522cc810f043bb5)。阅读了 README、sw-plan、sw-run、P10、N1/N3/N6 和 Handoff 模板。未运行 install-global.sh，不修改 ~/.claude，也不整体复制原仓库代码。

| SweetWave 机制         | 当前 MVP 的落点                                                             |
| ---------------------- | --------------------------------------------------------------------------- |
| sw-plan 与 sw-run 分段 | analyze/specify/plan 为规划；prepare 起为工程                               |
| --stage 只执行一个节点 | CLI 指定 stage 必须匹配当前节点，完成一个节点即返回                         |
| P10 人工交接           | manual 默认在 plan 完成后等待摘要批准；sw-plan 入口只交接，不执行工程       |
| Handoff                | 每次状态变化生成 HANDOFF.md，列出产物、摘要、下一步                         |
| 状态所有权             | Runner 唯一写 state.json；PLAN_STATE.md / RUN_STATE.md 为只读视图           |
| 指纹失效与恢复         | Spec / 候选 / 控制配置绑定，拒绝旧批准、旧验证                              |
| --all 与人工介入       | auto 由当前 Agent 连续推进，可指定 checkpoints、pause、resume 和切换 manual |

## 两种模式

- manual（默认）：每节点由用户明确触发，完成后 status=awaiting-human；用户阅读产物后用 digest 批准，才允许下一节点。deliver 由用户在 review 已批准后明确触发，完成即结束，不增加事后审批。
- auto：当前会话 Agent 连续推进；`--checkpoints plan,review` 可保留指定人工门。没有 headless 模型服务；关掉会话后在新会话读取 next 恢复。

```bash
pnpm workflow -- start --id MVP-001 --requirement artifacts/workflows/intake/MVP-001.txt --mode manual
pnpm workflow -- sw-plan --id MVP-001 --stage analyze
# Agent 完成该节点，或操作者提供结果文件
pnpm workflow -- complete --id MVP-001 --stage analyze --result artifacts/workflows/runs/MVP-001/staging/analysis.json
# 阅读 HANDOFF.md 和结果；从 status 获取当前 digest
pnpm workflow -- approve --id MVP-001 --digest <当前摘要> --note "已审查分析结果"
pnpm workflow -- sw-plan --id MVP-001 --stage specify
```

每个节点重复“执行 → 查看产物 → 批准”。拒绝使用 reject --digest ... --reason ...，之后按阶段 revise 或 repair，不自动丢弃已有代码。pause / resume 不能绕过待审批节点；set-mode 切换 auto 也不消除已产生的人工检查点。approve 重复回调不会重复推进。批准记录是操作者声明，Runner 不认证身份；当前 Agent 不能伪造人的确认。

## 适配边界

保留单一项目事实来源 .ai/、specs/ 与 artifacts/，不另建一套互相争夺状态的 .wave/。这里提供项目级文本路由与 CLI 适配，不声称 Codex 已注册 /sw-* 原生 Slash Command。Claude Code 用户也可让其读取 CLAUDE.md 指定的同一技能；原始全局 sw-* 如仍在使用，不应与本 Runner 同时维护同一个任务。

本 MVP 使用当前会话角色切换，不引入上游强制专业 Subagent 派发、模块批处理、额外 UX/UI 全套文档或 APP-SHELL 门；现有 Exchange 已有壳层。后续有真实需要再引入专业 Worker，并用真实派发证据验证，不能伪造 Agent 调用。
