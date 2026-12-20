# 模板来源

- 上游： https://github.com/lishuaixingNewBee/WeChatDaily
- 构建基准提交和产物摘要见同目录的 template-version.json。
- HTML 模板、JSON Schema、共用校验器与分析要求均来自同一项目源码。
- 模板通过仓库的 scripts/buildStandalone.mjs 构建；模板全部资源内嵌，报告数据在生成时填入。
- 取数依赖用户自行安装的 wechat-cli（未随包分发）。
- pnpm build 或 pnpm build:skill 会同时更新模板、校验器、Schema、样例及安装包，避免不同版本的协议混用。
- 上游授权见同目录的 upstream-license.txt；模板与校验器的第三方依赖许可证见 third-party-notices.txt。
