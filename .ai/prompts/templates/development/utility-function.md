---
id: utility-function
version: 1.0.0
status: pilot
---

# 纯函数与领域规则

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

### input_output_examples

{{input.input_output_examples}}

## 执行指导

根据独立输入输出样例实现最小纯函数，先确认空值、非法值、边界与不变性。领域规则放 domain，跨业务通用工具放 shared/utils。避免 React、网络及全局可变状态泄漏。金融金额需有明确精度和舍入规则，规则未知先澄清。用业务预期写断言，不复制实现公式作为预期。
