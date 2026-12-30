# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概况

Pocket 是一个纯浏览器运行的小工具箱站点，所有处理都在本地完成，没有服务端和登录，发布在 GitHub Pages（见"发布"一节）。turbo + pnpm workspace 的 monorepo，Vite + React 19 + React Router + Tailwind 4。

## 常用命令

```sh
pnpm dev            # 启动站点（apps/web）
pnpm build          # 只有 apps/web 真正构建，产出 dist/
pnpm test           # Vitest
pnpm lint           # oxlint
pnpm typecheck      # 各包 tsc --noEmit
pnpm format         # oxfmt 格式化
pnpm format:check   # 发布前 CI 会检查，改完自己先跑一下

# 只跑某个包
pnpm --filter @pocket/tool-json test

# 只跑单个测试
pnpm --filter @pocket/tool-json exec vitest run src/format.test.ts -t "keeps key order"
```

## 架构

```
apps/web          @pocket/web        站点外壳：header、路由、工具注册表
tools/<name>      @pocket/tool-<name> 一个工具一个包
packages/ui       @pocket/ui         外壳和工具共用的基础组件、欢迎页和文件拖放
packages/editor   @pocket/editor     工具共用的 CodeMirror 封装
packages/tsconfig @pocket/tsconfig   共享 TS 配置
```

**内部包不单独构建。** `ui`、`editor` 和工具包的 `exports` 直接指向 `src/*.ts(x)`，由 apps/web 的 Vite 统一编译，所以这些包没有 `build` 脚本。turbo 里的 `transit` 任务没有任何包实现它，它的作用是让 `test`、`typecheck` 在依赖包源码变化时失效缓存，不要删。

**工具包的两个入口**（参照 `tools/json`）：

- `.`：导出 `meta`（`id`、`name`、`description`、`width`）和纯逻辑。header 和首页会立刻加载它，所以这里不能引入 view 或任何重依赖。`width` 取 `auto` / `small` / `medium` / `full`：`auto` 跟随用户在 header 上选的宽度（默认 `medium`，存在 localStorage）；另外三档是工具写死的，会覆盖用户设置，此时 header 的宽度切换整组禁用。三档对应工具页 body 的最大宽度 768px / 1152px / 不限，首页和 404 不受影响。
- `./view`：默认导出 React 组件，进入该工具时才通过 `lazy()` 加载，保证各工具代码不进首屏。

`@pocket/ui` 的 `package.json` 标了 `sideEffects: false`。外壳也引用这个包，不标的话，只有工具用到的组件（欢迎页、拖放）会被一起打进首屏。

**注册表** `apps/web/src/registry.ts` 是唯一登记处：每个工具一行，展开 `meta` 再加 `View: lazy(() => import("<包名>/view"))`。路由是 `/tools/:toolId`，header 用 `meta` 显示工具名，`ToolPage` 只在 `Suspense` 里挂载 `View`，不显示说明。`description` 只用在首页卡片上。

添加新工具：复制 `tools/json` 的 `package.json`（exports、peerDependencies、scripts）和 `tsconfig.json` → 在 `apps/web/package.json` 的 `dependencies` 加上 `workspace:*` 并 `pnpm install` → 在注册表加一行。`registry.test.ts` 会检查 id 不重复。

**依赖版本**统一放在 `pnpm-workspace.yaml` 的 `catalog`，各包写 `"catalog:"`。React 在工具包、`ui` 和 `editor` 里是 peerDependency，Vite 配置了 `dedupe` 保证只有一份。

**Lint** 只有根目录一份 `.oxlintrc.json`，各包通过 `oxlint -c ../../.oxlintrc.json src` 引用。oxfmt 读的是 `.prettierignore`（不读 `.oxfmtignore`），`docs/` 不参与格式化。

**TS** 开了 `strict`、`noUncheckedIndexedAccess`、`verbatimModuleSyntax`：数组下标取值是 `T | undefined`，纯类型导入要写 `import type`。

## 发布

站点在 https://jmlin208.github.io/，仓库是 `jmlin208/jmlin208.github.io`。push 到 main 后由 `.github/workflows/deploy.yml` 依次跑 format:check、lint、typecheck、test，全部通过才构建并发布 `apps/web/dist`。

站点挂在域名根路径，所以 Vite 的 `base` 和路由的 `basename` 都是默认的 `/`。如果改挂到子路径（比如 `/pocket/`），这两处都要改。

GitHub Pages 没有 SPA 回退，直接打开 `/tools/json` 这类地址时返回的是 `404.html`。`vite.config.ts` 里的 `pagesFallback` 在构建后把 `index.html` 复制成 `404.html`，由应用自己的路由处理，不存在的地址显示应用的 NotFound 页。代价是直接打开工具页时 HTTP 状态码是 404，页面显示正常。

