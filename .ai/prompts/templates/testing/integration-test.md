---
id: integration-test
version: 1.0.0
status: pilot
---

# 模块与接口集成测试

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

### integration_boundary

{{input.integration_boundary}}

### behavior_cases

{{input.behavior_cases}}

## 执行指导

明确被测模块、真实经过的适配器和被替代的外部边界。验证正常、错误传播、数据契约、隔离和重复调用；固定 Fixture 避免依赖真实市场或计时器等待。异步 Server Component 的端到端行为用现有 Playwright 或实际服务验证，不声称纯函数测试能覆盖其渲染。保留请求级状态隔离。
