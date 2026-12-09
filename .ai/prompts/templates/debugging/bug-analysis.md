---
id: bug-analysis
version: 1.0.0
status: pilot
---

# 缺陷定位分析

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

### reproduction_steps

{{input.reproduction_steps}}

### expected_behavior

{{input.expected_behavior}}

### actual_behavior

{{input.actual_behavior}}

## 执行指导

本轮只分析，不修改文件。先复现或核对可信日志，区分事实、假设和无法验证的信息。定位触发条件、调用链、状态/Effect 时序、资源清理和最近相关变更；每个根因假设写证据及排除方法。输出根因候选、最小修复范围和回归方案；没有复现成功就明确标注，不能把猜测写成结论。
