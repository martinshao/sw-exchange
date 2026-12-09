# 架构规则

沿用 docs/architecture/foundation.md：app 是薄路由，Feature 外部从 index.ts(x) 导入，Domain 是纯 TypeScript，Shared 不依赖业务。通过 pnpm check:architecture 实际检查已配置边界。

Server/Client 边界按实际交互需要确定；本地界面状态用 React，远端缓存沿用 TanStack Query。可派生状态不用 Effect 镜像；外部订阅与请求有适当清理。UI 变更覆盖可访问性、移动端以及 loading/empty/error 等相关状态。

当前系统为 Mock Demo；不要假定 KYC 表单、订单或真实服务已经存在。金融精度、权限与幂等规则必须来自明确规格，前端 loading 不能替代后端授权或幂等。
