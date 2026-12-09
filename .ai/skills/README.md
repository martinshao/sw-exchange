# 项目 Skills

当前六个项目技能具备标准 SKILL.md 元信息，由根 AGENTS.md 路由和 Runner next packet 显式提供给当前 Agent；不依赖将文件自动安装到全局目录。

| 技能                 | 阶段                         |
| -------------------- | ---------------------------- |
| deliver-requirement  | 需求到分支交付的总入口       |
| requirement-analysis | 需求与现状分析               |
| spec-design          | 规格、技术方案和任务依赖     |
| react-implementation | React/Next.js 实现与验收追踪 |
| verification-review  | 基于真实证据的候选审核       |
| git-delivery         | Git 准备、提交与已授权推送   |

自然语言入口：在本项目会话输入“实现……，按完整流程交付到任务分支”；Agent 读取 deliver-requirement 后循环执行 Runner 阶段。若其他工具不支持 AGENTS.md，请显式让其读取此技能；并不保证所有 IDE 都自动发现 .ai/skills/。
