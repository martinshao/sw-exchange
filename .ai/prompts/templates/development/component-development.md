---
id: component-development
version: 1.0.0
status: pilot
---

# React 组件开发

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

### component_contract

{{input.component_contract}}

### ui_states

{{input.ui_states}}

## 执行指导

先确认组件使用位置、props/事件契约、受控或非受控状态及服务端/客户端边界。优先复用 shared/ui，业务组件留在 Feature。语义 HTML、可见标签、焦点管理与键盘交互按组件需要落实；覆盖提供的 UI 状态。不要仅为简单派生值增加 Effect 或 memo；视觉验证和交互验证分别记录。
