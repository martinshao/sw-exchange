---
id: behavior-preserving
version: 1.0.0
status: pilot
---

# 保持行为的重构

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

### invariants

{{input.invariants}}

### regression_checks

{{input.regression_checks}}

## 执行指导

先列现有可观察行为、公共 API、调用方和必须保持的不变量，并确认回归基线。分小步改善结构，每步保持运行；不把重构夹带为功能或协议修改。守住 Feature index 边界、纯 Domain 与现有命名规范。发现既有 Bug 时单独记录，不悄悄改变语义。输出前后职责映射及每个不变量的验证证据。
