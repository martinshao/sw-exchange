---
name: deliver-requirement
description: 按三个节点完成 Exchange Web 明确需求，交付代码、测试和可提交变更清单；适用于小功能与缺陷，普通问答不启用。
---

# 最小需求交付

1. 读取 .ai/workflows/README.md。将用户原文保存到 artifacts/workflows/intake/<ID>.txt，执行 `pnpm flow -- start --id <ID> --requirement <路径>`。
2. 循环执行 `pnpm flow -- next --id <ID>`：plan 节点阅读实际代码后形成最小目标/范围/验收/方案；implement 节点实际修改代码和必要测试，再审读自己的变更。读取 packet 指向的节点指令，按 outputTemplate 填写 JSON，用 complete 提交阶段结果。不要只输出计划就停止。
3. verify 节点执行 `pnpm flow -- run --id <ID>`；根据真实失败日志修复，repair 后再次完成 implement 并验证。通过才交付代码、文件清单、验收对应说明和实际检查结果；不能虚构通过。
4. 需求明确时连续推进，不默认逐节点审批。关键规则未知先澄清；用户要求暂停、查看或只做某节点时停止，并用 pause/status/next 保留恢复入口。已有用户工作保持不动。
5. 当前 MVP 不要求 Git，也不自动提交、推送、调用子 Agent 或新增模型服务。用户明确要求扩展 Git 交付时再考虑 advanced 流程，不将原长流程作为默认。
