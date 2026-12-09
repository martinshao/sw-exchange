---
id: feature-development
version: 1.0.0
status: pilot
---

# 业务功能开发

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

### acceptance_criteria

{{input.acceptance_criteria}}

## 执行指导

先追踪路由、Feature 公共出口、Domain 与仓储调用，列出最小变更方案。按验收条件实现一条完整用户路径，覆盖正常、空、失败与恢复状态；复用已有组件。不要顺手实现其他 Backlog 需求。UI 变更实际检查桌面、移动端和键盘交互；未运行的检查如实记录。
