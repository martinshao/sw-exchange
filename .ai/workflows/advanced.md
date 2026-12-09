> 历史记录：此文中的 Runner、自动推进和旧命令已停用。当前入口为 `.ai/workflows/README.md`，不要按本文启动流程。

# 早期扩展原型（非默认 MVP）

本文件保留之前的长流程设计，不作为当前默认入口；以 README.md 为准。

# 需求到分支推送 · Workflow v1.0.0 / pilot

当前实现采用**本会话 Coding Agent + 本地持久化 Runner**：Agent 负责分析、规格、设计、实现与审核；Runner 执行阶段契约、分支准备、质量命令、证据绑定、提交与已授权推送。没有伪装成已接入的模型 API，也不依赖额外 Key。

## 自然语言入口

在本项目会话输入：

> 实现【需求描述】，按完整工作流推进到任务分支推送。使用已配置的 origin 远端。

根 AGENTS.md 将该任务路由到 `.ai/skills/deliver-requirement/SKILL.md`。Agent 创建需求文件并循环读取 next packet、完成阶段、运行自动步骤；不用用户逐条手工填阶段文件。其他 Agent 若不读取 AGENTS.md，需要显式让其读取这个技能。CLI 本身不理解自然语言或代替 Agent 编码。

## 流程

```text
需求原文
  → analyze：现状、目标、事实、问题
  → specify：可追踪需求与 Given/When/Then 验收，冻结规格
  → plan：技术方案、任务依赖、文件范围与验收映射
  → prepare：检查干净 Git 基线，创建新任务分支，导出版本化规格
  → implement：Agent 完成代码、测试及验收追踪
  → verify：实际命令与候选摘要绑定，失败进入修复
  → review：按规格与真实结果审查，阻塞发现不能交付
  → deliver：定向暂存、提交、已授权推送、确认远端 SHA
```

三条定义：feature / bugfix / refactor；共用上述契约，分析/开发指导按类型补充复现或行为基线。当前串行单 Agent，不建设多 Agent DAG 调度平台。plan 的依赖图用于检查和实施顺序，不声称并行调度已经实现。

## CLI 与持久化

```bash
pnpm workflow:advanced -- doctor
pnpm workflow:advanced -- start --id EX-001 --requirement artifacts/workflows/intake/EX-001.txt --kind feature --push --remote origin
pnpm workflow:advanced -- next --id EX-001
pnpm workflow:advanced -- complete --id EX-001 --result artifacts/workflows/runs/EX-001/staging/analysis.json
pnpm workflow:advanced -- advance --id EX-001
pnpm workflow:advanced -- status --id EX-001
pnpm workflow:advanced -- repair --id EX-001
pnpm workflow:advanced -- revise --id EX-001 --requirement artifacts/workflows/intake/EX-001-v2.txt
```

命令中的 `--` 用于 pnpm 参数转发。complete 只接受 Agent 阶段结果；advance 只运行当前自动阶段。没有显式 `--push` 的运行只提交本地任务分支，并在交付收据中明确 pushed=false；若用户已明确要求分支推送，Agent 应在 start 时沿用该授权，不再重复询问。

- `artifacts/workflows/runs/<id>/state.json`：阶段、事件历史、摘要、修复次数与 Git 提交日志。
- 同目录 `requirement.txt / outputs/ / checks/ / history/ / staging/ / delivery.json`：原始输入、冻结阶段产物、真实命令结果、修订历史、Agent 临时输出和交付收据；均默认被 Git 忽略。
- `specs/features/<id>/spec.json` 和 `plan.json`：在任务分支内导出的版本化规格与方案，随交付提交。
- start 后控制资产改变会使运行停止；正常业务流程不能自改规则、Runner 或门禁换绿。修订用 revise，代码修复用 repair，最多三次；不会丢弃已有代码或覆盖用户工作。
- 原子状态写入与每个 run 的进程锁支持恢复；死进程的锁可自动清理。活进程锁不能被另一个命令抢占。
- 质量、审核绑定 Spec 和候选文件摘要。代码变了必须 repair / 重新验证；旧审核不继续有效。
- 提交写入前保存意图；重复交付会核对已存 SHA，崩溃后可按提交标记恢复。同一 SHA 已在远端时直接确认，不再推送；Git 失败不使用 force/reset。

## 现有仓库前提

analysis/specify/plan 可以在未初始化 Git 时运行。prepare 必须已有 Git 初始提交和干净工作区；请求推送时还须有明确配置的远端与可用凭据。Runner 不自动创建托管仓库、不修改全局 Git 身份、不自动暂存当前工程做基线，不从参考文件推断推送目标。

截至本轮，当前项目没有 .git 或正式远端。因此当前目录可进入分析与规格阶段，真正 prepare / 推送仍需建立用户选定的 Git 基线和远端；已在隔离临时仓库中测试真实本地 bare-remote 推送，不将其称为 GitHub 生产推送。

## 检查与边界

```bash
pnpm workflow:check
pnpm test:workflows
pnpm check
```

默认必需门禁见 gates/quality.yaml 与 rules/policy.yaml；涉及 TSX/JSX/CSS、路由时额外要求 build 与 e2e。输入需求里的命令不作为可执行配置；只执行被配置版本绑定的 argv，不使用 shell 拼接。

本地文件可被用户/工具修改；摘要和审查声明是工程一致性机制，不是防篡改签名、可信身份认证或沙箱。当前会话 Agent 的审查也不等于独立人员批准。分支推送不等于 PR、合并、部署或完整企业级 L3/L4 成熟度。

详见 [阶段契约](nodes/README.md)、[验证与实施记录](verification.md)、[项目规则](../rules/README.md) 与 [项目 Skills](../skills/README.md)。
