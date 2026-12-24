# 李大本事群聊助手bata

React 19 + TypeScript + Vite，使用 HashRouter，支持 Service Worker 离线缓存。无需后端，所有导入和统计均在浏览器完成。

在线体验：<https://lishuaixingnewbee.github.io/WeChatDaily/dist/#/daily>

## 一键接入

复制提示词到豆包、千问、WorkBuddy、CodeX 等工具，生成网页后直接打开即可：

```text
请使用 github.com/lishuaixingNewBee/WeChatDaily 对应skill，为微信群【相亲相爱一家人】生成今天的 AI 群聊总结网页。
```

## 界面预览

下面的动图和截图来自「相亲相爱一家人」示例群。打开在线体验即可试用；也可通过「使用引导」重新选择示例。

**群聊年度总结** · 网页首次进入先显示使用引导，关闭引导或完成导入后才弹出首页年度邀请；Skill 生成的独立报告直接显示年度邀请。点右下角的雪人，在串灯、暖窗和折纸屋顶之间翻开一部群聊漫画。第一格是群友头像圣诞树。在 FC 风格的「谁说的？」里翻卡揭晓发言人，再到「热闹有时」点选 24 栋按消息数长高的像素小楼，查看各时段的原话和话题。群友带着自己的原话或重复说过的短句从弹幕中经过，点爱心可以回应。圣诞彩灯下，全群头像先打散在画面里，再沿弧线聚拢成笑脸和「2027」；点「打散再拼」会换一组起点。片尾的祝福在放映画布内飘过，群友头像带着漫画对白框出场；我们写给全群的祝福用彩色旁白框呈现。两幕共用雪人、松枝与灯串布景。片尾是新年邮局：点邮筒从包含《山高路远》《最美的家人》原文的完整词库随机抽信，每轮不重复；长信按画幅翻页，祝福弹幕可暂停、读信或保存。可用角落的图片图标保存圣诞树和当时的祝福；右上角的「⋯」可以开启声音、暂停或找群友。所有装饰由代码绘制，离线 HTML 同样可用。

**群聊总览** · 查看群聊档案、消息量和活跃时段。档案旁的人物卡展示「本群装逼王」及原话依据；没有合适人选时，按发言数展示「本群话痨王」，同分并列。

![群聊总览动图：家族群档案、焦点人物与当日总结](docs/screenshots/group-overview.gif)

**这句话谁说的？** · 根据群聊原话猜发言人，选完可以揭晓答案。

![猜群友小游戏：从四位群友中选择这句原话的发言人](docs/screenshots/quote-quiz.webp)

**互动关系** · 看谁经常接谁的话，以及有哪些活跃的互动组合。

![互动关系页：群友关系图和互动组合排行](docs/screenshots/member-network.webp)

**AI 群报** · 从关键词和当天的总结进入话题，回查群友原话。

![AI 群报：关键词、今日总结和话题脉络](docs/screenshots/daily-report.webp)

**成员画像与小档案** · 在客观评价和毒舌评价之间切换，点「打开完整档案」查看该成员的发言、互动和原文依据。

![成员画像：同一排群友的点评、发言统计和档案入口](docs/screenshots/member-profiles.webp)

![群友小档案：范德彪的毒舌点评、原话和接话圈](docs/screenshots/member-dossier.webp)

**群英榜** · 从全榜概览查看各项排名，点击「完整榜单」进入单榜详情。

![群英榜：九类榜单的全榜概览](docs/screenshots/group-rankings.webp)

## 运行

需要 Node.js 20.19+ 或 22.12+。

```bash
pnpm install
pnpm dev
```

## 构建与部署

交付包包含已构建的 dist，可直接部署整个目录，无需先安装 Node.js 或重新构建。dist/相亲相爱一家人.json 是默认单日示例。以下命令仅用于修改源码后重新构建。

```bash
pnpm test:group
pnpm build
pnpm preview
```

将 dist 整个目录部署到任意 HTTPS 静态服务器；localhost 也可运行 Service Worker。构建使用相对资源路径，可放在站点子目录。开发模式不注册离线缓存，生产构建首次联网加载完成后，可离线打开已经缓存的网页。需要通过 HTTP(S) 打开，直接双击 index.html 不会启用 Service Worker。

本项目使用 GitHub Pages 发布，当前部署的是 main 分支里的 dist 目录，在线入口为 https://lishuaixingnewbee.github.io/WeChatDaily/dist/ 。修改源码后执行 pnpm build，提交并推送 main 分支即可更新线上页面。

## Agent Skill

仓库内置 `wechat-daily` Skill（`.agents/skills/wechat-daily/`）。在支持 Agent Skills 的 AI 工具里可以直接输入：

