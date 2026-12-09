## Exchange Web 项目边界

阅读 AGENTS.md 和 docs/architecture/foundation.md。app 保持薄路由；Feature 外部通过 index.ts(x) 导入；Domain 不依赖 React、Next.js 或网络；Shared 不依赖具体业务。性能建议与公共模块边界冲突时保留边界，优化模块导出或提出有证据的决策。

当前是确定性 Mock Demo；trade、auth、assets、KYC 等存在占位，先核对实际实现，不能假定有认证表单、账户后端或撮合系统。禁止将示例行情写成实时市场事实。金融精度、舍入、订单状态和服务端幂等规则必须明确，前端 loading 或请求锁不能替代后端约束。仅处理当前明确授权的模拟业务任务。

基础检查命令见 package.json：pnpm lint、pnpm typecheck、pnpm test、pnpm check:architecture；完整基础检查 pnpm check。按改动补 pnpm build、pnpm test:e2e 和 UI 实际观察，环境阻止时保留失败证据，不把结构检查写成业务验收。
