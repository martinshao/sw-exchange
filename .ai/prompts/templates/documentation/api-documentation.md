---
id: api-documentation
version: 1.0.0
status: pilot
---

# 接口文档维护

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

### api_surface

{{input.api_surface}}

### documentation_target

{{input.documentation_target}}

## 执行指导

先阅读真实 Route Handler、仓储和相关测试，再维护指定接口文档。记录方法、路径、参数、返回、状态码、错误、Mock 范围与示例；未知协议明确标注。文档示例使用虚构数据，不引入凭据。核对文档与实现一致，仅修改约定文档范围，不顺手改变接口行为。
