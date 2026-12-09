# 手动节点协议 · 2.0.0 / pilot

本协议来自参考小册子第四章 L3 的规格/追踪链，以及第五章 L4 的 Stage、Contract、State、Dependency、Quality Gate、Recovery。当前刻意采用人工调用节点，便于观察；不是完整自动化 L4，也不是无法绕过的安全边界。

## 调用与职责

用户只需输入“使用 requirement-analysis Skill：<原始需求>”；后续输入“使用 spec-design Skill，任务 FAV-001”。AGENTS.md 将名称映射到 `.ai/skills/<name>/SKILL.md`。其他客户端可直接附上该路径。仓库目录不自动注册原生 Slash Command 或全局 Skill。

一次调用只完成一个节点。可以为本节点运行必要工具和确定性检查，不调用旧 Runner、不自动进入下一节点、不自动派发 Agent。缺少上游输入时保存 blocked 状态并列出需要的节点，不替用户执行。Skill 结束后展示实际产物、当前状态、问题和下一次调用示例；用户负责选择下一步，不要求额外机械审批。

## 任务与产物

有任务 ID 时复用。没有 ID 时，从上下文匹配唯一任务；新原始需求选择未占用的简短 ID（如 FAV-001），告知用户，无需为了编号额外审批。多个候选任务无法区分时只询问任务 ID，不覆盖任何任务。

- `specs/features/<ID>/requirement.txt`：原始需求，首次原样保存；变更保留旧版本。
- 同目录：analysis.json、spec.json、acceptance.feature、design.md、tasks.json。规格/设计/任务是可版本化研发资产，不写入 src 运行时。
- `artifacts/workflows/manual/<ID>/`：state.json、HANDOFF.md、preparation.json、implementation.json、verification.json、review.json、delivery.json、release.json、feedback.json、checks/。执行日志默认忽略，不放进 specs 或 docs。
- 修订前将被替换的产物复制到各自目录的 `history/<revision>/`，不要丢失原文、答复或失败证据。业务材料需脱敏后才考虑提交。

首次创建状态参考 `.ai/workflows/templates/state.json`；JSON 产物公共部分参考 `.ai/workflows/templates/artifact.json`。空模板只是编辑辅助，必须填入实际值，不得直接当完成产物。

每个 JSON 产物包含 metadata：taskId、node、revision（递增整数）、status、updatedAt、inputs（对象数组，每项 path、sha256）、limitations。design.md 等文本在头部写同等元信息。阶段字段由各 Skill 规定。用实际文件字节计算 SHA-256，不凭空填写。

## 状态与澄清

state.json 由当前 Agent 在本节点执行时更新：schemaVersion=1、mode=manual-only、taskId、currentNode、nodes（每节点 status、revision、inputs、outputs、updatedAt、reason）、history（事件及实际时间）。节点状态：pending / in-progress / waiting-input / blocked / completed / failed / stale。nextSuggested 只是建议，不表示已执行。

开始节点时保存 in-progress；有问题时先保存已有分析/草稿，再记录 waiting-input 和问题，然后提问。答复到来后记录真实答案及来源，继续同一节点。只有本节点前置条件满足、产物完整且无关键未决问题才能 completed。工具失败保存 failed/blocked 与实际原因，不能将未完成状态伪装成通过。

HANDOFF.md 每次更新：原始目标、当前节点/状态、产物链接、已确认事实、问题、实际检查与限制、下一次手动调用。它是 state.json 的阅读视图；不能只写交接文档而漏掉产物。

## 追踪与变更恢复

追踪链：FR-/BR-/NFR- → AC- → DESIGN- → TASK- → 代码/测试 → 验证证据 → 审核 → Git SHA（若实际提交）。引用唯一且有效、任务依赖无环、每项验收有实施和验证映射。

进入节点时检查上游 completed 状态和输入文件摘要；人工改过文件同样需要重新核对。原始需求、业务规则或规格变化时更新修订，标记所有依赖后继节点 stale；设计/任务/实现变化也使对应后继失效。保留旧文件和证据，不重置用户代码。验证与审核还绑定实际候选文件路径/字节摘要，候选变化必须重新手动调用相关节点。

只执行用户调用的恢复节点：澄清未决问题回 analyze/specify，设计问题回 design，任务问题回 tasks，验证/审核发现实现缺陷回 implement，然后重新 verify/review。循环失败时如实报告，是否继续由用户选择，不自动修复重试。

Git prepare 和 release 是可选节点，跳过时记录用户选择/原因；其他必要依赖不得靠 skip 绕过。质量检查通过不等于独立审核、用户批准、合并或上线。规则文本和手写状态不提供防篡改保证；现有 CI 保留，分支保护/部署/生产监控未在本次建立。
