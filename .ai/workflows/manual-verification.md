# MANUAL-005 · 手动节点改造验证

日期：2026-12-09。状态：工程资产维护检查通过；业务节点真实试跑待用户逐次调用。不代表 L3/L4 全部成熟度验收。

依据：`ref/AI_Coding_五个工程成熟度阶段_完整离线小册子.html` 第四章的需求澄清、规格、设计、任务及追踪链，第五章的阶段契约、状态、依赖、质量、恢复与反馈。原始参考未修改。

变更：十一个单节点 Skill；需求与产物持久化、草稿、修订及后继失效；旧自动命令和直接 CLI 停用；质量检查/CI 保留。Git prepare/release 可选，合并发布未接入新服务或配置。

实际维护验证：

| 检查                                | 结果                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| pnpm check                          | 通过：lint、类型、3 项业务测试、架构、AI 目录、Prompt 及历史 MVP 回归                     |
| pnpm check:ai（包含于 check）       | 77 个目录、115 个入口文件和 5 项能力记录通过                                              |
| pnpm workflow:check（包含于 check） | 11 个手动节点、Skill 元信息与依赖通过                                                     |
| pnpm format:check                   | 通过                                                                                      |
| pnpm test:workflows:advanced        | 12 项历史库回归通过，不是新手动 Skill 的行为验收                                          |
| 手动登记负向探测                    | 循环依赖、未知依赖、输出路径越界和重复节点 ID 均被拒绝                                    |
| 全部 Skill 元信息                   | 15 个 Skill 的 YAML、name 与 description 通过 Node yaml 解析和核对                        |
| 停用入口探测                        | flow、workflow、workflow:advanced、直接 cli.mjs/mvp.mjs 五条入口均返回退出码 1 和停用说明 |
| git diff --check                    | 通过                                                                                      |

完整 check / format 日志在被忽略的 `artifacts/maintenance/manual-005/`。skill-creator 的 Python quick_validate 未能启动（环境缺少 PyYAML），未声称其通过；使用项目现有 Node yaml 解析器完成元信息与节点资产校验。

本轮仅维护工程资产，没有改业务页面或依赖版本，未重跑 build/E2E；此前构建权限和移动端遮挡问题未在本轮修复。next-env.d.ts 是任务开始前已有变更，保留。未提交或推送 Git。结构检查不代表 Agent 行为或真实业务效果。

建议用户手动观察：

1. 只输入 requirement-analysis 与自选行情需求，检查原始需求、analysis.json、state.json、HANDOFF.md 是否真实保存，未决问题是否先落盘，是否停止在 analyze。
2. 回答问题，检查同任务更新及事实/建议区分；再独立调用 spec-design，检查 AC 与需求映射及验收场景。
3. 分别调用 design/tasks，检查上游依赖、任务 DAG、文件范围和验收覆盖，不能提前改业务代码。
4. 在独立实验任务修改规格后调用下游，检查旧输入摘要失效；缺输入应 blocked，不自动补跑上游。
5. 在后续实际业务实现中观察 verify 的失败日志、候选摘要与 review 的独立性声明，失败不能自动转绿或交付。
6. 未给 Git/发布授权时调用对应节点，检查只有准备/收据或阻塞说明，没有未经要求的提交、推送、合并或部署。

上述是待执行行为场景，不是已经通过的测试报告。本次不代替用户执行自选行情需求分析或创建已确认规格。
