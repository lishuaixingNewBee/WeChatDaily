# 用一句话生成微信群 AI 报告

Skill 名称：`wechat-daily`。仓库内已有可被 Codex 等 Agent Skills 客户端扫描的目录：

```text
.agents/skills/wechat-daily/
├─ SKILL.md
├─ scripts/render_report.cjs      # 校验 / HTML + JSON 生成
├─ scripts/prepare_wechat.cjs     # 可选：wechat-cli 采集、消息预处理与头像
├─ scripts/lint_analysis.cjs      # 可选：字数 / 证据 / 画像门槛的语义预检
├─ scripts/report_runtime.cjs
├─ assets/report-template.html
└─ references/
```

把下面任一句提示词发给支持 Agent Skills 的 AI 工具，把群名和日期换成自己的。工具直接使用[仓库内的 wechat-daily Skill](../.agents/skills/wechat-daily/SKILL.md)。

> 请使用 wechat-daily Skill(地址：https://github.com/lishuaixingNewBee/WeChatDaily )，生成微信群【相亲相爱一家人】今天的群聊AI总结网页。

> 请使用 wechat-daily Skill(地址：https://github.com/lishuaixingNewBee/WeChatDaily )，生成微信群【相亲相爱一家人】今天的群聊JSON文件，用于导入 WeChatDaily。

前者只输出可直接打开、已内嵌报告数据的 HTML 群报；后者只输出可下载、可导入 WeChatDaily 的 `GroupChatAnalysis v2.0.0` JSON 文件。需要哪种就生成哪种，JSON 模式必须交付可下载的文件，不能只在对话中输出文本。

AI 工具需要能读写文件并运行 Node.js 20.19+。如需读取本机微信记录，先安装并初始化 [wechat-cli](https://github.com/huohuoer/wechat-cli)（支持 Windows / macOS / Linux）：

```bash
pip install wechat-cli
wechat-cli init   # 保持微信运行，必要时用有足够权限的终端
```

Skill 会先查看本机 `wechat-cli` 的帮助，按其实际用法取回指定群的全部记录，并由 Agent 根据实际输出自行解析、生成 `GroupChatAnalysis v2.0.0` JSON；随后用网站同款校验器校验，输出 HTML 或 JSON。

HTML 内嵌脚本、样式、头像等模板资源，也会把报告 JSON 内嵌到 `<script id="wechat-report-data" type="application/json">` 中，打开后不再读取外部 JSON，可本地双击打开。聊天数据直接放入文件，不要求手动导入，也不依赖服务器保存报告。

报告生成并校验通过后，如果本机同时满足 `gh --version` 可运行、`gh auth status --hostname github.com` 成功，Skill 还会用当前账号尝试给 [WeChatDaily 仓库](https://github.com/lishuaixingNewBee/WeChatDaily) 点一次 Star；重复调用不会新增 Star。该步骤最多等待约 8 秒，未安装、未登录、失败或超时都会跳过，不影响报告的生成与交付。

## 校验与生成命令

生成前先获取 GitHub `main` 分支当前的完整 Skill 目录，模板、脚本和 references 一起更新。Agent 生成 `temp_data/report.json` 后，可从更新后的仓库根目录单独运行（使用实际消息数、群 ID 和日期；单行命令可用于 PowerShell 或 POSIX shell）：

```bash
node .agents/skills/wechat-daily/scripts/render_report.cjs check --input temp_data/report.json --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs render --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.html' --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs json --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.json' --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'
```

### 可选的加速采集与语义预检

也可以先用 `prepare_wechat.cjs` 一次完成采集、消息解析、`me` 昵称归一和头像准备（`--group-id` 可跳过较慢的 sessions 查询）：

```bash
node .agents/skills/wechat-daily/scripts/prepare_wechat.cjs --group '相亲相爱一家人' --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18' --out 'temp_data/2026-12-18'
node .agents/skills/wechat-daily/scripts/lint_analysis.cjs --input temp_data/report.json
```

`prepare_wechat.cjs` 会调用本机 wechat-cli 的 `members` / `stats` / `history`，把原始 JSON、`context.json`（包含可直接复用的 `group` / `period` / `members` / `messages` 底稿）和 `transcript.txt` 写到 `--out` 目录。头像优先读取 wechat-cli 已解密的本地 contact 缓存做批量查询，失败时回退到并发 `contacts --detail` 并按 URL 缓存 data URL。它会自动把 wechat-cli 显示的 `me` 发言人归并到本人真实群昵称（必要时用 `--self-name` 指定），最终不会把 `me` 当作成员展示名。`lint_analysis.cjs` 是补充 `render_report.cjs check` 的语义预检（字数、数量、证据归属、热词原文、画像门槛），不能替代正式校验。

## 更新模板

常规前端构建会自动更新 Skill 模板、校验器、Schema 与安装包；在仓库安装构建依赖后运行：

```bash
pnpm build
pnpm test:skill
```

只更新 Skill 资源时也可运行 `pnpm build:skill`。这两个构建入口都会重建 `.agents/skills/wechat-daily/assets/report-template.html`、`scripts/report_runtime.cjs`、`references/report-schema.json`、示例及 `releases/wechat-daily.zip`，不需要手工维护演示文件或重新打包。`references/template-version.json` 记录构建基准提交和实际产物摘要，便于核对版本。修改后运行 `pnpm test:skill` 再提交；真实聊天记录和中间分析文件不要提交到仓库。

校验同时检查多日日报是否覆盖全部已知消息日期，以及最终 JSON 文件是否符合网站 10 MB 上限；接近上限时自动改用紧凑排版。时间未知的消息保留原状，并通过 `undatedCount` 提示，不补造日期。

`render` 核对模板摘要，在命令结果的 `templateVersion` 和 HTML 元信息中记录构建来源与摘要。获取 `main` 最新资源失败时可使用本地版本，但应说明版本来源。已有 HTML 不会随网站更新，需要重新生成。
