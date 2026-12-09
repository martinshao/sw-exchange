<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Exchange Web 项目约定

- 当前为单应用仓库，使用 pnpm；根 README 是启动和检查命令入口。
- 改业务代码前阅读 `docs/architecture/foundation.md`；Feature 之间通过公共 `index.ts(x)` 访问，Domain 不依赖 UI 或网络，Shared 不依赖具体业务。
- 本项目的 `.ai/` 约定见 `.ai/README.md`；目录画像、锁文件和索引均不能自动注册 Skills、工作流或工具。
- 修改 AI Coding 目录时维护 `.ai/structure.json` 和 `docs/architecture/ai-coding-structure.md`，运行 `pnpm check:ai`。
- 任务开始按需读取 `.ai/context/index.yaml` 所指资料；索引为人工导航，不是自动加载器。
- `src/` 是业务工程；`.ai/`、`specs/`、`evaluations/` 是研发工程资产，不引入业务运行时依赖。
- `ref/` 为原始参考，保留不覆盖。Mock 数据不是真实行情，目录或模板不代表能力已实现。
- 记录实际验证结果和限制；不得将草稿写成已批准，将占位写成已实现，或捏造评估指标。
- 执行日志、测试制品和原始指标默认放在被忽略的 `artifacts/`、`metrics/`，审查后仅将脱敏摘要写入 docs。

## L1 Prompt 资产维护

- 使用入口：`.ai/prompts/README.md`；按 `standard/use-cases.md` 选择场景并沿用会话已有授权。
- `pnpm prompt:compose --task <仓库相对路径>` 只组装指令，不执行命令、加载源码上下文或调用模型。
- 修改模板/登记/组装协议时同步版本、示例与 CHANGELOG，运行 `pnpm prompt:check`、`pnpm test:prompts` 和 `pnpm check:ai`。
- 模板当前为 pilot：工具和结构检查不等于真实业务效果、独立审核或完整 L1 成熟度验收。

## 最小 Workflow（默认）

- 实现明确需求时读取 `.ai/skills/deliver-requirement/SKILL.md`，采用 `.ai/workflows/definitions/mvp.yaml` 的 plan → implement → verify 三节点。
- 由当前 Agent 执行分析与编码，本地 Runner 执行校验。目标明确时持续推进到 ready-to-commit，不默认加入多轮审批、分支推送或多 Agent 派发。
- 用户要求只执行一个节点或人工审查时，在相应节点停止，用 flow status/next 恢复；不替用户批准。只有实际验证通过才能报告可提交。
- `pnpm flow` 是默认入口；长流程留作 `pnpm workflow:advanced`，不要自动启用。
