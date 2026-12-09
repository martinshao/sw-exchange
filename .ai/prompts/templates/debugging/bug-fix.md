---
id: bug-fix
version: 1.0.0
status: pilot
---

# 最小缺陷修复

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

先复现问题，确认失败源于目标缺陷。有可靠自动复现途径时先建立失败回归测试，再做最小修复；无法自动复现时说明替代证据。覆盖异常、重试、重复触发及卸载清理等相关边界。保留现有协议与正常行为，不进行无关重构，不删除、跳过或弱化断言。前端请求锁只控制实例内并发，不宣称保证服务端幂等。
