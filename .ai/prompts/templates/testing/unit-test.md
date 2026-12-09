---
id: unit-test
version: 1.0.0
status: pilot
---

# 单元测试补齐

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

### behavior_cases

{{input.behavior_cases}}

## 执行指导

从明确行为、独立输入输出和业务规则生成测试，而非照抄实现。先列测试清单，优先边界、非法输入、状态转换和不变性。纯领域逻辑使用现有 Vitest；UI 行为只有在测试环境能支持时选择组件测试，否则明确需要的工具或采用现有 E2E，不假装已安装 RTL。Mock 外部边界，不 Mock 正在测试的核心逻辑；保持确定性。
