# L3 · 手动规格资产

通过 requirement-analysis → spec-design → technical-design → task-breakdown 分别形成 `features/<ID>/requirement.txt`、analysis.json、spec.json、acceptance.feature、design.md、tasks.json。按复杂度补充 data-model.md / contracts/，不创建无用占位。

原始需求、澄清、业务规格、技术方案和任务分开保存；稳定 ID 连接需求、设计、任务、实现与验收。草稿不是已批准规格；关键问题未解决不得形成可实施基线。修订保留历史并使依赖结果失效。

字段和状态规则见 `.ai/workflows/manual-protocol.md`，节点使用见 `.ai/workflows/README.md`。模板 workflow-spec.json 与其 JSON Schema 仍供业务规格字段参考；新手动产物 metadata 是协议扩展，不宣称旧 Runner 契约已自动校验所有新产物。运行证据在被忽略的 artifacts/workflows/manual/<ID>/。
