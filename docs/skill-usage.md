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

安装后有两种用法：

> 请使用 wechat-daily Skill，生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结。

> 请使用 wechat-daily Skill，生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily。

前者输出可直接打开的 HTML 群报和同名 JSON；后者只输出可下载、可导入 WeChatDaily 的 `GroupChatAnalysis v2.0.0` JSON 文件。JSON 模式必须交付可下载的文件，不能只在对话中输出文本。

Skill 会先查看本机 `wechat-cli` 的帮助，按其实际用法取回指定群的全部记录，并由 Agent 根据实际输出自行解析、生成 `GroupChatAnalysis v2.0.0` JSON；随后用网站同款校验器校验，输出 HTML 或 JSON。

HTML 内嵌脚本、样式、头像等模板资源，也会把报告 JSON 内嵌到 `<script id="wechat-report-data" type="application/json">` 中，打开后不再读取外部 JSON，可本地双击打开。聊天数据直接放入文件，不要求手动导入，也不依赖服务器保存报告。

## 校验与生成命令

Agent 生成 `temp_data/report.json` 后，可单独运行：

```bash
node .agents/skills/wechat-daily/scripts/render_report.cjs check \
  --input temp_data/report.json --expected-count <消息数> \
  --group-id '<群ID>' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs render \
  --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.html' \
  --expected-count <消息数> --group-id '<群ID>' --start '2026-12-18' --end '2026-12-18'

node .agents/skills/wechat-daily/scripts/render_report.cjs json \
  --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.json' \
  --expected-count <消息数> --group-id '<群ID>' --start '2026-12-18' --end '2026-12-18'
```

## 更新模板

在仓库安装构建依赖后运行：

```bash
pnpm build:skill
pnpm test:skill
```

`build:skill` 会重建 `.agents/skills/wechat-daily/assets/report-template.html`、`scripts/report_runtime.cjs`、`references/report-schema.json` 和示例。修改网页协议或交互后应重新构建并测试，再重新生成 `releases/wechat-daily.zip`。真实聊天记录和中间分析文件不要提交到仓库。
