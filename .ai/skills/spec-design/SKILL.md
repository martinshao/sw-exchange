---
name: spec-design
description: 把已分析需求转为可追踪规格、技术设计和实施任务；用于工作流 specify/plan 阶段。
---

# spec-design

所有路径相对仓库根目录。此技能由 AGENTS.md 或 Runner packet 显式引用，不假定 .ai/ 自动注册。

读取 packet 和 .ai/rules/spec-governance.md。specify 使用 nodes/specify.md 与 specs/templates/workflow-spec.json，保持验收独立于实现。plan 使用 nodes/plan.md，建立稳定 ID、文件范围、任务依赖与验收映射。JSON 使用 packet 模板填写，Runner 将检查引用、范围、环和覆盖。未决规则不编造；已经明确的普通任务无需为了表单重复确认。
