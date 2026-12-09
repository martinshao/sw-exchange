---
name: react-implementation
description: 依据已冻结 Exchange Web 规格和任务计划实现 React/Next.js 功能及回归验证；用于工作流 implement 阶段。
---

# react-implementation

所有路径相对仓库根目录。此技能由 AGENTS.md 或 Runner packet 显式引用，不假定 .ai/ 自动注册。

先读取 packet 的 spec/plan、.ai/rules/architecture.md 和 nodes/implement.md，再核对实际实现与本地 Next.js 文档。沿用现有 React 状态、TanStack Query 和模块公共入口。按任务小步实现，填写每条验收的代码与测试映射。失败测试来源于真实需求；不弱化断言，不修改质量控制。提交前交给 Runner verify/review，不能自己宣布整条流程成功。
