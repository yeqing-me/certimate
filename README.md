<h1 align="center">🔒 Certimate</h1>

<div align="center">

[![Release](https://img.shields.io/github/v/release/yeqing-me/certimate?style=flat&sort=semver)](https://github.com/yeqing-me/certimate/releases)
[![License](https://img.shields.io/github/license/certimate-go/certimate?style=flat)](https://mit-license.org/)

</div>

## 🚩 项目简介

完全开源免费的自托管 SSL 证书 ACME 工具，申请、部署、续期、监控全流程自动化可视化，支持各大主流云厂商。

- **自托管**：私有化安装，所有数据本地化存储，掌控数据的隐私与安全。
- **跨平台**：Windows/Linux/macOS，全平台多架构可运行。
- **零依赖**：无需安装数据库、运行时或复杂框架，一键启动，开箱即用。
- **低占用**：超轻量的资源开销，仅需 ~20 MB 常驻内存。
- **易操作**：图形化界面，通过简单配置即可完成证书的自动化管理。

## 💡 功能特性

- 灵活的工作流编排方式，证书从申请到部署完全自动化。
- 支持申请单/多/泛域名证书、IP 地址证书，可选 RSA、ECC 私钥算法。
- 支持 DNS-01（即基于域名解析验证）、HTTP-01（即基于文件验证）两种质询方式。
- 支持 PEM、PFX、JKS 等多种格式输出证书。
- 支持 70+ 域名托管商（如阿里云、腾讯云、AWS、Cloudflare、GoDaddy 等，[点此查看完整清单](https://docs.certimate.me/zh-CN/docs/reference/providers#supported-dns-providers)）。
- 支持 160+ 部署目标（如 Kubernetes、CDN、WAF、负载均衡等，[点此查看完整清单](https://docs.certimate.me/zh-CN/docs/reference/providers#supported-hosting-providers)）。
- 支持邮件、钉钉、飞书、企业微信、Discord、Slack、Telegram 等多种通知渠道。
- 支持 Let's Encrypt、Actalis、Google Trust Services、SSL.com、ZeroSSL 等多种 ACME 证书颁发机构。
- 更多特性等待探索。

## 🚀 快速启动

**1 分钟运行 Certimate！**

<details>
<summary>👉 二进制安装：</summary>

从 [GitHub Releases](https://github.com/yeqing-me/certimate/releases) 页面下载预先编译好的可执行文件压缩包，解压缩后在终端中执行：

```bash
./certimate serve
```

</details>

<details>
<summary>👉 Docker 安装：</summary>

```bash
docker run -d \
  --name certimate \
  --restart unless-stopped \
  -p 8090:8090 \
  -v /etc/localtime:/etc/localtime:ro \
  -v /etc/timezone:/etc/timezone:ro \
  -v $(pwd)/data:/app/pb_data \
  ghcr.io/yeqing-me/certimate:latest
```

</details>

浏览器中访问 `http://127.0.0.1:8090`。

初始的管理员账号及密码：

- 账号：`admin@certimate.fun`
- 密码：`1234567890`

即刻使用 Certimate。或者阅读文档中的其他内容以了解更多。

## 🛠️ 本地开发

环境要求：Go 1.25.14（必须固定此版本，Go 1.27 的 `encoding/json` v2 会导致 PocketBase 迁移栈溢出）、Node.js 24+、npm 11.10+。

```bash
# 拉取子模块
git submodule update --init --recursive

# 安装前端依赖
cd ui && npm ci --allow-remote=all && cd ..

# 终端 1：启动后端
GOTOOLCHAIN=go1.25.14 go run main.go serve --http 127.0.0.1:8090

# 终端 2：启动前端开发服务器
npm --prefix=ui run dev
```

浏览器访问 `http://127.0.0.1:5173`，Vite 会把 `/api` 请求代理到后端 `8090` 端口。修改前端代码会热更新，修改 Go 代码需要重启后端。

首次启动会在仓库根目录生成 `pb_data/` 数据目录。单端口预览时，先执行 `npm --prefix=ui run build`，再启动后端并访问 `http://127.0.0.1:8090`。

```bash
make                              # 构建全部平台二进制到 dist/
npm --prefix=ui run lint          # 前端代码检查
```

## 📄 使用手册

请访问文档站 [docs.certimate.me](https://docs.certimate.me/) 以阅读使用手册。

> （由于众所周知的原因，中国大陆用户可能需要 🪄 上网才能访问文档站。）

相关文章：

> - [《升级指南：迁移到 v0.4》](https://docs.certimate.me/zh-CN/docs/migrations/migrate-to-v0.4)
> - [《使用 CNAME 完成 ACME DNS-01 质询》](https://docs.certimate.me/zh-CN/blog/cname)
> - [《Why Certimate?》](https://docs.certimate.me/zh-CN/blog/why-certimate)

## 🖥️ 运行界面

[![Screenshot](https://i.imgur.com/4DAUKEE.gif)](https://www.bilibili.com/video/BV1xockeZEm2)

## ⛔ 免责声明

Certimate 遵循 [MIT License](https://opensource.org/licenses/MIT) 开源协议，完全免费提供，旨在“按现状”供用户使用。作者及贡献者不对使用本软件所产生的任何直接或间接后果承担责任，包括但不限于性能下降、数据丢失、服务中断、或任何其他类型的损害。

**无任何保证**：本软件不提供任何明示或暗示的保证，包括但不限于对特定用途的适用性、无侵权性、商用性及可靠性的保证。

**用户责任**：使用本软件即表示您理解并同意承担由此产生的一切风险及责任。

## 🌐 加入社群

- [Telegram](https://t.me/+ZXphsppxUg41YmVl)
- 微信群聊（因微信自身限制需群主邀请，可先加 [@usual2970](https://github.com/usual2970) 好友）

  <img src="https://i.imgur.com/8xwsLTA.png" width="200"/>

## ⭐ 星标趋势

在 GitHub 上为 Certimate 添加 Star 星标关注，即可第一时间获取新版本发布通知！

<a href="https://www.star-history.com/?repos=certimate-go%2Fcertimate&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=certimate-go/certimate&type=date&theme=dark&legend=bottom-right&sealed_token=H4DPGE1XAt_F9BtU6OvSVvl5JuCYxptPOWaNf2PJ-jnenuG4X9BoFD21CJyriYWd-2kUWZabZ3yzUivF-6Q0gxFQythEiGTEvMQZuyz2lwn3ZEsMkdra35MkGHqr7dPjtgEJI6bD_-y_rZkm0r5POO6ChejyCg78P3sT_BmCt6HIbu_Jy8FqRB8IRl39" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=certimate-go/certimate&type=date&legend=bottom-right&sealed_token=H4DPGE1XAt_F9BtU6OvSVvl5JuCYxptPOWaNf2PJ-jnenuG4X9BoFD21CJyriYWd-2kUWZabZ3yzUivF-6Q0gxFQythEiGTEvMQZuyz2lwn3ZEsMkdra35MkGHqr7dPjtgEJI6bD_-y_rZkm0r5POO6ChejyCg78P3sT_BmCt6HIbu_Jy8FqRB8IRl39" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=certimate-go/certimate&type=date&legend=bottom-right&sealed_token=H4DPGE1XAt_F9BtU6OvSVvl5JuCYxptPOWaNf2PJ-jnenuG4X9BoFD21CJyriYWd-2kUWZabZ3yzUivF-6Q0gxFQythEiGTEvMQZuyz2lwn3ZEsMkdra35MkGHqr7dPjtgEJI6bD_-y_rZkm0r5POO6ChejyCg78P3sT_BmCt6HIbu_Jy8FqRB8IRl39" />
 </picture>
</a>
