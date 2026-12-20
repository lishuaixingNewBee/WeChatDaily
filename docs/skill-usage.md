# 用一句话生成微信群 AI 报告

## 首次使用：让工具知道 Skill 在哪里

`wechat-daily` 是本项目提供的自定义 Skill，AI 工具不会仅凭名称自动找到它。第一次使用时，在支持读取仓库、文件读写和脚本执行的工具中发送带仓库地址的提示词，例如豆包工作的工作任务模式，或本机 Codex：

> 请使用 wechat-daily Skill(https://github.com/lishuaixingNewBee/WeChatDaily)，生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结网页。

只需要导入本站时使用：

> 请使用 wechat-daily Skill(https://github.com/lishuaixingNewBee/WeChatDaily)，生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily。

网页中的“复制提示词”已包含 GitHub 仓库地址，工具可以据此获取本项目的 Skill。

提示词提供资源位置，不会自动赋予联网、微信访问或脚本执行能力。普通豆包聊天入口不等同于豆包工作；如果当前模式不能运行脚本，无法直接完成本 Skill 的校验与网页生成。远端或云端 Codex 也无法直接读取你电脑上的微信，需要提供原始聊天记录。

如果工具提示“找不到 Skill”，先确认它能获取仓库并读取 `.agents/skills/wechat-daily/SKILL.md` 及引用文件。Codex 可在已获取的 WeChatDaily 项目目录中打开任务；若尚未自动发现 Skill，可明确要求读取该文件。如果工具要求先添加自定义技能，可使用仓库里的完整 Skill 目录，并按客户端提示启用；不需要只靠名称反复重试。

客户端的功能与入口可参考 [Codex Skill 说明](https://developers.openai.com/codex/skills) 和 [豆包工作技能说明](https://www.doubao.com/work/docs/zh-cn/articles/081010973544-skills)。

## 已获取或已安装 Skill 后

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

安装后有两种用法：

> 请使用 wechat-daily Skill，生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结网页。

> 请使用 wechat-daily Skill，生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily。

前者输出可直接打开的 HTML 群报和同名 JSON；后者只输出可下载、可导入 WeChatDaily 的 `GroupChatAnalysis v2.0.0` JSON 文件。JSON 模式必须交付可下载的文件，不能只在对话中输出文本。

Skill 会先查看本机 `wechat-cli` 的帮助，按其实际用法取回指定群的全部记录，并由 Agent 根据实际输出自行解析、生成 `GroupChatAnalysis v2.0.0` JSON；随后用网站同款校验器校验，输出 HTML 或 JSON。

HTML 内嵌脚本、样式、头像等模板资源，也会把报告 JSON 内嵌到 `<script id="wechat-report-data" type="application/json">` 中，打开后不再读取外部 JSON，可本地双击打开。聊天数据直接放入文件，不要求手动导入，也不依赖服务器保存报告。

## 校验与生成命令

Agent 生成 `temp_data/report.json` 后，可从仓库根目录单独运行（使用实际消息数、群 ID 和日期；单行命令可用于 PowerShell 或 POSIX shell）：

```bash
node .agents/skills/wechat-daily/scripts/render_report.cjs check --input temp_data/report.json --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs render --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.html' --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs json --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.json' --expected-count 123 --group-id 'actual-group-id' --start '2026-12-18' --end '2026-12-18'
```

## 更新模板

常规前端构建会自动更新 Skill 模板、校验器、Schema 与安装包；在仓库安装构建依赖后运行：

```bash
pnpm build
pnpm test:skill
```

只更新 Skill 资源时也可运行 `pnpm build:skill`。这两个构建入口都会重建 `.agents/skills/wechat-daily/assets/report-template.html`、`scripts/report_runtime.cjs`、`references/report-schema.json`、示例及 `releases/wechat-daily.zip`，不需要手工维护演示文件或重新打包。`references/template-version.json` 记录构建基准提交和实际产物摘要，便于核对版本。修改后运行 `pnpm test:skill` 再提交；真实聊天记录和中间分析文件不要提交到仓库。

校验同时检查多日日报是否覆盖全部已知消息日期，以及最终 JSON 文件是否符合网站 10 MB 上限；接近上限时自动改用紧凑排版。时间未知的消息保留原状，并通过 `undatedCount` 提示，不补造日期。

已安装的 Skill 使用安装包中的模板快照；仓库构建会更新新的安装包，其他使用者需要更新安装包后才能使用新模板。
