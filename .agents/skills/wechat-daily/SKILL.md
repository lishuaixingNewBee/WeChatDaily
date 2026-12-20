---
name: wechat-daily
description: 使用 Lee大本事群聊助手现成网页模板生成微信群 AI 总结和成员画像。用 wechat-cli 读取本机指定微信群某天（或日期区间）的全部聊天记录，完整分析并校验真实消息证据。支持两种输出：生成可直接打开的 HTML 群报，或只生成可导入 WeChatDaily 的群聊分析 JSON。适用于“请使用 wechat-daily 生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结”、“生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily”、微信群 AI 日报、多日群报及聊天记录分析。
license: MIT
---

# 微信群 AI 日报

用现成的 Lee大本事群聊助手模板，把微信群聊记录做成可直接打开的 HTML 群报。AI 负责语义分析，脚本负责取数、校验协议和装配模板。沿用模板全部页面与交互，不重新编写网页。

两种使用方式（按用户请求自动判断，前两步共用）：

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
- 模板、校验器、Schema 与分析要求来自同一源码版本，来源见 [source-and-license.md](references/source-and-license.md)。

## 1. 用 wechat-cli 获取完整聊天记录

微信数据在本机。先确认 `wechat-cli --version` 可运行；未安装或未初始化时，请用户完成安装和 `wechat-cli init`（Windows 可用 `pip install wechat-cli`；macOS 可用 pip 或 npm；详见 https://github.com/huohuoer/wechat-cli）。无法使用时，请用户上传原始聊天记录 JSON；不要编造记录，也不要用内置示例代替。

先运行 `wechat-cli --help` 和相关子命令的 `--help`，按当前安装版本的实际用法自行完成：找到目标群（同名群可能不止一个，必要时向用户确认群 ID）、获取群成员、获取指定日期（按北京时间）的全部消息。`sessions`、`contacts`、`members`、`history` 可作为入口，但命令参数、分页方式和输出字段以实际帮助和实际输出为准。

- 读取全部分页/全部记录；注意默认条数可能截断，核对总数，确认没有遗漏
- 把 wechat-cli 的原始输出保存到 `temp_data/`，由你完整阅读并根据实际输出解析发言人、时间、消息类型和回复关系
- 确认实际群 ID、日期和消息总数（包括系统消息）
- 无法确定的引用对象、同名成员等限制写进 `analysis.notes`，不要编造
- 超过 20000 条消息时，按更小日期区间拆分后分别生成，不能抽样或丢失

用户已直接上传聊天记录时，也按同样的分析流程处理。

## 2. 生成群聊分析 JSON

读取通过 wechat-cli 获取并保存的完整聊天记录，生成 `GroupChatAnalysis v2.0.0` JSON 并写入 `temp_data/report.json`。按照下面这套分析要求完成：

原始记录以 wechat-cli 的实际输出为准，字段名和层级可能不同，请自行识别发言人、昵称、时间、内容和引用关系；同名不要合并，缺少群、成员或消息 ID 时生成稳定且唯一的 ID。时间统一写成北京时间 YYYY-MM-DD HH:mm:ss，缺失填 null。完整保留所有消息（包括系统消息）；头像有真实 URL 或 data URL 就填，否则 null；未知群人数填 null。

消息类型按内容判断，不看原字段：
- text：普通文字；普通文字里带 Emoji 字符仍算 text。
- reply：明确引用或回复某条消息，text 填回复内容（没有文字时写 [引用回复] 或 [引用图片]）；能识别被回复成员就填 replyToMemberId，否则填 null。
- emoji：独立表情包或表情消息，不是文字里的 Emoji 字符。
- image / video：图片、视频消息。
- share：链接、小程序或分享卡片，text 保留分享标题或写 [分享]。
- location：位置消息。
- pat：拍一拍，memberId 填 null。
- system：系统提示、撤回、入群等系统消息，memberId 填 null。
- other：以上都不是时的兜底类型，如语音、文件、红包或转账，text 写 [语音] 等短占位。
每条消息只填一个 type；引用与媒体同现时优先 reply。图片、视频、表情、位置和拍一拍的 text 用短占位；不复制 XML、密钥或猜测内容。

