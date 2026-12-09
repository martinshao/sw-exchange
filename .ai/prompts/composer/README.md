# Prompt Composer

Node.js ESM + yaml 2.x，本地离线组装，无模型调用、子进程调用、业务代码写入或自动工具执行。

```bash
pnpm prompt:list
pnpm prompt:check
pnpm test:prompts
pnpm prompt:compose --task .ai/prompts/examples/feature-development.json
pnpm prompt:compose --task .ai/prompts/examples/component-development.json --output artifacts/prompts/component.md
```

输入路径相对仓库根目录，支持 JSON/YAML；从其他 cwd 直接调用 cli.mjs 时也以仓库为基准。生成内容默认输出 stdout。写文件时只接受 artifacts/prompts/ 下 .md，拒绝已有文件及被符号链接重定向的父目录；不会覆盖源码。失败退出码 1，成功 0。

组合顺序：任务元信息与访问/SOP → 三份公共片段 → 场景七要素和专属指导。registry 是选择与参数契约；front matter 作为资产元信息进行一致性检查。缺少关键字段、未知模板/字段、无效风险/模式、缺失输入文件会报错；动态输入仅替换一次，不执行命令或递归解释模板。

related_files 只检查文件可读且位于仓库内，不内嵌源文件；scope 可包含未来路径，当前只做路径合法性校验。实际工作内容、语义与权限由工程师及使用工具控制，不能把此校验当成沙箱或防注入保证。
