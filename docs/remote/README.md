# 远程清单（阶段一）

存档酱客户端启动后会静默拉取本目录的 `manifest.json`，用于：

- 提示是否有新版本（跳转到 GitHub Releases，**不**自动下载安装）
- 全局公告
- 分游戏兼容性 / 风险提醒

## 客户端读取地址

```
https://raw.githubusercontent.com/gundamff/SaveSmith/main/docs/remote/manifest.json
```

- 走 `raw.githubusercontent.com` 静态文件，**不**调用 GitHub REST API。
- 超时约 15 秒（照顾国内访问 GitHub 偏慢；拉取在后台进行，不挡游戏库）；失败 / 超时 / JSON 无效时**静默跳过**，离线改档与现在一致。

## 如何生效

1. 把本目录合并进仓库默认分支 `main`（合并 PR 即可）。
2. 合并后上述 raw URL 即可被已发布的客户端读到。
3. **不需要**开启 GitHub Pages，也**不需要**付费 CDN。
4. 以后改公告或兼容提醒：只改 `manifest.json` 并推到 `main`；通常不必发新版 exe。
5. `latestVersion` 应写成当前（或即将）GitHub Releases 上的最新版本号；下载仍指向 Releases 页。

## 字段说明

见 `manifest.json`。`schema` 目前固定为 `1`。`level` 取值：`info` | `warn` | `danger`。
