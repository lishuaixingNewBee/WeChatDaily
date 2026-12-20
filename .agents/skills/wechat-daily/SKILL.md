---
name: wechat-daily
description: 使用 Lee大本事群聊助手现成网页模板生成微信群 AI 总结和成员画像。用 wechat-cli 读取本机指定微信群某天（或日期区间）的全部聊天记录，完整分析并校验真实消息证据。支持两种输出：生成可直接打开的 HTML 群报，或只生成可导入 WeChatDaily 的群聊分析 JSON。适用于“请使用 wechat-daily 生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结”、“生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily”、微信群 AI 日报、多日群报及聊天记录分析。
license: MIT
---

# 微信群 AI 日报

用现成的 Lee大本事群聊助手模板，把微信群聊记录做成可直接打开的 HTML 群报。AI 负责语义分析，脚本负责取数、校验协议和装配模板。沿用模板全部页面与交互，不重新编写网页。

两种使用方式（按提示词自动判断，前两步共用）：

- **网页报告**（默认）：生成可直接打开的 HTML 群报和同名 JSON。
  > 请使用 wechat-daily Skill，生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结。
- **JSON 导入**：只生成符合协议、可导入 WeChatDaily 的 JSON，不生成 HTML。
  > 请使用 wechat-daily Skill，生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily。

用户明确提到 JSON / 导入 WeChatDaily 时走 JSON 模式；只提到 AI 总结、网页报告或群报时走网页报告模式。未说明时按网页报告模式处理。

## 输入与环境

- 从请求中读取微信群名、可选群 ID，以及日期。日期按北京时间（Asia/Shanghai）理解；单日时 start=end，多日时明确起止日期。只追问缺失且无法从上下文确认的信息。
- 需要能够读写文件并运行命令，Node.js 20.19 或以上。先运行 `node --version` 检查。缺少执行能力时说明无法生成文件，不要声称已经完成。
- 第一步需要本机可用的 wechat-cli，并已完成初始化。它只读取微信本地数据库，不发送或修改消息。Windows 可用 pip 安装：
  ```bash
  pip install wechat-cli
  wechat-cli init
  ```
  macOS 可用 `pip install wechat-cli` 或 `npm install -g @canghe_ai/wechat-cli`。`init` 通常需要足够权限，并保持微信处于运行状态。工具说明见 https://github.com/huohuoer/wechat-cli
- 以下命令中的相对路径均相对于本 Skill 根目录。中间文件和结果放在 `temp_data/` 或宿主临时目录，不要修改模板文件。
- 模板、校验器、Schema 与提示词来自同一源码版本，来源见 [source-and-license.md](references/source-and-license.md)。

## 1. 获取完整聊天记录

优先运行自带取数脚本（它调用 `wechat-cli contacts / members / history`）：

```bash
node scripts/fetch_wechat_cli.cjs fetch \
  --group '实际群名' --start '2026-12-18' --end '2026-12-18' \
  --output temp_data/wechat-source.json
```

脚本会输出 JSON 摘要（群 ID、群名、日期、messageCount、memberCount、warnings），并把规范化数据写入 `temp_data/wechat-source.json`：`group`、`period`、`members[]`、`messages[]`、`warnings[]`。先读摘要和 warnings，再完整阅读 source 中的每条消息。

- 出现多个同名群时，先向用户确认，再带上 `--group-id '<群 ID>'` 重新运行。
- 找不到群时核对群名；仍找不到就请用户确认，或运行 `wechat-cli sessions --format json` 查看。
- 无法安装、初始化或调用 wechat-cli 时，明确告诉用户：请上传微信群【实际群名】实际日期的原始聊天记录 JSON，然后用同样的分析流程处理。不要用《大明王朝1566》示例冒充真实群报，不要编造记录。
- 用户已经上传聊天记录时，直接读取附件并确认消息数组、群名、日期和成员信息；仅有分析摘要、缺页或区间外消息时说明缺口。
- `wechat-cli history` 的 `messages` 是格式化文本；取数脚本将其解析为 `memberId / time / type / text`。时间只有分钟精度（秒补 `00`），消息 id 按顺序生成。`warnings` 中会记录引用回复、同名成员、无法识别的发送者等限制，必须读并在分析中如实处理。
- source 的 `messages` 可能包含额外字段 `sender`（显示名）；最终协议的 evidence 只允许 `id / memberId / time / type / text / replyToMemberId`，不要照抄多余字段。
- 如果 messageCount 超过 20000 或输出提示消息过多，按更小日期区间拆分后分别生成，不能抽样或丢消息。

