# 手动 Workflow · 2.0.0 / pilot

每个节点是独立 Skill，由用户逐次调用。没有自动运行模式，不再使用 plan → implement → verify 连续推进，也不依赖 Runner packet。完整规则见 [手动节点协议](manual-protocol.md)，节点登记见 [manual.json](definitions/manual.json)。

| 节点            | Skill                | 主要产物                                   |
| --------------- | -------------------- | ------------------------------------------ |
| analyze         | requirement-analysis | requirement.txt、analysis.json             |
| specify         | spec-design          | spec.json、acceptance.feature              |
| design          | technical-design     | design.md，按需 data-model.md / contracts/ |
| tasks           | task-breakdown       | tasks.json、验收与任务依赖                 |
| prepare（可选） | git-prepare          | preparation.json                           |
| implement       | react-implementation | 业务代码/测试、implementation.json         |
| verify          | quality-verification | verification.json、真实 checks 日志        |
| review          | verification-review  | review.json                                |
| deliver         | git-delivery         | delivery.json、已授权时的真实 Git 收据     |
| release（可选） | release-management   | release.json、实际合并/部署证据或阻塞说明  |
| feedback        | delivery-feedback    | feedback.json、知识更新建议                |

## 在对话框调用

首次只需需求文案：

```text
使用 requirement-analysis Skill：
我们希望在 sw-exchange 行情页增加自选功能……
```

Agent 保存原始需求、分析和状态，必要时提出问题。你回答后，它更新分析产物，并停在该节点。即使仍有问题，也必须留下 waiting-input 草稿。

观察产物后，再发下一条消息：

```text
使用 spec-design Skill，任务 FAV-001。
```

之后分别调用 technical-design、task-breakdown、git-prepare（需要时）、react-implementation、quality-verification、verification-review、git-delivery、release-management（可选）、delivery-feedback；同一任务沿用 ID。若名称未被客户端自动识别，直接写“读取并使用 .ai/skills/<名称>/SKILL.md，任务 FAV-001”。这些是项目文本入口，不宣称已注册原生 Slash Command。

规格资产在 `specs/features/<ID>/`，执行证据在 `artifacts/workflows/manual/<ID>/`。每次调用结束都展示链接及 HANDOFF.md。状态落盘后可在新会话继续，不依赖聊天记忆。不要把“已保存草稿”解释为“规则已确认”。

## 校验与历史

`pnpm workflow:check` 只检查手动节点登记、Skill 元信息、依赖和必需输出契约；不运行节点。`pnpm check` 保留既有代码质量与资产检查，页面变更还需构建/E2E。

原 `pnpm flow`、`pnpm workflow`、`pnpm workflow:advanced` 已停用，会提示使用手动 Skill。runner/、旧定义和测试保留为历史实现，不作为当前执行入口；禁止直接调用旧脚本恢复自动推进。[advanced.md](advanced.md)、旧 MVP 验证记录只说明历史，不证明当前手动流程效果。

本次取消流程自动推进，保留节点内测试自动执行和现有 CI。当前为手动观察 pilot，不声称达到完整 L4 强制门禁、独立审核或生产发布能力。
