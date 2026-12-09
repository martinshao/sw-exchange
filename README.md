# Exchange Web

加密货币交易所单项目 AI Coding 工程化实践。当前完成 **基础工程与目录设计（Foundation v0.1）**，提供可运行的模拟行情 Demo。已补齐第十一节 AI Coding 最终目标目录骨架（AIC-002）；尚未实现完整 V0.1 存量业务，Prompt Library 与离线 Composer 已进入 pilot，Spec / Workflow 已切换为手动节点 Skills / pilot，Context Resolver 与 Harness 仍待建设。

## 本地运行

要求 Node.js 24 LTS、pnpm 11.5.2（`corepack enable`）。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开 http://127.0.0.1:3000 ，自动进入 `/zh-CN`。不需要 `.env`、数据库、API Key 或外部行情服务。

```bash
pnpm check                 # ESLint、类型、测试、架构边界、AI 目录结构
pnpm check:ai              # 第十一节 AI Coding 目录与骨架锁记录
pnpm format:check          # 格式检查
pnpm build                # 生产构建
pnpm start                # 启动生产构建
pnpm exec playwright install chromium  # 首次 E2E 安装浏览器
pnpm test:e2e             # 桌面和移动端；自动启动 3000 端口测试服务器（本地复用已启动的服务）
```

## 工程目录

仓库根目录 `sw-exchange/` 即参考设计中的 `exchange-web/`，不再嵌套第二个应用。

```text
src/
├── app/                       Next.js App Router：只组合页面与路由
│   ├── [locale]/
│   │   ├── (public)/          /zh-CN：首页 Demo
│   │   ├── (auth)/login/      登录入口占位
│   │   ├── markets/           行情 Demo
│   │   ├── trade/             交易入口占位
│   │   ├── assets/            资产入口占位
│   │   ├── kyc/               认证入口占位
│   │   └── account/           个人中心入口占位
│   └── api/                   health、markets 模拟接口
├── features/                  home、markets、trade、auth、assets、kyc、account
├── domain/                    market、trading、order、asset、identity、kyc
├── infrastructure/            api、websocket、auth、storage、monitoring
├── shared/                    ui、components、hooks、utils、types、constants、config
├── providers/                 客户端 Provider；每次挂载独立 QueryClient
├── styles/                    全局样式与设计变量
└── i18n/                      locale 白名单；当前仅支持 zh-CN
mocks/                         fixtures、handlers、scenarios、websocket
tests/                         integration、e2e、performance、visual
docs/                          product、architecture、domain、api、standards、adr
scripts/                       工程脚本预留
public/                        静态资源预留
.github/workflows/             基础 CI 检查
ref/                           原始输入文档，保持原样
```

目录中的 `.gitkeep` 仅保留未来模块的路径，不代表对应能力已实现。模块内部按实际需求逐步增加 `components / hooks / model / services / schemas / tests` 等目录。

## Demo 验收

- `/` 重定向到 `/zh-CN`；`/zh-CN/markets` 可直接访问。
- 展示 6 个固定模拟交易对；支持币名、代码、交易对搜索及空结果恢复。
- 选择币种、点击排行或“查看”能更新走势图；周期切换改变演示曲线。
- 走势图与市场概况均为固定演示数据，不代表当前市场，周期不是历史行情接口。
- 交易、资产、KYC、个人中心和登录入口可访问，明确展示占位状态。
- `/api/health` 返回服务状态；`/api/markets` 返回模拟行情。
- 不支持的语言返回 404；尚未实现多语言文案和切换。

详见 [架构设计](docs/architecture/foundation.md)、[技术决策](docs/adr/0001-modular-foundation.md)、[验证记录](docs/architecture/verification.md)。

## 当前边界

采用 Next.js + React + TypeScript Strict + Tailwind CSS + Lucide + TanStack Query。Query Provider 已接入，当前首屏通过 Server Component 读取确定性 Mock 仓储，不为固定数据重复发起浏览器请求。

