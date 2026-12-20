# 用一句话生成微信群 AI 报告

Skill 名称：`wechat-daily`。从仓库的 `releases/wechat-daily.zip` 获取完整包，解压后使用包含 `SKILL.md` 的 `wechat-daily` 目录。

在支持 Skill 的 AI 工具中安装并启用该目录，按当前客户端的 Skill 安装入口或用户技能目录配置。需要文件读写和 Node.js 20.19+ 执行能力，普通聊天模式未必支持运行脚本。

安装后输入：

> 请使用 wechat-daily 帮我生成微信群【相亲相爱一家人】2026/12/18 的群聊AI总结。

Skill 会获取 wx-cli 的全部分页（微信访问能力须由当前环境提供），或在无法获取时请求原始聊天记录 JSON。完整分析后沿用网站协议校验，并生成可直接打开的 HTML 报告与可导入的 JSON。

HTML 内嵌脚本、样式、头像等模板资源，支持本地打开；聊天数据直接放入文件，不要求手动导入，也不依赖服务器保存报告。不要把模板当作模型重新设计网页的素材。

## 更新模板

先解压完整 Skill 包到选定目录，在仓库安装构建依赖后运行：

```bash
pnpm build:skill /绝对路径/wechat-daily
node tests/skillReport.test.cjs /绝对路径/wechat-daily
```

构建会同时更新模板、共用校验器、协议和示例，不修改 Skill 工作流与生成脚本。修改网页协议或交互后应重新构建并测试，再重新打包。

开发时可运行生成脚本的 `--help` 查看 prompt、check、render 命令。真实聊天记录和中间分析文件不要提交到仓库。
