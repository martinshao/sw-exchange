# 场景目录与选择

风险由具体数据、业务影响、变更范围和可回滚性决定，不能仅按模板名称决定。以下 15 类与 registry.yaml 一一对应。

| 模板 ID                 | 场景                      | 默认 SOP   | 访问模式  | 必要场景输入                                           |
| ----------------------- | ------------------------- | ---------- | --------- | ------------------------------------------------------ |
| `feature-development`   | 业务功能开发              | standard   | write     | acceptance_criteria                                    |
| `component-development` | React 组件开发            | standard   | write     | component_contract, ui_states                          |
| `api-integration`       | API 与 Mock 集成          | standard   | write     | api_contract, failure_cases                            |
| `utility-function`      | 纯函数与领域规则          | quick      | write     | input_output_examples                                  |
| `bug-analysis`          | 缺陷定位分析              | diagnostic | read-only | reproduction_steps, expected_behavior, actual_behavior |
| `bug-fix`               | 最小缺陷修复              | diagnostic | write     | reproduction_steps, expected_behavior, actual_behavior |
| `unit-test`             | 单元测试补齐              | quick      | write     | behavior_cases                                         |
| `integration-test`      | 模块与接口集成测试        | standard   | write     | integration_boundary, behavior_cases                   |
| `edge-case-analysis`    | 边界与失败场景分析        | standard   | read-only | behavior_contract                                      |
| `code-review`           | 代码审核                  | standard   | read-only | review_target                                          |
| `security-review`       | 前端安全审核              | controlled | read-only | trust_boundaries                                       |
| `performance-review`    | React 与 Next.js 性能审核 | standard   | read-only | performance_symptom, measurement_plan                  |
| `behavior-preserving`   | 保持行为的重构            | standard   | write     | invariants, regression_checks                          |
| `code-explanation`      | 代码与调用链解释          | quick      | read-only | questions                                              |
| `api-documentation`     | 接口文档维护              | standard   | write     | api_surface, documentation_target                      |

新功能选择 feature-development；单组件选择 component-development；证据不足先 bug-analysis，有可信复现再 bug-fix。审核、解释和边界分析为只读，不生成写文件指令。变更身份、资金、交易权限等关键规则时以 high 风险重新评估，Composer 自动选 controlled。当前模拟业务不等于真实资金操作授权。
