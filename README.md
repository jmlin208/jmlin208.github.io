# Pocket

一个纯浏览器运行的小工具箱网站，所有处理都在本地完成。目前包含 JSON Formatter、Markdown Preview 和 QR Code Reader。

## 常用命令

```sh
pnpm dev         # 启动开发服务器
pnpm build       # 构建
pnpm test        # 运行测试
pnpm lint        # 代码检查
pnpm typecheck   # 类型检查
pnpm format      # 格式化代码
```

## 添加新工具

1. 在 `tools/` 下新建一个包，提供 `.`（导出 `meta` 和逻辑）和 `./view`（默认导出界面组件）两个入口。
2. 在 `apps/web/package.json` 的 `dependencies` 里加上这个包，然后运行 `pnpm install`。
3. 在 `apps/web/src/registry.ts` 里登记一行：展开它的 `meta`，再加 `View: lazy(() => import("<包名>/view"))`。

新工具包可以直接以 `tools/json` 为模板：复制它的 `package.json`（exports、peerDependencies、scripts）和 `tsconfig.json`。
