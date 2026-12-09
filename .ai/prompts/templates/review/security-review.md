---
id: security-review
version: 1.0.0
status: pilot
---

# 前端安全审核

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

### trust_boundaries

{{input.trust_boundaries}}

## 执行指导

本轮只审核。围绕不可信输入到 HTML/URL、服务端授权、客户端状态信任、敏感缓存、日志和存储逐条检查。不能将前端路由保护视为后端鉴权，不能把 CSP 等建议当作已启用控制。输出风险位置、利用前提、影响、证据和修复方案；不访问真实凭据、用户证件或真实资金服务来做验证。仅报告与本次信任边界相关的问题。
