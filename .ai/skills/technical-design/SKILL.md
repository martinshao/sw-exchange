---
name: technical-design
description: 依据业务规格设计架构、状态、数据和接口方案；不拆任务或编码。
---

# technical-design

只执行 `design` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：specify。
产物：`design.md`。

读取当前 spec.json、相关源码、`docs/architecture/foundation.md` 和 `.ai/rules/architecture.md`。形成技术方案，不改业务代码。

保存 design.md：元信息与输入摘要、DESIGN- 稳定 ID、对应需求/验收、现状与设计选择、模块边界与公共出口、状态和数据流、持久化/错误恢复、备选方案及取舍、修改范围与验证策略。需要数据模型或接口时在本目录新增 data-model.md / contracts/ 并列入 outputs；无接口变化就明确不适用，不创建占位协议。

技术选择不能悄悄更改业务规则；发现规格矛盾时写 blocked 和回退原因，交给用户重新调用分析或规格节点。方案完成后停止，不拆任务、不编码。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