不要换成 HashRouter：Markdown 预览里的脚注是 `#` 开头的页内链接，HashRouter 下点它会改掉路由，工具被卸载，正在编辑的内容就丢了。

## 样式

- 全站的颜色、字体、投影变量都在 `apps/web/src/index.css`，通过 `@theme inline` 生成 `bg-paper`、`text-ink`、`text-accent`、`border-code-line`、`shadow-card` 这类语义类名。用这些语义类，不要用 Tailwind 自带的色板（`blue-600` 之类）。
- 工具包和 `ui` 包直接写 Tailwind 类名，不带自己的 CSS。能生效是因为 `index.css` 里有 `@source` 扫描 `packages/ui/src`、`packages/editor/src` 和 `tools/`；如果在别的目录新建包，要补一条 `@source`。
- 设计规范在 `docs/ui-scheme.md`（参照 zed.dev/docs）和 `docs/paper-background.md`，改界面前先看。要点：只有一个蓝色强调色（报错用红色）；标题用 `font-serif`，全站 400 字重；只用硬边投影，不用模糊投影；有圆角的地方只用 `rounded-squircle-xs`/`rounded-squircle-sm`（`index.css` 里的 `@utility`，Chrome 下是 macOS 式的 squircle，其他浏览器是普通圆角），不直接用 `rounded-xs`/`rounded-sm`；代码面板直角；间距只用 1、1.5、2、3、4、6、8 这几档（48px 的 12 只给 Markdown 两个面板之间用），不写任意值；过渡统一 100ms。深色模式的值文档里已备好，但当前未启用。
- 下拉、菜单、弹层列表这类竖排选项，指到哪一项用会滑动的高亮块表示，这是组件库的基础效果，不给每项写 `hover:bg-*`。自带高亮状态的组件（如 `Select`）用 `@pocket/ui` 的 `SlidingHighlight`，普通列表用 `useSlidingHighlight`。规则见 `docs/ui-scheme.md`"滑动高亮"一节。

## 共用编辑器

`packages/editor` 是 CodeMirror 的共用封装：可编辑的 `CodeInput`、只读的 `CodeView`、主题 `theme.ts`，以及两组基础扩展 `inputBase`、`readOnlyBase`（选区、查找、撤销、缩进、基础键位）。主题颜色引用 `index.css` 的 CSS 变量，配色表见 `docs/ui-scheme.md`"代码面板"一节。

各工具在自己的 `editor-setup.ts` 里加语言、行号、占位提示等扩展，并且**排在基础扩展前面**：键位优先级跟着扩展顺序走，gutter 的左右顺序也是。行号因此不进基础扩展。

CodeMirror 很重，只能从工具的 `./view` 一侧引用，不能进 `.` 入口。

## JSON 工具

`tools/json/src/format.ts` 先用 `JSON.parse` 校验，输出却是自己按原文重排缩进，不经过 `JSON.stringify`。这样大整数、`1.10` 这类数字写法、键顺序、重复键和转义都保持原样，测试覆盖了这些情况。不要改成 parse + stringify。

`JSON.parse` 失败后，`describe-error.ts` 用 jsonc-parser 找第一个错误，生成带行列号的英文报错；合法与否仍只看 `JSON.parse`。

输入和输出都用 `@pocket/editor`，JSON 专属的扩展（语言、折叠、括号补全）在 `editor-setup.ts`。

输入面板的 Repair 用 jsonrepair 在文本层修复（同样不经过 parse + stringify），修复结果必须能通过 `JSON.parse` 才写回输入框，写回算单独一步撤销。`repair.ts` 只从 `./view` 引用，不从 `.` 导出。

## Markdown 工具

两种模式：Split（左源码、右预览）和 Preview（只看预览）。切到 Preview 时源码面板只隐藏不卸载，这样源码和撤销记录都还在，不要改成条件渲染。

进入工具先显示欢迎页 `Welcome.tsx`（外观来自 `@pocket/ui` 的 `WelcomeScreen`）：New file 进 Split，选文件或拖入文件进 Preview。拖入的文件整篇替换源码，走 `CodeInput` 的外部写回，算一步撤销。切到 Split 时编辑器会拿到焦点，所以在 Preview 下替换后，切回来直接按 Cmd+Z 就能撤回。

拖放监听在 `packages/ui/src/use-file-drop.ts`，QR 工具也用它。它挂在 `window` 的捕获阶段，比 CodeMirror 和浏览器都先拿到事件。`drop` 里的 `preventDefault` 让浏览器不去打开文件，CodeMirror 也会跳过已经 `preventDefault` 的事件，不会把文件插到松手位置；`stopPropagation` 是第二道保险。所以不要把监听改成挂在元素上。