## 2. 完整分析：使用网页原有提示词

网页「导入群聊 → 复制提示词」使用的提示词由 `externalAIPrompt()` 生成；Skill 的 `report_runtime.cjs` 打包的是同一个函数。用实际群名和日期运行：

```bash
node scripts/render_report.cjs prompt \
  --group '实际群名' --start '2026-12-18' --end '2026-12-18' \
  --source file --output temp_data/analysis-prompt.txt
```

`temp_data/analysis-prompt.txt` 就是这段完整提示词（完整示例见 [analysis-prompt-example.txt](references/analysis-prompt-example.txt)）。**必须把提示词原文提供给模型并严格按它执行，不改写、不压缩成另一套规则；本文件其它说明不能替代提示词。**

把 `temp_data/analysis-prompt.txt` 和 `temp_data/wechat-source.json` 一起交给模型，按提示词输出完整的 `GroupChatAnalysis v2.0.0` JSON 并写入 `temp_data/report.json`。source 的 group / period / members / messages 和证据 ID 必须原样使用；`messages` 中的 `sender` 等额外字段不要带入最终 evidence。统计、榜单、互动网络由网页程序计算，不要填写派生字段。最终 JSON 必须通过下一节与网页共用的校验器。

## 3. 校验与生成

先校验（把参数替换为 source 摘要里的真实值）：

```bash
node scripts/render_report.cjs check \
  --input temp_data/report.json --expected-count <messageCount> \
  --group-id '<groupId>' --start '2026-12-18' --end '2026-12-18'
```

网页报告模式：通过后生成 HTML 和同名 JSON：

```bash
node scripts/render_report.cjs render \
  --input temp_data/report.json \
  --output 'temp_data/实际群名_2026-12-18.html' \
  --expected-count <messageCount> --group-id '<groupId>' \
  --start '2026-12-18' --end '2026-12-18'
```

脚本用 [report_runtime.cjs](scripts/report_runtime.cjs) 的共用校验器检查字段、ID、证据、画像、热词与日期，再把数据填入 [report-template.html](assets/report-template.html)。不需要安装 npm 依赖，不调用模型，不联网。

JSON 模式：通过 check 后只导出可导入 WeChatDaily 的 JSON：

```bash
node scripts/render_report.cjs json \
  --input temp_data/report.json \
  --output 'temp_data/实际群名_2026-12-18.json' \
  --expected-count <messageCount> --group-id '<groupId>' \
  --start '2026-12-18' --end '2026-12-18'
```

校验失败时阅读具体错误并回到原始记录修正；不能捏造消息、改动实际记录数或更换群 ID 规避校验。只有命令退出成功且文件存在时才能说已生成。网页报告模式交付 HTML 和同名 JSON；JSON 模式只交付 JSON（不要顺带生成 HTML）。

## 4. 交付

- 网页报告模式交付 HTML 作为主报告，同名 JSON 可再次导入网站；HTML 的样式、脚本、图片和数据全部内嵌，可本地双击打开，无需导入操作。
- JSON 模式只交付一个符合 GroupChatAnalysis v2.0.0 的群聊分析 JSON，可直接通过 WeChatDaily 的“导入数据 → 导入 JSON”查看。
- 简短说明群名、日期、实际消息数和重要限制（例如同名成员、引用不足、时间精度）。
- 默认不上传真实聊天数据。只有用户明确要求在线预览时，才使用宿主的分享能力。
- 尚未取得记录时只请求原始聊天记录 JSON；不要把工作流说明、示例页面或截图说成该群实际报告。
