> 历史记录：此文中的 Runner、自动推进和旧命令已停用。当前入口为 `.ai/workflows/README.md`，不要按本文启动流程。

# 最小 Workflow MVP 验证

2026-12-09。依据 ref/L4_Workflow-driven_Coding_工程化建设指南.html 的 Workflow as Code 思路，默认流程收敛为 plan → implement → verify，结束在 ready-to-commit。

YAML 的节点、依赖、指令文件和检查命令由 Runner 实际读取；当前 Agent 执行需求分析与编码，不伪装成另有模型服务。根 AGENTS.md 路由已经改为该最小流程；长流程保留但非默认。

## 验收

- 一份原始需求进入运行目录，节点输出可查看和恢复。
- 实际代码和测试匹配计划范围，生成准确文件清单。
- 真实检查失败不能标记可提交，修复后可再次验证。
- 验证后代码变化使结果失效；用户可暂停、查看或只做某个节点。
- 无 Git 也能完成，不自动提交、推送或部署。

## 实际结果

- `pnpm check`：通过，包括 ESLint、TypeScript、原有 3 个业务测试、14 个 Prompt 测试、架构检查、结构检查、YAML 定义检查及 6 个最小 Workflow 测试。
- `pnpm format:check`：通过。
- 隔离的 Exchange 工程实际试跑：需求为新增 `normalizeMarketSymbol` 纯函数，当前 Agent 完成 plan、两个代码/测试文件与三个验收用例，Runner 执行生产默认 YAML 中的 lint / types / tests / architecture / format，五项全部通过，结果为 `ready-to-commit`。
- 试跑代码只位于 `/private/tmp/exchange-mvp-pilot-xgiwbl_6/workspace`，没有把示例函数混入当前业务源码，也没有初始化或提交当前项目的 Git。
- 交付收据副本：`artifacts/workflows/mvp-delivery.json`；环境位置记录：`artifacts/workflows/mvp-acceptance.json`。均按已有规则忽略。

试跑工程复用已安装 node_modules，在隔离环境将 pnpm 依赖状态检查设为 warn 以避免自动重装；实际质量脚本没有跳过或替换。纯函数任务不涉及 UI，未执行 build/E2E；页面变更的 YAML 会额外要求这两项。

当前结果证明最小步骤和默认工程检查可以闭环，不等于所有未来需求都已验收，也不代表 CLI 本身具备模型编码能力。
