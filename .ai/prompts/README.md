# L1 · Prompt-driven Coding Library

版本 **1.0.0 / pilot**。已完成本项目 Prompt 规范、15 类模板、登记、离线组装、输入校验和工程验证；真实业务效果待试点。依据 [本地 L1 指南](../../ref/L1-Prompt-driven-Coding.html) 的场景、七要素、资产库、SOP、质量和度量内容裁剪，源码仍在 src/，不建设独立平台。

## 从这里开始

```bash
pnpm prompt:list
pnpm prompt:compose --task .ai/prompts/examples/feature-development.json
```

选择模板，复制 examples/ 中合适输入并填写真正的目标、范围和验收。阅读生成的 Prompt 后粘贴到实际 Coding Agent；它不会自动运行。保存结果可加 `--output artifacts/prompts/your-task.md`，已有文件不会覆盖。所有输入路径相对仓库根目录。

| 资产                                                                 | 用途                                                                |
| -------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [standard/use-cases.md](standard/use-cases.md)                       | 15 类场景、输入、只读/写入与 SOP 选择                               |
| [standard/prompt-standard.md](standard/prompt-standard.md)           | 七要素、模式与反模式                                                |
| [standard/sop.md](standard/sop.md)                                   | 人工主导流程与任务风险                                              |
| [standard/lifecycle.md](standard/lifecycle.md)                       | 生命周期、版本、反馈与效能记录                                      |
| [checklists/definition-of-done.md](checklists/definition-of-done.md) | 完成标准和审核输出                                                  |
| [registry.yaml](registry.yaml)                                       | Composer 实际消费的模板登记表                                       |
| templates/                                                           | development、debugging、testing、review、refactoring、documentation |
| fragments/                                                           | 通用、React/Next.js、Exchange 项目约束                              |
| [templates/task.md](templates/task.md)                               | 可裁剪的手工七要素模板                                              |
| examples/                                                            | 功能、组件、API、Bug 四个输入示例；不会自动实现业务                 |
| [composer/README.md](composer/README.md)                             | 组装器用法、协议和限制                                              |
| [references/github-practices.md](references/github-practices.md)     | 高 Star 原仓库调研、快照与取舍                                      |
| [evaluation/README.md](evaluation/README.md)                         | 工程验证、真实任务试点和评估边界                                    |
| [evaluation/verification.md](evaluation/verification.md)             | 本轮计划、验收与实际检查结果                                        |
| [CHANGELOG.md](CHANGELOG.md)                                         | 版本变更记录                                                        |

## 检查与维护

```bash
pnpm prompt:check
pnpm test:prompts
pnpm check
pnpm format:check
```

模板不是越长越好；公共片段保持精简、场景按需选择，不把整个 GitHub 库灌入上下文。当前发布状态 pilot，不把组装器通过等同于模型任务通过。维护者确认真实任务效果后再按 lifecycle.md 晋级。

本轮不包含企业工具采购/准入、账号治理、团队推广、完整效能实验，也不宣称参考文档十五项 L1 成熟度全部验收。L2 Context Resolver、L3 Spec 系统、L4 Workflow Runner、L5 Harness 均保持原阶段；目录中的文件不会自动安装为 Skill，也不会改变工具权限。
