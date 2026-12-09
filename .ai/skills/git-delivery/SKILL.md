---
name: git-delivery
description: 检查工作流任务分支、候选证据和 Git 交付状态，推进提交及已授权的分支推送；不用于合并主分支或部署。
---

# git-delivery

所有路径相对仓库根目录。此技能由 AGENTS.md 或 Runner packet 显式引用，不假定 .ai/ 自动注册。

读取 .ai/rules/delivery.md 与 packet。先运行 doctor/status，确认已有 Git、任务分支和远端。正常 Git 写入由 advance 调用 Runner 完成；禁止 force push、全量暂存和覆盖用户工作。确认 push 来源于用户已有授权；未配置真实目标时保留可审查结果并明确阻塞。重试交付先核对已存提交和远端 SHA，不能重复提交或声称未执行的推送成功。
