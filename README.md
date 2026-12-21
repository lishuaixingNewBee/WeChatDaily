# 李大本事群聊助手bata

React 19 + TypeScript + Vite，使用 HashRouter，支持 Service Worker 离线缓存。无需后端，所有导入和统计均在浏览器完成。

在线体验：<https://lishuaixingnewbee.github.io/WeChatDaily/dist/#/daily>

## 一键接入

复制提示词到豆包、千问、WorkBuddy、CodeX 等工具，生成网页后直接打开即可：

```text
请使用 wechat-daily Skill(地址：https://github.com/lishuaixingNewBee/WeChatDaily )，生成微信群【相亲相爱一家人】2026/12/21 的群聊AI总结网页。
```

## 界面预览

**群聊总览**：今日总结、今日口头禅与群聊热度趋势。

![群聊总览](docs/screenshots/overview.webp)

**AI 群报**：今日关键词、三句话读懂今天与话题脉络。

![AI 群报](docs/screenshots/ai-report.webp)

**成员画像**：群友性格画像与原文依据。

![成员画像](docs/screenshots/member-profiles.webp)

**群英榜**：九类趣味排行榜。

![群英榜](docs/screenshots/rankings.webp)

默认使用简约风皮肤。右上角的调色板按钮可即时切换漫画风与简约风（毛玻璃）皮肤。选择保存在 localStorage，重新打开后仍可恢复；HTML 加载画面也使用选中的皮肤。

页面切换使用 Codex 标志旋转；图标来自 LobeHub（https://lobehub.com/icons/codex），作为界面装饰，不代表调用 Codex 服务。素材保存为本地 WebP，随 dist 一起部署。

客观与毒舌评价在屏幕中央播放约两秒的昼夜转场：旧表情沿弧线落下，新表情升起，背景从日光转为紫夜或反向变化。毒舌版使用更阴险的反派表情。页面与档案弹窗共用同一次动画，不拦截操作，连续切换会替换当前动画；系统开启减少动态效果时关闭动画。表情素材参考豆包 App 图标（https://apps.apple.com/cn/app/id6459478672），由 AI 制作成温和／腹黑两种表情，仅作为界面趣味插画。

## 运行

需要 Node.js 20.19+ 或 22.12+。

```bash
pnpm install
pnpm dev
```

## 构建与部署

交付包包含已构建的 dist，可直接部署整个目录，无需先安装 Node.js 或重新构建。dist/大明王朝1566.json 是默认单日示例。以下命令仅用于修改源码后重新构建。

```bash
pnpm test:group
pnpm build
pnpm preview
```

将 dist 整个目录部署到任意 HTTPS 静态服务器；localhost 也可运行 Service Worker。构建使用相对资源路径，可放在站点子目录。开发模式不注册离线缓存，生产构建首次联网加载完成后，可离线打开已经缓存的网页。需要通过 HTTP(S) 打开，直接双击 index.html 不会启用 Service Worker。

本项目使用 GitHub Pages 发布，当前部署的是 main 分支里的 dist 目录，在线入口为 https://lishuaixingnewbee.github.io/WeChatDaily/dist/ 。修改源码后执行 pnpm build，提交并推送 main 分支即可更新线上页面。

## Agent Skill

仓库内置 `wechat-daily` Skill（`.agents/skills/wechat-daily/`）。在支持 Agent Skills 的 AI 工具里可以直接输入：

> 请使用 wechat-daily Skill(地址：https://github.com/lishuaixingNewBee/WeChatDaily )，生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结网页。

也可以只生成可下载、可导入 WeChatDaily 的 JSON 文件：

> 请使用 wechat-daily Skill(地址：https://github.com/lishuaixingNewBee/WeChatDaily )，生成微信群【相亲相爱一家人】2026/12/18 的群聊JSON文件，用于导入 WeChatDaily。

Skill 会通过 wechat-cli 读取本机聊天记录，按协议生成分析，并输出可离线打开的单文件 HTML 群报（内嵌 JSON）或可下载的 JSON。需要 Node.js 20.19+ 与已初始化的 wechat-cli，说明见 [docs/skill-usage.md](docs/skill-usage.md)。报告交付后，如果本机已安装并登录 GitHub CLI（github.com），还会尝试给 WeChatDaily 点一次 Star；失败或超时不影响报告。

## 地址与数据

- 页面地址：#/daily、#/report、#/members、#/rankings、#/statistics、#/network、#/settings。支持浏览器后退和前进。
- 完整演示文件：examples/大明王朝1566.json；网页默认读取 dist/大明王朝1566.json，开发时读取 public 中的同名文件。
- 示例包含 15 位人物、2026-12-18 单日 117 条消息（含 1 条系统消息），以及客观/毒舌画像。人物、聊天和评价为原创虚构戏仿，非电视剧原台词、真实群聊或历史记录；头像为原创 WebP 插画。
- 导入符合 GroupChatAnalysis v2.0.0 的 JSON。AI 提炼总结和画像，网页计算统计与九类榜单。多日通过“切换报告”选择某一天或全部日期。
- sessionStorage 只保存最近一次导入的完整 JSON 和所选日期，新导入会覆盖上一份。刷新后恢复最新文件；同一份多日 JSON 可通过“切换报告”选择日期。未导入时只显示《大明王朝1566》，预览示例不写入报告缓存。补充头像和修改的昵称也只保存在 sessionStorage；同一标签页刷新可恢复，关闭标签页后不再保留。皮肤选择单独使用 localStorage 持久保存。
- 本次打开期间导入的多份 JSON 保留在页面内存，可通过“切换报告”切换群聊和日期。查看之前的报告不会覆盖最新导入的缓存；刷新后仅恢复最近一次导入的文件。
- 为避免旧示例与历史缓存混入，本版不再读取旧版混合历史缓存，使用独立的单份报告会话缓存；旧版导入的文件需重新导入一次。

## 首次加载

HTML 内置柯基与进度动效，不依赖外部图片或样式。脚本下载前即显示启动画面；10 秒后提示网络较慢，30 秒或资源加载失败时提供重试。React 接管后继续显示 JSON 读取状态，读取失败或超时可重新加载。每次打开导入数据都默认回到提示词步骤，仅选择一个聊天日期。JSON 导入仍兼容多日，导入后通过“切换报告”选择日期。

## 离线缓存

public/sw.js 是模板，scripts/prepareStatic.cjs 在构建后填入资源列表和内容版本。只预缓存本地静态文件，不拦截第三方请求、不缓存模型接口及用户上传文件。用户报告由浏览器存储单独保存。新版本启用后清理旧静态缓存。

新版资源准备好后，页面右下角会提示“有新版本可用”，可选择“立即刷新”或“稍后”。点击刷新会先保存当前报告与所选日期，再启用新版并重新加载；首次安装离线缓存不提示更新。页面打开时、重新回到页面或恢复联网时会检查更新，保持打开期间每五分钟检查一次。独立单文件 HTML 群报不使用 Service Worker。

## 修改示例

运行测试编译协议模块后，可修改 scripts/demo/mingCharacters.cjs 并执行 pnpm demo:build。头像在 src/assets/ming，生成结果会同步写入内置数据与 examples。所有证据 ID、成员 ID、日期与画像门槛都会经过同一协议校验。

## 目录

src/components/group：业务页面与导入流程；src/hooks：成员信息、Hash 导航与 Service Worker；src/lib/group：JSON 协议、日期切换、统计、提示词与浏览器缓存；public/sw.js：离线缓存模板。
