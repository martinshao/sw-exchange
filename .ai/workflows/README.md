# 最小 Workflow MVP

默认只执行三个节点，定义在 [mvp.yaml](definitions/mvp.yaml)：

```text
输入需求 → plan（需求与最小计划）→ implement（代码与测试）→ verify（运行质量检查）→ ready-to-commit
```

直接在本项目会话输入：“实现……，按最小 workflow 执行。”
当前 Coding Agent 连续完成前两个节点并调用 Runner 验证；目标清晰时不反复审批。最终交付代码、验收说明、实际检查结果和变更文件清单。无需 Git 仓库、模型 API Key 或分支推送。

## 使用

```bash
pnpm flow -- start --id DEMO-001 --requirement artifacts/workflows/intake/DEMO-001.txt
pnpm flow -- next --id DEMO-001
```

Agent 节点：按 next 返回的指令完成工作，将结果 JSON 写入该 run 的 staging/，调用 `pnpm flow -- complete --id DEMO-001 --result <文件>`。随后继续下一节点。

验证节点：`pnpm flow -- run --id DEMO-001`。Runner 读取 YAML 中的 command 数组，真实运行 lint、typecheck、test、architecture、format；页面改动额外运行 build 和 E2E。任何失败都不能进入 ready-to-commit。

- `status/next`：查看当前节点、产物与下一步，不推进。
- `pause/resume`：人工暂停和继续；用户要求只执行某一步时，Agent 在该节点后停止。
- `repair`：验证失败后返回实现，最多三次修复；重新验证后才可交付。
- `--node plan|implement|verify`：限定当前节点，拒绝跳步。

产物保存在 `artifacts/workflows/runs/<ID>/`：原始需求、plan.json、implementation.json、mvp-state.json、checks/、delivery.json。代码直接保留在项目中；状态由 Runner 写入。已有用户修改作为基线保留，不要求清空工作区。MVP 限于 src、tests、docs、public、mocks 等业务/文档任务，不支持修改自身规则和门禁。

CLI 不会凭自然语言自行写代码；认知与编码由当前 Agent 完成，YAML 与 Runner 管理步骤和验证。`ready-to-commit` 表示相应检查已通过且文件清单已给出，不表示已提交、已推送或业务已获人工验收。验证后代码变化会失效，必须重新检查。

SweetWave 保留“节点指令、Handoff、状态落盘与恢复”的思路；原有完整流程和适配桥暂放 [advanced.md](advanced.md) 与 [adapters/](adapters/sweetwave/README.md)，当前不默认启用多 Agent、逐节点审批、Git 和发布环节。

验证记录见 [mvp-verification.md](mvp-verification.md)。
