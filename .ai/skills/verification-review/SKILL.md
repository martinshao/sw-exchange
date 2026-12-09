---
name: verification-review
description: 对工作流候选代码按规格和实际验证证据审核，记录阻塞问题；用于 review 阶段。
---

# verification-review

所有路径相对仓库根目录。此技能由 AGENTS.md 或 Runner packet 显式引用，不假定 .ai/ 自动注册。

读取 packet、nodes/review.md、冻结 spec、当前 Diff 与 verify 日志。按 .ai/rules/delivery.md 对照全部验收，报告触发条件、文件、影响和严重度；未解决 blocker/high 阻止交付。明确当前 Agent 审核与人工/独立审核区别。使用实际 packet candidateDigest/specDigest，不沿用旧摘要；修改代码后必须 repair 和重新验证。
