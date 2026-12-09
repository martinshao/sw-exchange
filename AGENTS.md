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

## 手动 Workflow（默认）

- 用户调用节点 Skill 时，读取 `.ai/skills/<名称>/SKILL.md` 和 `.ai/workflows/manual-protocol.md`，一次只执行一个节点并停止；名称/路径登记见 `.ai/workflows/definitions/manual.json`。
- requirement-analysis 接收原始需求；其后 spec-design、technical-design、task-breakdown、git-prepare（可选）、react-implementation、quality-verification、verification-review、git-delivery、release-management（可选）、delivery-feedback 均可按任务 ID 手动调用。
- 每个节点必须保存产物和状态；未澄清时也保存 waiting-input 草稿，不能只在聊天中输出。规格资产在 specs/features/<ID>/，运行状态和原始证据在 artifacts/workflows/manual/<ID>/。
- 不启动旧 Runner、不循环推进、不自动调用下游 Skill 或派发 Agent。用户的本节点答复只继续当前节点。缺少输入时明确 blocked，不补跑上游。
- 旧 pnpm flow/workflow/workflow:advanced 已停用；pnpm workflow:check 仅校验手动流程资产。节点内真实质量检查和 CI 保留，只有实际通过才能报告通过；提交/推送沿用明确授权。
