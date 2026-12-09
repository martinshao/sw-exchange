---
name: sw-run
description: 兼容旧名称，导航或查看手动节点；不执行自动工作流。
---

# sw-run

读取 `.ai/workflows/README.md`；旧 Runner 及 auto/manual 切换已停用，不调用 flow/workflow 命令。
本入口对应：git-prepare、react-implementation、quality-verification、verification-review、git-delivery、release-management、delivery-feedback。有明确单一节点时读取其 Skill 并只执行该节点，否则展示可选调用方式后停止。sw-status 只读取 `artifacts/workflows/manual/<ID>/state.json` 和 HANDOFF.md，不写状态；旧运行需明确标记为历史，不声称已迁移。
