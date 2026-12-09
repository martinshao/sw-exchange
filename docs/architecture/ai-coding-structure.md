# AIC-002 · Project A 最终目标工程目录建设

日期：2026-12-08。输入：`ref/Project_A_Exchange_Web_AI_Coding_工程化实践.html` 第十一节、用户本轮授权。实施：Codex；负责人：待指定。修订：1。状态：目录骨架已实现；实际检查结果见下方验证记录，用户验收待进行。

## 背景与目标

第一步搭建业务工程，本步将第十一节最终目标目录落地。用户已明确要求现在建立这些目录，因此调整原先“随 L1～L5 逐步建目录”的节奏；功能实现仍按各阶段推进。

## 核心问题与实践原则

明确业务代码、项目知识、AI 工程资产和运行产物的边界。避免文件存在却被误认为自动执行能力已接入。沿用单应用，不新增 Monorepo、外部平台或运行时依赖。

## 目录设计

```text
sw-exchange/
├── src/                        业务工程（已有）
├── mocks/ tests/ public/        模拟、测试与静态资源（已有）
├── docs/
│   ├── product/ architecture/ domain/ api/ standards/ adr/
│   └── lessons-learned/
├── AGENTS.md                   Codex/支持此约定的 Agent 入口
├── CLAUDE.md                   Claude 入口，引用共享项目约定
├── ai-coding.yaml              项目画像草稿
├── ai-coding.lock              本地工程能力骨架版本记录（JSON）
├── .ai/
│   ├── prompts/
│   │   ├── templates/
│   │   ├── registry.yaml
│   │   └── composer/
│   ├── context/
│   │   ├── index.yaml
│   │   ├── manifests/
│   │   └── resolver/
│   ├── rules/
│   ├── skills/
│   ├── workflows/
│   │   ├── definitions/
│   │   ├── nodes/
│   │   ├── gates/
│   │   └── runner/
│   ├── harness/
│   │   ├── adapters/ tools/ policies/ sandbox/
│   │   └── execution/ verification/ recovery/ observability/
│   └── structure.json          本轮增加的结构验收清单
├── specs/
│   ├── templates/
│   ├── schemas/
│   └── features/
├── evaluations/
│   ├── datasets/
│   ├── benchmarks/
│   └── runner/
├── artifacts/                  本地制品，默认忽略内容
├── metrics/                    本地原始指标，默认忽略内容
├── scripts/                    结构检查脚本
├── .github/workflows/          既有 CI 通过 pnpm check 接入结构检查
└── README.md
```

## 技术选择与接入

画像、索引和登记表使用易读 YAML，当前为项目自定义草稿，没有对应运行时消费者。锁记录和结构清单使用 JSON，便于 Node 原生检查，不新增包依赖。锁记录只表示 `0.1.0-scaffold`，不锁外部能力包；业务依赖继续由 pnpm 锁文件管理。

`AGENTS.md` 保留 Next.js 自动维护区块，新增项目约定；`CLAUDE.md` 引用同一事实来源。这是文档入口，不保证每种 Agent 都会自动发现或递归读取链接。`.ai/skills/` 等必须后续通过原生加载或适配器接入，当前无新增工具权限、隔离执行、自动审批或自动发布能力。

## 实施与产出

1. 对照参考第十一节建立所有目录，空叶子以 `.gitkeep` 保留。
2. 为各能力目录写明职责、阶段与待建设状态。
3. 增加项目画像、能力骨架锁、Prompt 模板与登记表、Context 索引与清单、Spec 模板草稿。
4. 补齐 Agent 入口、知识导航、复盘和制品/指标规则。
5. 增加结构检查，接入现有 `pnpm check`；更新 README 中已经过时的阶段说明。

## 验收标准

| 编号   | 验收                                                  |
| ------ | ----------------------------------------------------- |
| AIC-01 | 第十一节每个目录都存在并有可保留的文件                |
| AIC-02 | 根目录 Agent 入口、画像与锁文件存在且可读             |
| AIC-03 | Prompt / Context / Spec 提供可查阅的起始模板和导航    |
| AIC-04 | 未实现的运行组件明确为 scaffold，未宣称 L1～L5 完成   |
| AIC-05 | artifacts/、metrics/ 原始产物被 Git 忽略，README 保留 |
| AIC-06 | pnpm check:ai、pnpm check 与格式检查通过              |

## 验证记录

本轮检查环境：macOS / Node.js v24.15.0 / pnpm 11.5.2。对象：AIC-002 修订 1，无 Git 提交号。检查结果：

