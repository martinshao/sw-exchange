---
id: code-review
version: 1.0.0
status: pilot
---

# 代码审核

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

### review_target

{{input.review_target}}

## 执行指导

本轮只审核，不修改代码。先读取指定 Diff 或文件；没有 Git 时使用明确文件与提供的基线，不能虚构 Diff。按严重程度列可复现缺陷与回归风险：路径和位置、触发条件、影响、证据、建议及缺失验证。区分阻塞缺陷和风格偏好；无发现时说明已审范围与残余风险，不能宣称没有缺陷。AI 审核不等于人工批准。
