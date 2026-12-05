# 依赖升级待办

## 暂缓的升级

- TypeScript：保持 `6.0.3`，暂不升级 `7.0.2`。`typescript-eslint@8.74.0` 的 peer 要求是 `>=4.8.4 <6.1.0`，升级到 TypeScript 7 会触发 `ERESOLVE`。
- ESLint / @eslint/js：保持 `9.39.5`，暂不升级 `10.x`。`eslint-plugin-import@2.32.0` 的 peer 仅支持 `^2` 到 `^9`，ESLint 10 无法安装。
- react-router：保持 `7.18.x`，暂不升级 `8.5.3`。`react-router-dom` 最新仍是 `7.18.7`，项目大量代码从 `react-router-dom` 导入；直接升级 `react-router` 8 会同时安装两套 Router，context 不共享，影响路由功能。需要先完成向 react-router 8 单一包的迁移。
- modernc.org/sqlite：固定 `v1.60.1`，同时固定 `modernc.org/libc v1.77.1`、`modernc.org/memory v1.12.1`。PocketBase v0.40.6 只接受这组测试过的版本；升级 sqlite 会在启动时打印版本 WARN，并可能产生运行时问题。

## 已知但未阻塞

- 前端 `npm run lint`：0 errors、461 warnings，因 `--max-warnings 0` 退出码为 1。主要规则为 `react-refresh/only-export-components` 340、`react-hooks/exhaustive-deps` 50、`@typescript-eslint/no-explicit-any` 41。均为既有代码质量警告，不影响 `npm run build`。
- `ui/prettier.config.mjs` 的 `endOfLine` 从 `crlf` 改为 `auto`，避免 Linux 工作区 LF/CRLF 混合导致全量格式错误。