本轮未接入真实账户、交易、资金、KYC、WebSocket、数据库和部署。Zustand、表单、Zod、decimal.js、Lightweight Charts、next-intl、MSW、shadcn/Radix 等在对应业务出现时再安装；本轮 SVG 折线图只是 Demo，不作为真实交易图表。Git Hooks 尚未配置；实际 Git 状态以本地检查为准。

根据第二步要求，`.ai/`、`specs/`、`evaluations/` 等目标目录已提前建立；Prompt Composer 已可离线使用；Workflow 已改为逐节点手动调用并保存产物；Context Resolver 和 Harness 仍在后续阶段实现。性能、视觉回归及 Mock WebSocket 目录只是预留，没有宣称完成后续阶段。

## AI Coding 工程目录（第二步）

[完整目录与验收设计](docs/architecture/ai-coding-structure.md) · [工程资产入口](.ai/README.md) · [知识导航](docs/README.md)

```text
.ai/         prompts/ context/ rules/ skills/ workflows/ harness/
specs/       templates/ schemas/ features/
evaluations/ datasets/ benchmarks/ runner/
artifacts/   本地研发制品（内容默认忽略）
metrics/     本地原始指标（内容默认忽略）
```

`ai-coding.yaml` 为项目画像草稿，`ai-coding.lock` 记录 Prompt 1.0.0 / pilot 与Spec / Workflow 的 pilot 状态和 Context / Harness 的 scaffold 状态；`AGENTS.md` 与 `CLAUDE.md` 提供 Agent 阅读入口。Prompt 模板通过本地 Composer 组装后交给 Agent；Context 索引仍供人工读取，不自动加载或执行。

运行 `pnpm check:ai` 检查结构；该命令也包含在 `pnpm check`，从而由既有 CI 调用。CI 尚未在远端运行；本地检查结果见目录设计文档。

## L1 Prompt Library（第三步）

[使用入口](.ai/prompts/README.md) · [场景选择](.ai/prompts/standard/use-cases.md) · [GitHub 实践调研](.ai/prompts/references/github-practices.md) · [验证记录](.ai/prompts/evaluation/verification.md)

```bash
pnpm prompt:list
pnpm prompt:compose --task .ai/prompts/examples/feature-development.json
pnpm prompt:check
pnpm test:prompts
```

当前包含 15 类模板和离线 Composer，不调用模型或执行生成任务。示例只是输入，不代表业务功能已完成；真实业务质量和效能仍待试点，完整 L1 企业成熟度尚未验收。

## 手动调用 AI Coding 节点（L3 / L4）

每次调用一个 Skill，保存产物和状态后停止，方便逐步观察。

```text
使用 requirement-analysis Skill：
我们希望在 sw-exchange 行情页增加自选功能……
```

回答澄清问题、查看 analysis.json 后，手动发送：

```text
使用 spec-design Skill，任务 FAV-001。
```

后续分别调用 technical-design → task-breakdown → git-prepare（可选）→ react-implementation → quality-verification → verification-review → git-delivery → release-management（需要合并发布时）→ delivery-feedback。名称未被客户端发现时显式引用 `.ai/skills/<名称>/SKILL.md`。不要再使用旧自动流程命令。

规格、设计、任务保存在 `specs/features/<ID>/`；状态、HANDOFF.md 和原始验证证据保存在 `artifacts/workflows/manual/<ID>/`。有未决问题也先保存草稿，不只回复聊天。

[节点及调用说明](.ai/workflows/README.md) · [产物/状态/恢复协议](.ai/workflows/manual-protocol.md) · [维护验证记录](.ai/workflows/manual-verification.md)

`pnpm workflow:check` 校验手动流程资产，`pnpm check` 保留既有质量检查。`pnpm test:workflows` / `pnpm test:workflows:advanced` 仅回归历史 Runner 库，不作为手动 Skill 行为评估。旧 flow/workflow/workflow:advanced 入口已停用；未自动提交、推送或部署。
