---
id: performance-review
version: 1.0.0
status: pilot
---

# React 与 Next.js 性能审核

## Goal

{{goal}}

## Context

{{context}}

相关文件（必须由使用者先核对）：
{{related_files}}

## Scope

{{scope}}

非目标：
{{non_goals}}

## Constraints

{{constraints}}

## Examples

{{examples}}

## Verification

{{verification}}

## Deliverables

{{deliverables}}

## 场景输入

### performance_symptom

{{input.performance_symptom}}

### measurement_plan

{{input.measurement_plan}}

## 执行指导

本轮只分析和审核。先明确可观察症状、运行环境、数据量与测量方式。优先查独立请求串行、客户端包体、跨边界序列化、无效订阅和派生状态 Effect，再查昂贵渲染。对每个建议注明证据、成本、验证办法；没有测量不编造收益。不能为减少 barrel 导入而突破本项目 Feature 公共入口，也不能无条件添加 memo、虚拟化或新依赖。
