# AI Coding 工程入口

结构版本 0.1.0。Prompt Library 1.0.0 / pilot 与离线 Composer 可用；Spec/Workflow 改为手动单节点 Skills（交互协议 2.0.0 / pilot）；Context Resolver 与 Harness 仍为 scaffold。企业成熟度尚未完整验收。

| 层级     | 入口                              | 当前交付                               |
| -------- | --------------------------------- | -------------------------------------- |
| L1       | [prompts/](prompts/README.md)     | 15 类 Prompt 与离线 Composer           |
| L2       | [context/](context/README.md)     | 人工导航，Resolver 待实现              |
| 项目规则 | [rules/](rules/README.md)         | 架构、规格追踪和真实质量检查           |
| Skills   | [skills/](skills/README.md)       | 十一个独立节点及兼容导航入口           |
| L3       | [specs/](../specs/README.md)      | 需求、澄清、规格、设计、任务与验收追踪 |
| L4       | [workflows/](workflows/README.md) | 手动触发、产物、状态、依赖、质量与恢复 |
| L5       | [harness/](harness/README.md)     | 目录骨架，尚无完整运行能力             |

读取 AGENTS.md / CLAUDE.md；按名称或路径显式调用节点 Skill。每个节点保存产物并停止，不自动进入下游。原 Runner 命令已停用，不再依赖 packet。规格在 specs/features/<ID>/；执行证据和 HANDOFF 在 artifacts/workflows/manual/<ID>/。

画像、锁文件和目录本身不会注册 Skill 或工具。`pnpm check:ai` 校验目录/能力记录，`pnpm workflow:check` 校验手动登记和依赖；这些不执行 Agent，也不证明业务效果或完整 L4 成熟度。节点内确定性检查及既有 CI 保留，未建设新的分支保护或生产发布能力。
