# WeChatDaily · 李大本事群聊助手

把微信群聊记录整理成可离线阅读的群报：看话题、查原话、了解群友互动。

[在线体验](https://lishuaixingnewbee.github.io/WeChatDaily/dist/#/daily) · [使用说明](docs/skill-usage.md)

## 一键接入

复制提示词到电脑版豆包、千问、[WorkBuddy](https://www.workbuddy.cn/share/asset?shareCode=AZ7dtbFHrMVnEpo65CDhiz&sig=XPbWU-bonkeBsssE)、CodeX 等工具，生成网页后直接打开即可：

```text
请使用 github.com/lishuaixingNewBee/WeChatDaily 对应skill，为微信群【相亲相爱一家人】生成今天的 AI 群聊总结网页。
```

## 界面预览

点雪人打开年度总结：群友头像拼成圣诞树和「2027」，圣诞树和祝福弹幕都能保存为图片。以下截图来自虚构群「相亲相爱一家人」。

![群聊总览动图：家族群档案、焦点人物与当日总结](docs/screenshots/group-overview.gif)

![猜群友小游戏：从四位群友中选择这句原话的发言人](docs/screenshots/quote-quiz.webp)

![互动关系页：群友关系图和互动组合排行](docs/screenshots/member-network.webp)

![AI 群报：关键词、今日总结和话题脉络](docs/screenshots/daily-report.webp)

![成员画像：同一排群友的点评、发言统计和档案入口](docs/screenshots/member-profiles.webp)

![群友小档案：范德彪的毒舌点评、原话和接话圈](docs/screenshots/member-dossier.webp)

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

在网页版地址中加上 `?source=report-id#/daily`，即可在输入查看验证码后加载 `https://gordanlee.cn/ai/WeChatDaily/report-id.json`。文件必须是符合群报协议的 JSON。文件不可用或校验失败时，页面会移除 `source` 并重新加载。若页面部署在其他域名，需要 JSON 文件所在服务器允许该来源的跨域请求。查看验证码仅控制网页界面的显示，静态 JSON 文件本身需另行配置访问权限才能保密。

## Agent Skill

默认生成单文件 HTML。需要导入网页版时，可以只要 JSON：

> 请使用 github.com/lishuaixingNewBee/WeChatDaily 对应skill，为微信群【相亲相爱一家人】生成今天的群聊 JSON 文件，用于导入 WeChatDaily。

Skill 会通过 wechat-cli 读取本机聊天记录，按协议生成分析，并输出可离线打开的单文件 HTML 群报（内嵌 JSON）或可下载的 JSON。需要 Node.js 20.19+ 与已初始化的 wechat-cli，说明见 [docs/skill-usage.md](docs/skill-usage.md)。报告交付后，如果本机已安装并登录 GitHub CLI（github.com），还会尝试给 WeChatDaily 点一次 Star；失败或超时不影响报告。

## 地址与数据

- 页面地址：#/daily、#/report、#/members、#/rankings、#/statistics、#/network、#/settings。支持浏览器后退和前进。
- [完整演示 JSON：相亲相爱一家人](examples/相亲相爱一家人.json)。网页默认读取 dist 中的同名文件，开发时从 public 读取。
- 「相亲相爱一家人」是虚构家族群：“我”是李胖醒，其余 19 位家人借用《马大帅》的角色名。玉芬是妈妈，桂英是大姨，范德彪和马大帅是最常接话的两位长辈。亲属关系、群聊与点评均为虚构。有足够本人原话的成员才展示客观和毒舌画像。群头像和“我”的头像沿用指定图片，其余 19 张为[注明出处的真人剧照](scripts/demo/familyAvatarCredits.json)。剧照权利归原权利人。
- 导入符合 GroupChatAnalysis v2.0.0 的 JSON。AI 提炼总结和画像，网页计算统计与九类榜单。多日通过“切换报告”选择某一天或全部日期。
- sessionStorage 只保存最近一次导入的完整 JSON 和所选日期，新导入会覆盖上一份。默认在刷新后恢复最新导入；主动切到内置示例后，刷新会读取当前版本的示例。同一份多日 JSON 可通过“切换报告”选择日期。未导入时默认显示「相亲相爱一家人」，预览示例不写入报告缓存。补充头像和修改的昵称也只保存在 sessionStorage；同一标签页刷新可恢复，关闭标签页后不再保留。皮肤选择单独使用 localStorage 持久保存。
- 本次打开期间导入的多份 JSON 保留在页面内存，可通过“切换报告”切换群聊和日期。查看之前的报告不会覆盖最新导入的缓存；刷新后仍可切回最近一次导入的文件。
- 为避免旧示例与历史缓存混入，本版不再读取旧版混合历史缓存，使用独立的单份报告会话缓存；旧版导入的文件需重新导入一次。

## 首次加载

用浏览器打开生成的 HTML 即可离线阅读。在微信附件里看到「请用浏览器打开群报」时，点右上角「···」选择浏览器；没有该选项就先保存文件。

网页版内置柯基与进度动效，不依赖外部图片或样式。脚本下载前即显示启动画面；10 秒后提示网络较慢，30 秒或资源加载失败时提供重试。React 接管后继续显示 JSON 读取状态，读取失败或超时可重新加载。每次打开导入数据都默认回到提示词步骤，仅选择一个聊天日期。JSON 导入仍兼容多日，导入后通过“切换报告”选择日期。

## 离线缓存

public/sw.js 是模板，scripts/prepareStatic.cjs 在构建后填入资源列表和内容版本。只预缓存本地静态文件，不拦截第三方请求、不缓存模型接口及用户上传文件。用户报告由浏览器存储单独保存。新版本启用后清理旧静态缓存。

新版资源准备好后，页面右下角会提示“有新版本可用”，可选择“立即刷新”或“稍后”。查看导入报告时，点击刷新会先保存该报告与所选日期；查看内置示例时，只读取新版示例，不把旧头像写回报告缓存。已在旧版标签页里看到过时头像的，可从「使用引导」再点一次「预览示例效果」，不用清除导入记录。首次安装离线缓存不提示更新。页面打开时、重新回到页面或恢复联网时会检查更新，保持打开期间每五分钟检查一次。独立单文件 HTML 群报不使用 Service Worker。

## 修改示例

可在 scripts/demo/familyScenes.cjs 修改对话，在 familyMembers.cjs 修改成员和画像，头像在 src/assets/family。执行 pnpm demo:build 重新生成 examples 和 public 中的 JSON，再执行 pnpm build 同步静态页和 Skill 安装包。报告里的原文证据和成员画像使用同一协议校验。

## 目录

src/components/group：业务页面与导入流程；src/hooks：成员信息、Hash 导航与 Service Worker；src/lib/group：JSON 协议、日期切换、统计、提示词与浏览器缓存；public/sw.js：离线缓存模板。
