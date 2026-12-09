> 历史记录：此文中的 Runner、自动推进和旧命令已停用。当前入口为 `.ai/workflows/README.md`，不要按本文启动流程。

# Stage Contract v1.0.0

Agent 阶段的输入由 next packet 明确列出，输出 JSON 使用 packet.outputTemplate。Runtime 校验在 runner/contracts.mjs，规格的编辑器契约在 specs/schemas/workflow-spec.schema.json。

| 阶段      | 输入                    | 输出与关口                                                                                                         |
| --------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| analyze   | 需求原文、实际源码      | summary/currentBehavior/targetBehavior、sourceFiles、questions；来源必须可读取                                     |
| specify   | analysis、真实业务答复  | spec：requirements、acceptance、scope、nonGoals、constraints、exceptions、risks、openQuestions；冻结时没有未决问题 |
| plan      | 冻结 spec               | specDigest、design、decisions、tasks；引用和文件范围有效、依赖无环、验收覆盖完整                                   |
| prepare   | spec/plan、Git 基线     | task branch、base SHA、远端摘要及版本化 spec/plan                                                                  |
| implement | spec/plan、分支源码     | specDigest、summary、completedTaskIds、traceability；全部任务和验收被覆盖、引用文件存在                            |
| verify    | 当前候选、配置门禁      | 每个命令退出状态和日志、candidateDigest、specDigest、策略摘要                                                      |
| review    | spec、Diff、真实 verify | accepted、reviewer/Type、findings、acceptanceEvidence、remainingRisks；没有未解决 blocker/high                     |
| deliver   | 同候选的 verify/review  | 任务分支、commit SHA、实际远端确认、pushed 状态及收据                                                              |

需求 ID 为 FR-/BR-/NFR-，验收 AC-，任务 TASK-。覆盖关系：需求 → 验收 → 任务 → 实现/测试 → 实际门禁 → 审核 → Git SHA。静态引用完整不代表业务语义正确，Agent 与人工仍需审查。

模板空值用于 Agent 填写，不是可直接通过的结果。禁止提交伪造的人工批准、未运行检查或缺陷结论。对于需求歧义，记录问题和实际答复后推进，不无条件增加所有任务的人工审批。
