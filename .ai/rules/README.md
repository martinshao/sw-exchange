# 项目规则入口

当前手动节点协议见 `.ai/workflows/manual-protocol.md`。规则不代替工具权限和 CI 约束。

| 文件               | 作用                            | 当前使用方式                                        |
| ------------------ | ------------------------------- | --------------------------------------------------- |
| architecture.md    | 分层、公共出口、Mock 和领域边界 | Agent 阅读 + dependency-cruiser                     |
| spec-governance.md | 需求、规格、验收与变更追踪      | 各节点维护产物和输入摘要                            |
| delivery.md        | 质量、审核与已授权 Git 操作     | 手动 verify/review/deliver                          |
| policy.yaml        | 保护路径与必需检查清单          | quality-verification 读取，历史 Runner 仍用于库回归 |

普通业务节点不得自改规则、Skill、测试配置或 CI 换绿；本次工程资产维护由用户明确授权。手写状态/摘要不是身份认证、防篡改或不可绕过门禁。旧自动工作流和自动修复预算不再用于当前手动节点。
