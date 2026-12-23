# 用一句话生成微信群 AI 报告

Skill 名称：`wechat-daily`。仓库内已有可被 Codex 等 Agent Skills 客户端扫描的目录：

```text
.agents/skills/wechat-daily/
├─ SKILL.md
├─ scripts/render_report.cjs      # 校验 / HTML + JSON 生成
├─ scripts/report_runtime.cjs
├─ assets/report-template.html
└─ references/
```

也可以下载 `releases/wechat-daily.zip`，解压到用户技能目录使用。

在支持 Skill 的 AI 工具中安装并启用该目录，按当前客户端的 Skill 安装入口或用户技能目录配置。需要文件读写和 Node.js 20.19+ 执行能力，普通聊天模式未必支持运行脚本。

取数需要本机安装并初始化 [wechat-cli](https://github.com/huohuoer/wechat-cli)（支持 Windows / macOS / Linux）：

```bash
pip install wechat-cli
wechat-cli init   # 保持微信运行，必要时用有足够权限的终端
```

例如，针对已经提供的聊天记录，可以这样指定交付格式：

- “把【相亲相爱一家人】今天的聊天记录整理成群报。” → 只交付 `相亲相爱一家人群聊日报.html`，日期显示在报告中。
- “导出可导入 WeChatDaily 的 JSON。” → 只交付一份可下载的 `GroupChatAnalysis v2.0.0` JSON 文件。
- “网页和 JSON 都要。” → 交付 HTML 和同名 JSON 两份文件。

Skill 会先查看本机 `wechat-cli` 的帮助，按其实际用法取回指定群的全部记录，并由 Agent 根据实际输出自行解析、生成 `GroupChatAnalysis v2.0.0` JSON；随后用网站同款校验器校验，输出 HTML 或 JSON。

HTML 内嵌脚本、样式、头像等模板资源，也会把报告 JSON 内嵌到 `<script id="wechat-report-data" type="application/json">` 中，打开后不再读取外部 JSON，可本地双击打开。聊天数据直接放入文件，不要求手动导入，也不依赖服务器保存报告。

报告生成并校验通过后，如果本机同时满足 `gh --version` 可运行、`gh auth status --hostname github.com` 成功，Skill 还会用当前账号尝试给 [WeChatDaily 仓库](https://github.com/lishuaixingNewBee/WeChatDaily) 点一次 Star；重复调用不会新增 Star。该步骤最多等待约 8 秒，未安装、未登录、失败或超时都会跳过，不影响报告的生成与交付。

## 校验与生成命令

生成前先获取 GitHub `main` 分支当前的完整 Skill 目录，模板、脚本和 references 一起更新。Agent 生成 `temp_data/report.json` 后，可从更新后的仓库根目录单独运行（使用实际消息数、群 ID 和日期；单行命令可用于 PowerShell 或 POSIX shell）：

```bash
node .agents/skills/wechat-daily/scripts/render_report.cjs check --input temp_data/report.json --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs render --input temp_data/report.json --output 'temp_data/本次任务/相亲相爱一家人群聊日报.html' --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs json --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.json' --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'
```

`render` 会在临时目录同时写出同名 JSON，但网页已经内嵌这份数据；默认只将 HTML 发给用户。每次使用独立的临时输出目录，避免同一个群不同日期的群报重名。

## 更新模板

常规前端构建会自动更新 Skill 模板、校验器、Schema 与安装包；在仓库安装构建依赖后运行：

```bash
pnpm build
pnpm test:skill
```

只更新 Skill 资源时也可运行 `pnpm build:skill`。这两个构建入口都会重建 `.agents/skills/wechat-daily/assets/report-template.html`、`scripts/report_runtime.cjs`、`references/report-schema.json`、示例及 `releases/wechat-daily.zip`，不需要手工维护演示文件或重新打包。`references/template-version.json` 记录构建基准提交和实际产物摘要，便于核对版本。修改后运行 `pnpm test:skill` 再提交；真实聊天记录和中间分析文件不要提交到仓库。

校验同时检查多日日报是否覆盖全部已知消息日期，以及最终 JSON 文件是否符合网站 10 MB 上限；接近上限时自动改用紧凑排版。时间未知的消息保留原状，并通过 `undatedCount` 提示，不补造日期。

已安装的 Skill 包含模板快照，生成前应获取 GitHub `main` 最新资源。`render` 核对模板摘要，在命令结果的 `templateVersion` 和 HTML 元信息中记录构建来源与摘要，便于确认使用了哪一版。获取失败时可使用本地版本，但应说明版本来源。已有 HTML 不会随网站更新，需要重新生成。
