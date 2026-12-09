# FND-001 · Exchange Web 基础工程与目录设计

日期：2026-12-08。实施：Codex；项目负责人：待指定。输入：`ref/Project_A_Exchange_Web_AI_Coding_工程化实践.html`，重点为第四～六节；本轮范围来自用户要求。文档修订：1。状态：实现完成，实际验证见 `verification.md`，用户验收待进行。

## 1. 建设背景与目标

以单应用交易所 Web 作为 AI Coding 工程化实践载体。本次将第六节目录设计落为可运行工程，而非实现完整交易所或全部路线图。

## 2. 核心工程问题

建立职责明确的代码位置、受检查的依赖方向、服务端可用的固定数据源，以及能复现的启动与检查命令。业务入口与未来能力目录要明确区分。

## 3. 实践依据

使用 App Router 薄路由、业务模块公共出口、纯领域逻辑、可替换基础设施适配器。采用锁文件、TypeScript strict、ESLint flat config 和独立构建检查。

参考官方安装文档：https://nextjs.org/docs/app/getting-started/installation

Tailwind 配置依据：https://tailwindcss.com/docs/installation/framework-guides/nextjs

## 4. 架构设计

```text
app 路由 → features/home → features/markets（公共 index）
                  ↓                 ↓
      infrastructure/api       domain/market
                  ↓                 ↓
           mocks/fixtures        shared 工具/UI
```

- `app` 负责布局、语言校验、路由和 HTTP 响应，不包含复杂业务规则。
- `features` 负责界面与交互；模块外必须通过 `index.ts(x)` 导入。Home 编排 Markets，禁止读取其内部路径。
- `domain` 保持纯 TypeScript，不依赖 React、Next.js、网络或 UI。
- `infrastructure` 封装数据访问，不依赖路由与业务 UI。当前仓储返回深拷贝，避免跨请求修改共享 Fixture。
- `shared` 不依赖具体业务、领域或基础设施。
- `.dependency-cruiser.cjs` 检查循环依赖、主要层级反向依赖和 Feature 公共入口；本轮不声称覆盖所有未来架构规则。
- RootLayout 是 Server Component；Providers、MarketDashboard 为 Client Components。首页服务器读取快照，再传入可序列化数据。
- 当前 locale 仅为 `zh-CN`，已创建真实动态路由，未知语言 404；完整国际化留待后续。

## 5. 技术决策

保留参考技术方向，按使用场景安装依赖。React 本地状态管理搜索、币种和周期；TanStack Query Provider 提前建立服务端状态接入位置，但不制造无意义请求。没有真实 API 契约前不创建伪通用 API Client。

UI 采用轻量行情工作台：背景 `#f6f8fa`、表面 `#ffffff`、正文 `#18232b`、辅助文本 `#697781`、上涨 `#087c62`、下跌 `#c44350`；系统中文字体及 tabular-nums 数据排版，优先保证离线启动。图表为中心，排行为辅，列表承载完整行情。未采用与工作台目标不匹配的营销型布局建议。移动端表格在自身容器滚动，页面不横向溢出。仅建立所需共享组件，不提前搭建完整 Design System。

## 6. 实施顺序

1. 建立根配置、文档对应目录和工具链。
2. 实现 Market 类型、搜索规则、固定 Fixture 与可替换仓储。
3. 接通 Server 页面、Client 行情交互、公共布局和业务占位入口。
4. 加入健康接口、单元/集成/E2E 检查、依赖边界和 CI。
5. 实际构建、浏览器运行、核对移动端与文档。

## 7. 代码与配置

入口：`src/app/[locale]/(public)/page.tsx`；Demo：`src/features/markets/components/market-dashboard.tsx`；Mock 适配器：`src/infrastructure/api/market-repository.ts`。运行时无需秘密配置或数据库迁移。

## 8. 产出

可运行单应用工程、公共壳层、6 币种 Demo、其他模块占位路由、基础静态与浏览器检查、README 和本架构记录。

## 9. 验收标准

| 编号   | 验收                                          |
| ------ | --------------------------------------------- |
| FND-01 | 第六节目录在仓库中可定位，既有 ref 不被覆盖   |
| FND-02 | 安装后 pnpm dev 启动并打开中文首页            |
| FND-03 | 搜索、空结果恢复、币种与周期切换可用          |
| FND-04 | 其他模块路由可访问且明确占位                  |
| FND-05 | health 和 markets 接口返回正确结构            |
| FND-06 | lint、typecheck、测试、架构检查、生产构建通过 |
| FND-07 | 桌面和移动布局可用，浏览器无未处理错误        |

## 10. 可复用资产与下一阶段

可复用的是 Next.js 配置、检查命令、依赖边界方法、Shell 和 Mock 仓储模式；行情结构与交易模块划分属于项目领域资产。下一阶段可以在此基础上补产品范围/ADR、Design System、API 契约、状态/实时通信和 M03 质量体系，随后实现 M04 存量业务；不把基础 Demo 计为完整 M04。
