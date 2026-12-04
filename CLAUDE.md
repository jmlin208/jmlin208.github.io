# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概况

Pocket 是一个纯浏览器运行的小工具箱站点，所有处理都在本地完成，没有服务端、登录、部署和 CI。turbo + pnpm workspace 的 monorepo，Vite + React 19 + React Router + Tailwind 4。

## 常用命令

```sh
pnpm dev            # 启动站点（apps/web）
pnpm build          # 只有 apps/web 真正构建，产出 dist/
pnpm test           # Vitest
pnpm lint           # oxlint
pnpm typecheck      # 各包 tsc --noEmit
pnpm format         # oxfmt 格式化
pnpm format:check   # 没有 CI，改完自己跑一下

# 只跑某个包
pnpm --filter @pocket/tool-json test

# 只跑单个测试
pnpm --filter @pocket/tool-json exec vitest run src/format.test.ts -t "keeps key order"
```

## 架构

```
apps/web          @pocket/web        站点外壳：header、路由、工具注册表
tools/<name>      @pocket/tool-<name> 一个工具一个包
packages/ui       @pocket/ui         外壳和工具共用的基础组件
packages/tsconfig @pocket/tsconfig   共享 TS 配置
```

**内部包不单独构建。** `ui` 和工具包的 `exports` 直接指向 `src/*.ts(x)`，由 apps/web 的 Vite 统一编译，所以这些包没有 `build` 脚本。turbo 里的 `transit` 任务没有任何包实现它，它的作用是让 `test`、`typecheck` 在依赖包源码变化时失效缓存，不要删。

**工具包的两个入口**（参照 `tools/json`）：

- `.`：导出 `meta`（`id`、`name`、`description`、`width`）和纯逻辑。header 和首页会立刻加载它，所以这里不能引入 view 或任何重依赖。`width` 取 `small` / `middle` / `full`，决定工具页 body 的最大宽度（768px / 1152px / 不限），首页和 404 不受影响。
- `./view`：默认导出 React 组件，进入该工具时才通过 `lazy()` 加载，保证各工具代码不进首屏。

**注册表** `apps/web/src/registry.ts` 是唯一登记处：每个工具一行，展开 `meta` 再加 `View: lazy(() => import("<包名>/view"))`。路由是 `/tools/:toolId`，header 用 `meta` 显示工具名，`ToolPage` 渲染说明，再在 `Suspense` 里挂载 `View`。工具的 view 只管说明下面的工作区。

添加新工具：复制 `tools/json` 的 `package.json`（exports、peerDependencies、scripts）和 `tsconfig.json` → 在 `apps/web/package.json` 的 `dependencies` 加上 `workspace:*` 并 `pnpm install` → 在注册表加一行。`registry.test.ts` 会检查 id 不重复。

**依赖版本**统一放在 `pnpm-workspace.yaml` 的 `catalog`，各包写 `"catalog:"`。React 在工具包和 `ui` 里是 peerDependency，Vite 配置了 `dedupe` 保证只有一份。

**Lint** 只有根目录一份 `.oxlintrc.json`，各包通过 `oxlint -c ../../.oxlintrc.json src` 引用。oxfmt 读的是 `.prettierignore`（不读 `.oxfmtignore`），`docs/` 不参与格式化。

**TS** 开了 `strict`、`noUncheckedIndexedAccess`、`verbatimModuleSyntax`：数组下标取值是 `T | undefined`，纯类型导入要写 `import type`。

## 样式

- 全站的颜色、字体、投影变量都在 `apps/web/src/index.css`，通过 `@theme inline` 生成 `bg-paper`、`text-ink`、`text-accent`、`border-code-line`、`shadow-card` 这类语义类名。用这些语义类，不要用 Tailwind 自带的色板（`blue-600` 之类）。
- 工具包和 `ui` 包直接写 Tailwind 类名，不带自己的 CSS。能生效是因为 `index.css` 里有 `@source` 扫描 `packages/ui/src` 和 `tools/`；如果在别的目录新建包，要补一条 `@source`。
- 设计规范在 `docs/ui-scheme.md`（参照 zed.dev/docs）和 `docs/paper-background.md`，改界面前先看。要点：只有一个蓝色强调色（报错用红色）；标题用 `font-serif`，全站 400 字重；只用硬边投影，不用模糊投影；圆角只用 `rounded-xs`/`rounded-sm`（代码面板直角）；间距只用 1、1.5、2、3、4、6、8 这几档，不写任意值；过渡统一 100ms。深色模式的值文档里已备好，但当前未启用。

## JSON 工具

`tools/json/src/format.ts` 先用 `JSON.parse` 校验，输出却是自己按原文重排缩进，不经过 `JSON.stringify`。这样大整数、`1.10` 这类数字写法、键顺序、重复键和转义都保持原样，测试覆盖了这些情况。不要改成 parse + stringify。

`JSON.parse` 失败后，`describe-error.ts` 用 jsonc-parser 找第一个错误，生成带行列号的英文报错；合法与否仍只看 `JSON.parse`。

输入和输出都用 CodeMirror：输入是可编辑的 `CodeInput.tsx`，输出是只读的 `CodeView.tsx`，两边的扩展配置都在 `editor-setup.ts`，主题在 `editor-theme.ts`。它们只能从 `./view` 引用，不能进 `.` 入口。主题颜色引用 `index.css` 的 CSS 变量，配色表见 `docs/ui-scheme.md`"代码面板"一节。

输入面板的 Repair 用 jsonrepair 在文本层修复（同样不经过 parse + stringify），修复结果必须能通过 `JSON.parse` 才写回输入框，写回算单独一步撤销。`repair.ts` 只从 `./view` 引用，不从 `.` 导出。
