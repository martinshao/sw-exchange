# 项目手动 Skills

当前默认每次只执行一个节点，完成即保存产物并停止。无需 packet 或 Runner。调用方式：“使用 `<Skill 名>` Skill：<需求或任务 ID>”；若客户端未发现该名称，显式引用 `.ai/skills/<Skill 名>/SKILL.md`。

节点、依赖和输出的唯一登记见 [manual.json](../workflows/definitions/manual.json)；使用示例见 [Workflow](../workflows/README.md)，状态/修订规则见 [手动协议](../workflows/manual-protocol.md)。

需求分析 requirement-analysis → 规格 spec-design → 技术设计 technical-design → 任务 task-breakdown → 可选 Git 准备 git-prepare → 实现 react-implementation → 验证 quality-verification → 审核 verification-review → 交付 git-delivery → 反馈 delivery-feedback。

旧 deliver-requirement、sw-plan、sw-run、sw-status 仅为兼容入口：说明节点或查看已有手动状态，不自动运行流程。Skill 文件不等于全局安装、原生 Slash Command 或工具授权。