| 检查                                    | 结果与证据                                                                                            |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `pnpm check:ai`（由 `pnpm check` 调用） | 通过：47 个目录、25 个入口文件、5 个 scaffold 能力记录                                                |
| `pnpm check`                            | 通过：ESLint、TypeScript、2 个测试文件 / 3 个测试、40 个模块 / 53 条依赖无架构违规、AI 目录检查       |
| `pnpm format:check`                     | 通过：所有匹配文件格式正确                                                                            |
| Git 忽略规则                            | 在临时 Git 仓库验证：artifacts/、metrics/ 的嵌套产物被忽略，两份 README 可跟踪；`.pnpm-store/` 被忽略 |

当前项目未初始化 Git，直接执行 git check-ignore 无法运行，因此在临时仓库复制相同 .gitignore 完成验证，未修改项目 Git 状态。

本轮未改动业务 UI、依赖版本和运行配置，未重新执行生产构建或浏览器 E2E；上述结果不代替第一步页面验收。YAML 的业务协议、Agent 自动加载以及 L1～L5 运行行为均不在本轮验证范围。

## 可复用资产与后续交接

结构清单、检查脚本和模板可作为后续项目的初稿；交易所领域和架构资料保留为项目专属。下一步从 L1 的任务分类、Prompt 标准和模板评审开始，逐步替换 scaffold；升级能力状态时同时更新锁格式、检查规则和实际验证证据，不能只改字段宣称完成。

## 2026-12-08 · L1P-003 演进

本页前文记录 AIC-002 目录落地时的历史状态。当前 Prompt 已升级为 1.0.0 / pilot，离线 Composer 已实现，L2～L5 仍保留 scaffold。能力锁已改为可记录不同阶段的本地工程能力锁；`pnpm check:ai` 校验其与 Prompt 登记及画像一致。库资产详见 [Prompt Library](../../.ai/prompts/README.md)，实际验证见 [L1P-003](../../.ai/prompts/evaluation/verification.md)。原始目录契约未取消。

## 2026-12-08 · WF-004 演进

Rules、六个项目 Skills 与 L3/L4 核心链路已建设为 1.0.0 / pilot。新增 Spec 契约、阶段状态、证据冻结、质量门禁、恢复与 Git 分支交付；当前 Agent 执行认知阶段，本地 Runner 执行确定性操作。Spec/Workflow 能力锁已更新，其余未实现组件保留原状态。详见 [.ai/workflows/README.md](../../.ai/workflows/README.md) 与 [本轮验证](../../.ai/workflows/verification.md)。

## 2026-12-09 · MVP 范围收敛

按用户最新要求，默认入口简化为可执行 mvp.yaml 的 plan / implement / verify 三节点，只交付可提交代码与检查记录。Git、逐节点审批、多 Agent 等留作非默认扩展，优先验证最小闭环。实际结果见 [.ai/workflows/mvp-verification.md](../../.ai/workflows/mvp-verification.md)。

## 2026-12-09 · MANUAL-005 手动节点 Skills

参考 `ref/AI_Coding_五个工程成熟度阶段_完整离线小册子.html` 第四章 L3 和第五章 L4，取消三节点自动推进及长流程自动模式，改为十一个独立节点 Skill。需求分析、业务规格、技术设计和任务拆解分离；验证和审核分离；Git 准备/交付及反馈也有独立入口。一次调用仅执行一节点并落盘，未决问题也保存 waiting-input 草稿。

新增 technical-design、task-breakdown、git-prepare、quality-verification、delivery-feedback、release-management；重写既有阶段 Skill 和导航别名。`.ai/workflows/definitions/manual.json` 登记依赖、Skill 和输出；manual-protocol.md 定义持久化、修订失效与恢复。`.ai/structure.json` 维护新增路径，workflow 能力锁保留 pilot 并标明 manual-single-node-skills / interactionVersion 2.0.0。

旧 flow/workflow/workflow:advanced 命令拒绝启动，历史库和测试保留为参考。quality/CI 命令保留；workflow:check 改为手动资产校验。specs/features/<ID>/ 保存可版本化需求/分析/规格/设计/任务，artifacts/workflows/manual/<ID>/ 保存本地运行状态、交接和真实日志。

手动模式有助于观察，不宣称实现完整 L4 的自动流水线、独立审核或强制分支保护。验证结果见 [.ai/workflows/manual-verification.md](../../.ai/workflows/manual-verification.md)。未修改业务运行时或 ref 原始参考。
