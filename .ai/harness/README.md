# L5 · Engineering Harness

当前仅完成目录与说明；以下能力均待 L5 实现。

| 子目录           | 职责                    |
| ---------------- | ----------------------- |
| `adapters/`      | Coding Agent 接入适配器 |
| `tools/`         | 工具注册和调用协议      |
| `policies/`      | 权限、预算与执行策略    |
| `sandbox/`       | 工作空间与运行隔离      |
| `execution/`     | 自主执行循环            |
| `verification/`  | 结果验证器              |
| `recovery/`      | 失败诊断、恢复与修复    |
| `observability/` | 轨迹、日志与可观测性    |

投入运行前需补齐协议、实现、测试和接入说明。目录与 YAML 文件本身不触发 Agent 行为。
