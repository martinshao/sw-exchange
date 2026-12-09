# 编码实现

按 plan 完成实际代码和必要测试，遵守现有分层边界。验收预期来自需求，不通过弱化测试换绿。修改只在 scope 内；不要改工作流和质量配置。随后审读自己的 Diff/文件并交付实现结果。

结果 JSON：summary、files（本次新增/修改/删除文件路径）、acceptanceEvidence（与 plan 验收数量一致的证据描述）。这些说明不是实际测试通过证明；后续 Runner 必须运行验证命令。无需自行 commit 或 push。