下面几处判断看着多余，都不要删：

- 页面里开始的拖动不算拖入文件，因为 Chrome 拖页面里的图片时 `types` 也带 `"Files"`。
- 取消拖动时浏览器不一定发 `dragleave`，下次拖进来也可能只发 `dragover`。所以 `dragover` 也会打开反馈；拖动结束后的第一次 `mousemove` 负责复位，连同页面内拖动的标记一起。

判断逻辑在 `createDropHandlers`，和 `window` 的接线分开，单测直接调它。

预览用 react-markdown 渲染成 React 元素，`Preview.tsx` 里给每种元素挂 Tailwind 类名，样式见 `docs/ui-scheme.md`"Markdown 正文"一节。内嵌 HTML 故意不渲染，所以不需要消毒库：`remarkRawHtml` 把成块的 HTML 改成代码块、去掉注释，行内的由 react-markdown 转成文字。要支持渲染的话得同时加 rehype-raw 和 rehype-sanitize。

代码块用 rehype-highlight 着色，配色写在 `Preview.tsx` 的 `codeColors`，类名必须写全，Tailwind 才扫得到。

预览面板左外侧的标题导航（一排小横线，展开后是标题列表）在 `OutlineRail.tsx`，测量标题和监听滚动在 `PreviewPanel.tsx`，位置换算是纯函数，在 `outline.ts`。样式见 `docs/ui-scheme.md`"标题导航"一节。下面几处不要改掉：

- 横线挂在 `Panel` 的 `aside` 里，在滚动容器外面，所以滚轮要转给预览。这里用原生监听：React 的 `onWheel` 拦不住默认行为，Mac 上整页会跟着回弹。
- 每个标题的 `target` 既是跳转位置，也用来判断读到哪一节。最后一屏的标题滚不到顶部，`target` 会按比例压进剩下的滚动范围，这样点哪个就亮到哪个。
- 源码变化和 `ResizeObserver` 都会触发重新测量。只改标题文字时尺寸可能不变，图片晚加载时源码没变，缺哪个都会漏。
- 列表收起时，焦点还在列表里才交给预览区。总是交过去的话，正在源码里打字的人按一下 Esc 就丢了光标。
- 鼠标停 100ms 才展开。横线在源码和预览之间，去掉的话鼠标每次路过都会闪一下。

remark 这套管线是递归的，嵌套极深的输入（比如一行几千个 `>`）会栈溢出。`PreviewBoundary` 接住渲染错误，只在预览区报错；没有它整页会白屏、源码丢失。

每次输入都会整篇重新解析。生产构建下 24KB 以内没有卡顿，约 160KB 时每次按键卡 0.2 秒左右，目前没有做防抖。

## QR 工具

从图片里识别二维码，一个码一张结果卡片。图片可以选文件、拖入或粘贴。读完只列出结果，故意不显示图片，样式见 `docs/ui-scheme.md`"QR 识别"一节。

解码库是 `qr`，只有 `tools/qr/src/decoder.ts` 和它的测试引用它，其余代码只用 `decodeQrCodes` 和那里导出的类型。以后换库（比如换成识别率更高的 zxing-wasm）只改这一个文件，所以不要在别处直接 import `qr`。`decoder.ts` 只从 `./view` 一侧引用，不从 `.` 导出。

封装层里有几处是在迁就这个库，不要删：

- `effort` 和 `timeLimit` 设成 `Infinity`。库的默认值是给摄像头逐帧扫描用的，只有 16ms 预算，用在静态图片上会漏认。
- 库不接受边长超过 4096 的图。超出的先按整数倍缩小再识别，返回的坐标换算回原图。
- 码的位置从 `pointsOnDetect` 回调拿，文字从返回值拿，两边对一遍。界面不画位置，但结果要靠它排成阅读顺序。

`image.ts` 用 `<img>` 加 canvas 取像素。画到 canvas 前先铺白底，否则透明 PNG 的透明处读出来是黑的。

`link.ts` 只把 `http(s)` 地址做成链接。二维码的内容不可信，其他协议（`javascript:`、`data:` 等）只当文字显示，不能进 `href`。整段内容就是一个链接时，卡片上单独显示域名，取的是 `URL.host`：不去掉 `www.`，国际化域名保持 punycode，不要为了好看去改，这一行是给人核对去向的。

粘贴有两条路。按粘贴键走 `paste` 事件，不需要授权；欢迎页的 Paste from clipboard 调 `navigator.clipboard.read()`，浏览器可能弹授权，被拒绝时提示用户改按粘贴键。