需要分析（通常范围，可少写，不凑数）：
1. 群聊总结（summary）：headline 用 20 字内点出当天主线；overview 180 字内概括聊了什么、氛围和结论；mood 用几个词写氛围；keyTakeaways 写最值得记住的结论，通常 2—4 条。
2. 话题（topics）：按实际讨论整理，通常 3—6 个；每个写 20 字内标题、60 字内 summary、2—4 个 keywords 和参与成员。
3. 高光（moments）：提取金句、事件或明确决定，通常 2—5 条；kind 用 quote / event / decision，description 60 字内说明为什么值得记住。
4. 约定（tasks）：只提取明确约定，写清做什么、谁负责、是否确认；无负责人填 null，无约定用空数组。
5. 今日热词（hotWords）：从 text / reply 消息中选原文连续出现、有意义的短词，通常 5—10 个；不要改写或重复，evidenceIds 至少包含一条含该词的 text / reply 原文。
6. 成员画像（members[].profile）：基于每位群成员的聊天记录，参考 MBTI 思路，生成客观、毒舌两种风格的短标签与描述。至少 5 条文字发言或引用回复且证据充足才生成，status 设为 ready；不满足则 profile 为 null。
   - 客观版：label 为 MBTI 式短标签，如“氛围组组长”；description ≤120 字，先概括发言内容，再客观评价性格与沟通方式；traits 2—4 条；profile.evidenceIds、traits[].evidenceIds 仅引用本人消息；interests 填兴趣，communicationStyle 填表达习惯。
   - 毒舌版：
     roast.label 为对该成员的辛辣调侃称号，如“精致利己主义者”“又当又立”等，需简短、有梗、有攻击性。
     roast.description ≤80 字，必须依托本人原话，提炼其发言中暴露出的矛盾、双标、装腔、甩锅、反复横跳或行为模式，用犀利、讽刺、带攻击性的语言做一针见血的评价；要有明确落点，避免空泛阴阳怪气。
     roast.evidenceIds 仅可引用该成员本人消息。
     不捏造事实，不照搬客观版，不使用低级辱骂或无依据人身攻击。
   - communityView 仅存放其他成员明确给出的评价，无则 null；有内容时 communityEvidenceIds 非空，且只能引用其他成员消息。
   - members 包含全部发言人；profile.memberId 和成员 ID 一致；confidence 为 high / medium / low，代表判断置信度。

多日时：顶层分析整个区间；在 extensions.dailyReports 中为每个有消息的日期分别生成 date、summary、topics、moments、tasks、hotWords、memberProfiles，结构见样例。每份日报只分析当天消息，证据只引用当天的 messages.id；memberProfiles 只收录当天至少 5 条文字发言或引用回复、证据充足的成员，结构同 profile。messages 只在顶层完整保存一次。“当天/今日”在多日时按整个日期区间理解。

messages.id 必须真实有效；严格按样例字段层级填充真实数据，字段不增不减。固定值：schemaVersion="2.0.0"，timezone="Asia/Shanghai"，generatedAt 为带时区 ISO 时间；reportId 唯一；period.start/end 格式 YYYY-MM-DD；analysis.model 填实际模型；notes 写分析限制；messages.type 仅限指定值；tasks.status 只能是 proposed / confirmed；所有 ID 唯一。最终输出只包含完整 JSON，不要 markdown 或解释。

完整精简 JSON 样例见 [analysis-prompt-example.txt](references/analysis-prompt-example.txt) 和 [example-report.json](references/example-report.json)。样例只展示 text / reply / system，其他类型同结构；头像 A 是短占位，正式输出用真实 URL / data URL 或 null。统计、榜单、互动网络由网页程序计算，不要填写派生字段。最终 JSON 必须通过下一节与网页共用的校验器。

## 3. 校验与生成

先校验（把参数替换为实际确认的群 ID、消息数和日期）：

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
