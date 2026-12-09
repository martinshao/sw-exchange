# L3 · 工作流规格

当前 1.0.0 / pilot：Runner 校验需求、验收、任务和实现追踪；规格冻结后摘要绑定所有后续阶段。尚未建设完整企业级 Spec 平台或所有契约类型。

- templates/workflow-spec.json：编辑起始模板，空值须由 Agent 按真实需求填写。
- schemas/workflow-spec.schema.json：编辑器使用的标准 JSON Schema；Runtime contracts.mjs 还检查唯一 ID、覆盖和跨产物引用。
- features/<run-id>/：prepare 阶段导出的 spec.json 与 plan.json，随任务分支提交。

执行入口是 .ai/skills/deliver-requirement/SKILL.md 和 .ai/workflows/README.md。原有 feature.md 保留为手工规格参考。
