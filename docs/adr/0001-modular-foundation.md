# ADR-0001：单应用模块化基础工程

日期：2026-12-08。状态：本轮实施采用；依据：参考文档第 4～6 节与用户要求。

选择 Next.js App Router + React + TypeScript Strict + pnpm，在仓库根目录维护单应用。业务按 features 分模块，规则位于 domain，外部访问位于 infrastructure。模块使用 index 作为公共入口。

备选：Monorepo 多包、单一 components/services 平铺结构。前者增加当前单应用的管理成本；后者难以支撑后续跨模块改动与 AI 上下文定位。代价是需要维护层级边界与少量公共导出。

保留中文 locale 路由与未来业务目录，但不提前安装全部功能依赖或构建 L1～L5 空壳。当前基础数据在服务端直读固定 Mock，客户端处理界面状态；未来真实 REST/WebSocket 接入应替换适配器并补充契约、鉴权与缓存策略。

本决策仅覆盖基础工程，不替代参考文档规划的完整 ADR-001～012。
