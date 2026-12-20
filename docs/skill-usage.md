# 用一句话生成微信群 AI 报告

Skill 名称：`wechat-daily`。仓库内已有可被 Codex 等 Agent Skills 客户端扫描的目录：

```text
.agents/skills/wechat-daily/
├─ SKILL.md
├─ scripts/fetch_wechat_cli.cjs   # 调用 wechat-cli 取数并规范化
├─ scripts/render_report.cjs      # 提示词 / 校验 / HTML+JSON 生成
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

前者输出可直接打开的 HTML 群报和同名 JSON；后者只输出可导入 WeChatDaily 的 `GroupChatAnalysis v2.0.0` JSON。

Skill 会通过 `wechat-cli` 的 `contacts / members / history` 获取指定群聊在指定日期的完整记录（或无法取数时请求上传聊天记录 JSON），完整分析后沿用网站协议校验，并生成可直接打开的 HTML 报告与可导入的 JSON。取数脚本会保留 wechat-cli 的警告（例如同名成员、引用回复无法确定等）。

HTML 内嵌脚本、样式、头像等模板资源，支持本地打开；聊天数据直接放入文件，不要求手动导入，也不依赖服务器保存报告。不要把模板当作模型重新设计网页的素材。

## 手工试用脚本

```bash
node .agents/skills/wechat-daily/scripts/fetch_wechat_cli.cjs fetch \
  --group '相亲相爱一家人' --start '2026-12-18' --end '2026-12-18' \
  --output temp_data/wechat-source.json

node .agents/skills/wechat-daily/scripts/render_report.cjs prompt \
  --group '相亲相爱一家人' --start '2026-12-18' --end '2026-12-18' \
  --source file --output temp_data/analysis-prompt.txt

# 模型按提示词生成 temp_data/report.json 后
node .agents/skills/wechat-daily/scripts/render_report.cjs render \
  --input temp_data/report.json --output 'temp_data/相亲相爱一家人_2026-12-18.html' \
  --expected-count <消息数> --group-id '<群ID>' --start '2026-12-18' --end '2026-12-18'
```

## 更新模板

在仓库安装构建依赖后运行：

```bash
pnpm build:skill
pnpm test:skill
```

`build:skill` 会重建 `.agents/skills/wechat-daily/assets/report-template.html`、`scripts/report_runtime.cjs`、`references/report-schema.json` 和示例，不修改 Skill 工作流与取数脚本。修改网页协议或交互后应重新构建并测试，再重新生成 `releases/wechat-daily.zip`。真实聊天记录和中间分析文件不要提交到仓库。