> 请使用 github.com/lishuaixingNewBee/WeChatDaily 对应skill，为微信群【相亲相爱一家人】生成今天的 AI 群聊总结网页。

也可以只生成可下载、可导入 WeChatDaily 的 JSON 文件：

> 请使用 github.com/lishuaixingNewBee/WeChatDaily 对应skill，为微信群【相亲相爱一家人】生成今天的群聊 JSON 文件，用于导入 WeChatDaily。

Skill 会通过 wechat-cli 读取本机聊天记录，按协议生成分析，并输出可离线打开的单文件 HTML 群报（内嵌 JSON）或可下载的 JSON。需要 Node.js 20.19+ 与已初始化的 wechat-cli，说明见 [docs/skill-usage.md](docs/skill-usage.md)。报告交付后，如果本机已安装并登录 GitHub CLI（github.com），还会尝试给 WeChatDaily 点一次 Star；失败或超时不影响报告。

## 地址与数据

- 页面地址：#/daily、#/report、#/members、#/rankings、#/statistics、#/network、#/settings。支持浏览器后退和前进。
- [完整演示 JSON：相亲相爱一家人](examples/相亲相爱一家人.json)。网页默认读取 dist 中的同名文件，开发时从 public 读取。
- 「相亲相爱一家人」是虚构家族群：“我”是李胖醒，其余 19 位家人借用《马大帅》的角色名。玉芬是妈妈，桂英是大姨，范德彪和马大帅是最常接话的两位长辈。亲属关系、群聊与点评均为虚构。2026-12-21 的示例保留全部 153 条消息（含 1 条群公告）；有足够本人原话的成员才展示客观和毒舌画像。群头像和“我”的头像沿用指定图片，其余 19 张为[注明出处的真人剧照](scripts/demo/familyAvatarCredits.json)。剧照权利归原权利人。
- 导入符合 GroupChatAnalysis v2.0.0 的 JSON。AI 提炼总结和画像，网页计算统计与九类榜单。多日通过“切换报告”选择某一天或全部日期。
- sessionStorage 只保存最近一次导入的完整 JSON 和所选日期，新导入会覆盖上一份。默认在刷新后恢复最新导入；主动切到内置示例后，刷新会读取当前版本的示例。同一份多日 JSON 可通过“切换报告”选择日期。未导入时默认显示「相亲相爱一家人」，预览示例不写入报告缓存。补充头像和修改的昵称也只保存在 sessionStorage；同一标签页刷新可恢复，关闭标签页后不再保留。皮肤选择单独使用 localStorage 持久保存。
- 本次打开期间导入的多份 JSON 保留在页面内存，可通过“切换报告”切换群聊和日期。查看之前的报告不会覆盖最新导入的缓存；刷新后仍可切回最近一次导入的文件。
- 为避免旧示例与历史缓存混入，本版不再读取旧版混合历史缓存，使用独立的单份报告会话缓存；旧版导入的文件需重新导入一次。

## 首次加载

HTML 内置柯基与进度动效，不依赖外部图片或样式。脚本下载前即显示启动画面；10 秒后提示网络较慢，30 秒或资源加载失败时提供重试。React 接管后继续显示 JSON 读取状态，读取失败或超时可重新加载。每次打开导入数据都默认回到提示词步骤，仅选择一个聊天日期。JSON 导入仍兼容多日，导入后通过“切换报告”选择日期。

## 离线缓存

public/sw.js 是模板，scripts/prepareStatic.cjs 在构建后填入资源列表和内容版本。只预缓存本地静态文件，不拦截第三方请求、不缓存模型接口及用户上传文件。用户报告由浏览器存储单独保存。新版本启用后清理旧静态缓存。

新版资源准备好后，页面右下角会提示“有新版本可用”，可选择“立即刷新”或“稍后”。查看导入报告时，点击刷新会先保存该报告与所选日期；查看内置示例时，只读取新版示例，不把旧头像写回报告缓存。已在旧版标签页里看到过时头像的，可从「使用引导」再点一次「预览示例效果」，不用清除导入记录。首次安装离线缓存不提示更新。页面打开时、重新回到页面或恢复联网时会检查更新，保持打开期间每五分钟检查一次。独立单文件 HTML 群报不使用 Service Worker。

## 修改示例

可在 scripts/demo/familyScenes.cjs 修改对话，在 familyMembers.cjs 修改成员和画像，头像在 src/assets/family。执行 pnpm demo:build 重新生成 examples 和 public 中的 JSON，再执行 pnpm build 同步静态页和 Skill 安装包。报告里的原文证据和成员画像使用同一协议校验。

## 目录

src/components/group：业务页面与导入流程；src/hooks：成员信息、Hash 导航与 Service Worker；src/lib/group：JSON 协议、日期切换、统计、提示词与浏览器缓存；public/sw.js：离线缓存模板。
