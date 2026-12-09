---
id: edge-case-analysis
version: 1.0.0
status: pilot
---

# 边界与失败场景分析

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

### behavior_contract

{{input.behavior_contract}}

## 执行指导

本轮只做分析。围绕空输入、极值、并发、乱序响应、取消、卸载、超时、重试、跨请求缓存隔离及权限失效建立场景表。每行注明前置状态、输入/操作、预期、风险和可用验证手段。只对目标范围提出场景，未知业务规则标为待确认，不自动创造业务要求。
