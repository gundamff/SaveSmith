# 远程清单（阶段一）

存档酱客户端启动后会静默拉取本目录的 `manifest.json`，用于：

- 提示是否有新版本（跳转到 GitHub Releases，**不**自动下载安装）
- 全局公告
- 分游戏兼容性 / 风险提醒

## 客户端读取地址

客户端会**并发**请求下列公开镜像，采用**第一个解析成功**的结果（不探测地区、不要求代理）：

```
https://raw.githubusercontent.com/gundamff/SaveSmith/main/docs/remote/manifest.json
https://gitee.com/gundamff/SaveSmith/raw/main/docs/remote/manifest.json
```

- 走静态 raw 文件，**不**调用 GitHub / Gitee REST API，也**不**内置任何 token。
- Gitee 仓库为公开镜像：https://gitee.com/gundamff/SaveSmith ；匿名 raw 即可。
- Gitee raw 不返回 `Access-Control-Allow-Origin`，网页 `fetch` 会被跨域拦截。桌面端因此通过 Rust 命令 `fetch_remote_manifest` 请求（`src-tauri/src/remote_manifest.rs`），只允许上面两个地址。改地址时要同时改 `src/host/remote/urls.ts` 和该 Rust 文件。
- 每个源超时约 15 秒；拉取在后台进行，不挡游戏库。全部失败 / 超时 / JSON 无效时**静默跳过**，离线改档与现在一致。

## 启动诊断日志（仅 debug）

排查「公告没显示」时，可打开 debug 诊断日志（**不会**写入 `%AppData%\SaveSmith\logs`）：

1. **打开方式（二选一）**
   - 开发：`npm run tauri dev`（debug 编译自动开启）
   - 发版/自编译 exe：先设环境变量 `SAVESMITH_DEBUG=1`（也接受 `true` / `yes` / `on`），再从**你想落日志的目录**启动 exe
2. **日志位置**：进程当前工作目录下的 `savesmith-debug-YYYYMMDD.log`（例如在 `D:\work\SaveSmith` 启动，文件就在该目录）
3. **关键行前缀**：`remote-manifest:`（拉取开始、每源成功/失败与耗时、竞速胜出源、是否写入前端状态、公告条数与是否已关闭、库页显示条件）

## 如何生效

1. 把本目录合并进 GitHub 默认分支 `main`，并保持 Gitee 镜像同步同一文件。
2. 合并后上述 URL 即可被已发布的客户端读到。
3. **不需要**开启 GitHub Pages，也**不需要**付费 CDN。
4. 以后改公告或兼容提醒：改 `manifest.json` 并推到 GitHub `main`，再同步到 Gitee；通常不必发新版 exe。
5. `latestVersion` 应写成当前（或即将）GitHub Releases 上的最新版本号；下载仍指向 Releases 页。

## 字段说明

见 `manifest.json`。`schema` 目前固定为 `1`。`level` 取值：`info` | `warn` | `danger`。
