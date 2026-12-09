# React 前端 Prompt 实践调研

查询日期：2026-12-08（Asia/Shanghai）。通过 GitHub Connector 读取仓库 API 元数据和原作者文件；关键主文件已在固定提交复读并确认一致。Star 是整个仓库的关注度快照，不是某个 React Prompt 的评分；本次不是 GitHub 全站排名，也不证明模型效果。机器可读来源见 [sources.json](sources.json)。

| 仓库                                                                              | Star 快照 | 原作者实践入口                                                                                                                                                                                                                                                                                             | 本项目取舍                                                                                                |
| --------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)           | 35,639    | [React Best Practices](https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices/SKILL.md)                                                                                                                                                     | 采用按影响排序的性能分析、独立读取并发、派生状态不靠 Effect 同步；落入 React 公共片段、API 与性能审核模板 |
| [github/awesome-copilot](https://github.com/github/awesome-copilot)               | 41,926    | [React Agent](https://github.com/github/awesome-copilot/blob/ddc1b0bf3722e2e08edf8178bf9a53b7b72f3268/agents/expert-react-frontend-engineer.agent.md)、[Next.js Instructions](https://github.com/github/awesome-copilot/blob/ddc1b0bf3722e2e08edf8178bf9a53b7b72f3268/instructions/nextjs.instructions.md) | 采用明确的服务端/客户端边界、类型、可访问性、测试和任务适用条件；落入组件、API、集成与审核模板            |
| [PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules) | 41,221    | [Next.js / React / TypeScript Prompt](https://github.com/PatrickJS/awesome-cursorrules/blob/b044f956f021b6e8877f16781bcfc466a6a120e9/rules/nextjs-react-typescript-cursorrules-prompt-file.mdc)                                                                                                            | 采用简洁类型信息、先处理错误边界、模块化与响应式检查；重写为本项目指导，不复制整套技术选型                |

## 冲突与过滤

- Vercel 的减少 barrel 导入建议不能覆盖本项目 Feature 公共 index 边界；优化具体导出并测量。请求去重原则可以借鉴，但本项目已用 TanStack Query，不为示例换成 SWR。
- Copilot 的版本专属 Hook 与 Cache Components 建议须先核对本地版本和配置，不要求每个任务使用最新 API；沿用本仓库命名与文件布局，不批量改名。
- awesome-cursorrules 示例包含旧版 Next.js、多个与当前无关的技术，以及强制库/格式约定；排除这些内容，保留可迁移的工程原则。
- 所有来源都不能提供本项目业务规则、执行授权或真实验收。未安装外部 Skill，未执行来源中的工具声明。

本库为基于来源思想的原创中文任务资产，不分发外部完整模板或代码。许可核对：Vercel Skill front matter 声明 MIT（仓库 API 没有给出根许可）；Copilot 仓库 API 为 MIT；awesome-cursorrules 仓库 API 为 CC0-1.0。后续若复制原文/代码，应另行保留相应许可与版权声明。

本地 L1 指南第六～九章决定七要素、模板资产、人工 SOP 与确定性验证；GitHub 来源补充 React 实施细节。后续真实任务失败应回写版本与反馈，不能仅凭高 Star 宣称“最佳”。
