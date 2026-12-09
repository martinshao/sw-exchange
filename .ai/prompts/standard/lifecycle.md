# 版本与反馈

当前库版本 1.0.0，所有场景处于 pilot：已经具备格式与组装验证，不代表真实任务效果已获人工验收。维护责任角色为项目维护者，具体人员待指定。

生命周期：draft → pilot → validated → deprecated。晋级 validated 需多个代表性真实任务的验收、失败/返工记录及维护者评审；组装测试不能替代这些证据。废弃资产保留替代模板和迁移说明。

当前 Composer 仅接受 pilot（当前发布契约）；引入其他状态、多个历史版本或回滚时同步扩展解析器、测试和登记格式，不能只修改 YAML。语义版本：输入/选择协议不兼容升 major，新增兼容场景升 minor，修正文案升 patch。元信息的版本在 registry 和 front matter 保持一致；库与模板版本分开管理，包依赖仍由 pnpm-lock.yaml 锁定。

变更流程：记录真实问题 → 修改模板/公共片段 → 更新版本、registry、CHANGELOG 与示例 → prompt:check + test:prompts + 适用项目检查 → 审核后使用。真实任务失败不应从评估样本中删除。

效能记录复制 evaluation/task-record.template.json 到 metrics/ 按任务填写。未知值保持 null；定义、实现、验证、审核、返工时间分别计量，重叠区间不重复累加。可比基准与 AI 总耗时口径一致；真实验收率、人工介入和成本未知时不填零，不从 Star 或模板数量推断收益。
