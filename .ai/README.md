# AI Coding 工程入口

结构版本：0.1.0。当前状态：Prompt Library 1.0.0 / pilot 与离线 Composer 可用；Spec / Workflow 核心链路已为 1.0.0 / pilot；Context Resolver 与 Harness 仍为 scaffold，企业成熟度尚未完整验收。

| 层级         | 入口                              | 当前交付                                                       |
| ------------ | --------------------------------- | -------------------------------------------------------------- |
| L1           | [prompts/](prompts/README.md)     | 15 类模板、规范与 SOP、登记、离线 Composer；真实业务效果待试点 |
| L2           | [context/](context/README.md)     | 上下文索引与基础清单；Resolver 待实现                          |
| 项目约定     | [rules/](rules/README.md)         | 规则文档与 Runner 消费的 policy.yaml                           |
| Agent Skills | [skills/](skills/README.md)       | 六个项目技能；AGENTS.md 与阶段 packet 显式接入                 |
| L3           | [../specs/](../specs/README.md)   | 机器可检查规格、冻结与验收追踪、版本化导出                     |
| L4           | [workflows/](workflows/README.md) | 三条工作流、阶段契约、门禁与可恢复 Git 交付 Runner             |
| L5           | [harness/](harness/README.md)     | 适配器、工具、策略、隔离、执行、验证、恢复、观测目录           |

根目录 `ai-coding.yaml` 是项目画像；`ai-coding.lock` 记录项目内部能力版本和状态，不锁定业务依赖（业务依赖由 `pnpm-lock.yaml` 管理），也不代表外部能力包已安装。

从根目录 `AGENTS.md` / `CLAUDE.md` 开始阅读，遵循实际 Agent 的加载规则；`.ai/` 是本项目约定，不能仅靠放入文件实现自动接入。

运行 `pnpm check:ai` 检查第十一节要求的目录、入口文件及本项目骨架锁记录。该命令验证结构与能力记录；`pnpm prompt:check` 另行校验 Prompt YAML 与资产。两者都不运行 Agent，也不证明工程成熟度。

需求到分支推送入口：[Workflow 使用指南](workflows/README.md)。当前会话 Agent 执行认知阶段，Runner 持久化与执行确定性步骤；无额外模型 API。实际工作目录的 Git/远端前提须由 doctor 核对，不因为本地验收通过就声称已推送 GitHub。

## 当前默认交付入口（2026-12-09）

以 [最小 Workflow](workflows/README.md) 为准：plan → implement → verify → 可提交代码。之前的 Git 长流程和 SweetWave 适配为扩展原型，当前不默认启用。`pnpm flow` 为主入口，无需 Git 或外部模型 API。
