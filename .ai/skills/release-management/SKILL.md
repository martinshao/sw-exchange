---
name: release-management
description: 手动核对合并发布条件，按明确授权执行可用的合并或部署并保存收据；不从交付状态推断已经上线。
---

# release-management

只执行 `release` 节点。先读取 `.ai/workflows/manual-protocol.md`；输入为同一候选的规格、验证、审核、delivery.json 及用户明确提供的 PR/CI/发布环境。输出为 `artifacts/workflows/manual/<ID>/release.json`。

核对实际提交 SHA、远端 PR/CI 结果、所需人工审核、目标分支/环境与部署方式。缺少发布配置、外部读取能力、必要批准或执行权限时保存 blocked，列明缺项；不得把本地检查当成远端 CI、把同会话审核当成独立审核。

只有已有明确合并/部署授权且前提齐备时执行对应操作；仅调用本 Skill 默认只做准备检查。不要绕过分支保护，不自动创建 CI/CD、修改权限、生产配置或凭据。执行后核对实际 merge SHA、部署标识、环境健康与回滚入口；失败保存实际日志，不自动重试发布或回滚。沿用用户已给出的授权，不重复索要。

release.json 除共同 metadata 外保存 commitSha、pullRequest、ciEvidence、requiredApprovals、target、readiness、authorizedActions、performedActions、merged、mergeSha、deployed、deploymentId、healthEvidence、rollback、limitations。未执行用 false/null，不填虚构链接。用户明确本轮只做本地 Demo 时记录 not-requested，不能写成 deployed。

完成后展示产物、状态、限制和 delivery-feedback 调用示例，然后停止。反馈节点允许直接从本地交付开始，不强制要求生产发布。
