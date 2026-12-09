---
id: api-integration
version: 1.0.0
status: pilot
---

# API 与 Mock 集成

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

### api_contract

{{input.api_contract}}

### failure_cases

{{input.failure_cases}}

## 执行指导

先核对实际协议、HTTP 状态、错误语义、身份边界与 Mock 行为，不猜测接口字段。传输实现放 infrastructure；Domain 不依赖 fetch；Feature 协调数据。客户端远端状态优先沿用 TanStack Query；Server Component 可直接调用仓储，不为了复用而 HTTP 调自己的 Route Handler。检查取消、竞态、空结果与失败重试；涉及写请求不得擅自自动重试。当前无真实服务时明确保持 Mock。
