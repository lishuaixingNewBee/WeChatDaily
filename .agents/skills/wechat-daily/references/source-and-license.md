# 模板来源

- 上游： https://github.com/lishuaixingNewBee/WeChatDaily
- 打包日期：2026-12-20。
- HTML 模板、JSON Schema、共用校验器与分析要求均来自同一项目源码。
- 模板通过仓库的 scripts/buildStandalone.mjs 构建；模板全部资源内嵌，报告数据在生成时填入。
- 取数依赖用户自行安装的 wechat-cli（未随包分发）。
- 更新模板时一并更新校验器、Schema 和样例，避免不同版本的协议混用。
- 上游授权见同目录的 upstream-license.txt；模板与校验器的第三方依赖许可证见 third-party-notices.txt。
