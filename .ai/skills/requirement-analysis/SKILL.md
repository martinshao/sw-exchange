---
name: requirement-analysis
description: 分析 Exchange Web 交付流程中的需求、现状与业务未决问题，产出 analysis.json。已有完整规格的局部编码无需单独使用。
---

# requirement-analysis

所有路径相对仓库根目录。此技能由 AGENTS.md 或 Runner packet 显式引用，不假定 .ai/ 自动注册。

读取当前 packet、需求原文与 .ai/rules/spec-governance.md。按 nodes/analyze.md 核对实际代码与来源。将用户目标和现状、事实和假设分开；Bug 要有复现证据，重构要有现有行为基线。使用 packet 的 analysis 输出模板；关键未知规则记录到 questions 并向用户澄清，已有授权不新增审批。
