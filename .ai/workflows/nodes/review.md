# review 阶段

读取冻结规格、实施追踪、当前 Git Diff 与 verify 真实日志。切换到审查视角，按验收核对，不以先前实现结论作证据；检查边界、资源清理、权限、回归和复杂度。填写 review.json，绑定 packet 给出的候选摘要/specDigest；问题分 severity 和 resolved。未解决的 blocker/high 不得通过。记录审核者为当前 Agent，不冒充独立人员。发现需修复的问题用 repair 返回实现，然后重新 verify/review。
