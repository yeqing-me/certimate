## v1.0.1

- 新增登录通知：可在账号设置中启用，并从授权凭据的通知渠道中选择一个或多个；密码登录成功后发送通知。
- 新增 Bark 通知：支持填写服务器地址和设备 Key，可配置推送分组、自定义标题/内容、铃声、推送级别和推送加密，推送图标固定为 Certimate Logo。
- 合并上游 certimate-go/certimate v0.4.40-v0.4.42 更新：新增 Bitiful 部署和 AnyNS DNS-01 支持；支持 GoDaddy 个人访问令牌、CloudNS 子账号认证和 Bunny 按 DNS zone 限定的 API Key；SSH 部署和 HTTP-01 默认校验主机密钥；新证书默认使用 EC384。
- 保留本地较新依赖版本，补充上游新增依赖；版本号升级至 v1.0.1。

## v1.0.0

- 版本号切换为 v1.0.0，开始独立版本线，不再跟随上游版本。
- 发布仓库迁移至 https://github.com/yeqing-me/certimate。
- Docker 镜像迁移至 ghcr.io/yeqing-me/certimate。
- 移除 issue/PR 自动化与英文 README。
- 发布产物仅保留 Linux 和 Windows 的 amd64、arm64。
- 升级前后端依赖并修复安全漏洞；暂缓项记录在 `todo.md`。

A full changelog of past releases is available on [GitHub Releases](https://github.com/yeqing-me/certimate/releases) page.
