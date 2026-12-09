---
name: git-delivery
description: 核对验证审核后保存交付收据，按已有明确授权提交或推送；不合并部署。
---

# git-delivery

只执行 `deliver` 节点。先读取 `.ai/workflows/manual-protocol.md`，采用其中的任务定位、产物、状态、修订和停止规则。所有路径相对仓库根目录；不需要 Runner、packet、API Key 或 Slash Command。调用本 Skill 即允许保存本节点产物，不等于授权下游节点。

前置节点：review。
产物：`delivery.json`。

读取当前规格、同一候选的验证和审核，重新核对文件摘要与真实 Git 状态。只有 checks/验收通过且 accepted=true、无未解决阻塞问题才能交付。

用户本次仅调用交付 Skill 且未要求 Git 写入时，生成可提交清单即可。用户明确要求提交或推送时沿用已有授权，只定向暂存本任务文件，核对暂存 Diff 后提交；推送必须有明确目标与授权。不得全量暂存、force push、reset、自动合并或部署。重试先核对已存 SHA 和远端，避免重复提交/推送。

delivery.json 保存 files、specRevision、verification、review、readyToCommit、committed、commitSha、pushed、remoteConfirmation、limitations。未运行操作用 false/null；未验证的候选不能写成 readyToCommit。完成即停止；合并/部署只有用户明确要求且有真实能力和证据时另行执行，不因调用本节点自动获得授权。

结束时展示产物的可点击路径、状态、待确认问题/限制及下一节点的调用示例，然后停止。用户回答本节点问题时继续本节点，不自动进入下一个 Skill。
