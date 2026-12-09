# Exchange Web · Claude 项目入口

先阅读 [AGENTS.md](AGENTS.md) 中的项目约定，再阅读 [README.md](README.md)。二者是共享事实来源，避免在这里复制业务规则。

本仓库采用 `src/app → features → domain / infrastructure / shared` 的单应用模块化结构。AI Coding 资产入口为 [.ai/README.md](.ai/README.md)；第十一节目录已建立，但 L1～L5 运行组件仍为 scaffold。

本文件供支持 `CLAUDE.md` 的 Agent 读取。`.ai/skills/`、索引和工作流文件不因存在而自动执行；须根据工具原生能力或实际适配器接入。不能把目录说明解释成执行授权。
