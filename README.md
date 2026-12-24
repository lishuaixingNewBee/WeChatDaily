# WeChatDaily · 李大本事群聊助手

把微信群聊记录生成一份可离线打开的 HTML 群报：看当天聊了什么、谁和谁互动最多，也能点进话题和成员画像查看原话。点雪人可打开年度总结，保存群友头像圣诞树或祝福弹幕图。

[在线体验](https://lishuaixingnewbee.github.io/WeChatDaily/dist/#/daily) · [下载 Skill](releases/wechat-daily.zip?raw=1) · [使用说明](docs/skill-usage.md)

## 生成自己的群报

在支持 Agent Skills 的 AI 工具中安装 `wechat-daily`，把下面的群名和日期换成自己的：

> 请用 wechat-daily 为微信群「相亲相爱一家人」生成今天的群聊报告，输出离线 HTML。

可通过已初始化的 `wechat-cli` 读取本机记录，也可直接提供聊天记录 JSON。默认输出一个 HTML 文件；如果已有 [示例格式](examples/相亲相爱一家人.json) 的群报 JSON，可直接导入网页版。

**在微信里打开附件：** 若看到「请用浏览器打开群报」，点右上角「···」选择浏览器；没有该选项时，先保存文件，再用支持本地 HTML 的浏览器打开。

![虚构示例群的报告总览](docs/screenshots/group-overview.gif)

[更多截图](docs/screenshots) · [示例头像来源](scripts/demo/familyAvatarCredits.json)

Skill 交付后，如果本机 GitHub CLI 已登录，会尝试给项目点 Star。

## 本地开发

使用 Node.js 20.19+（22.x 需 22.12+）和 pnpm：

```sh
pnpm install
pnpm dev
```

`pnpm build` 同时生成静态网站 `dist/` 和 Skill 安装包 `releases/wechat-daily.zip`；只更新 Skill 用 `pnpm build:skill`。部署网站时，将整个 `dist/` 目录发布到 HTTPS 静态服务器即可。
