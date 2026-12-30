# UI 规范

日期：2026-11-27
状态：已确认

## 目的

照 [zed.dev/docs](https://zed.dev/docs/) 的风格，给 Pocket 定一套界面规范：颜色、字体、字号、间距、圆角、投影，以及外壳和 JSON 工具用到的组件。

底色、噪点和 `--paper`、`--ink`、`--ink-title`、`--line` 四个变量见 [纸质背景设计](paper-background.md)，这里不重复。

每个数值都标了来源：**Zed** 表示取自它的样式表，**推导** 表示 Zed docs 里没有对应的东西，是照它的风格补出来的。

## 风格要点

从 Zed docs 提炼出来、本规范始终遵守的几条：

1. **只有一个强调色**。蓝色既用于标题，也用于链接、选中项、焦点。除了报错用的红色，不再加别的彩色。
2. **层级靠字体和颜色区分，不靠粗细**。标题用衬线体，全站文字都是 400 字重。
3. **线条带一点蓝，半透明**，不用纯灰。
4. **只用硬边投影**。代码面板右下有 4px 偏移的实色投影；按钮和按键底部有 1–2px 内阴影，像实体按键。不用模糊投影。
5. **圆角很小**。控件 4px，面板直角。支持的浏览器里所有圆角都换成 macOS 那种连续曲率圆角（squircle），半径翻倍，视觉上和原来差不多大，只是转角更顺。

## 考虑过的做法

**字体**

| 做法 | 结果 |
| --- | --- |
| 照搬 Zed 的三套字体（正文 iA Writer Quattro、标题 IBM Plex Serif、代码 Lilex） | 最像，但要多加载约 280KB |
| 只保留正文和标题字体，代码用系统等宽 | 约 80KB |
| 全部用系统字体（选定） | 不加载任何字体 |

选定全部用系统字体。代价是正文没有了 Quattro 那种接近等宽的打字机感，这是和 Zed 观感差别最大的地方；标题的衬线和整套配色都保留下来了。

**变量怎么组织**

| 做法 | 结果 |
| --- | --- |
| 只用语义变量，沿用背景文档的命名（选定） | 变量少，和已定的部分一致；以后要第二个强调色时得再补一组 |
| 两层：先定色阶，语义变量再引用色阶 | 调色更系统，但现在只有一个强调色，色阶大多用不上 |
| 直接用 Zed 的变量名 | 最快，但名字是按文档站起的（目录、搜索结果、下载按钮），和背景文档的命名冲突 |

间距、圆角、字号直接用 Tailwind 自带的刻度，本规范只规定用哪几档，不另外定义变量。

## 字体

| 用途 | 字体栈 | macOS 上实际显示 | 来源 |
| --- | --- | --- | --- |
| 正文、界面 | Tailwind 默认 `font-sans`（`ui-sans-serif, system-ui, …`） | SF Pro | 推导 |
| 标题 | `Charter, "Bitstream Charter", Georgia, Cambria, "Times New Roman", serif` | Charter | 推导 |
| 代码 | Tailwind 默认 `font-mono`（`ui-monospace, SFMono-Regular, Menlo, …`） | SF Mono | Zed 的回退字体栈就是这一串 |

- 标题字体以 IBM Plex Serif（从 Google Fonts 加载，仅用于比较）为参照，在 Chrome 里比过 Georgia、Charter、Iowan Old Style、Palatino。Charter 的笔画粗细和对比度最接近；Georgia 偏粗、对比更强。
- 不用 New York：Chrome 不开放这个系统字体，`ui-serif` 在 Chrome 里也不生效，只有 Safari 能用。放进字体栈会让同一台 Mac 在两个浏览器里显示不同的字体。
- Linux 上通常有 Bitstream Charter；Windows 上没有 Charter，会回退到 Georgia。
- 全站只用 400 字重。表格表头之类真要强调时再用 700。

## 字号与行高

| 用途 | Tailwind | 实际 | 颜色 | 来源 |
| --- | --- | --- | --- | --- |
| 页面标题 | `font-serif text-3xl` | 30px / 36px | `--ink-title` | Zed 是 34px，取最接近的档位，给编辑区多留点高度 |
| 小标题（工具页需要分节时） | `font-serif text-2xl` | 24px / 32px | `--ink-strong` | Zed |
| 说明文字 | `text-base leading-relaxed` | 16px / 26px | `--ink` | Zed |
| header 面包屑 | `font-serif text-xl` | 20px / 28px | `--ink-strong`（品牌名）、`--ink`（工具名） | 推导 |
| 界面文字：按钮、输入框、面板标签 | `text-sm` | 14px / 20px | 按组件 | Zed |
| 代码面板 | `font-mono text-sm leading-relaxed` | 14px / 22.75px | `--code-ink` | 推导：Zed 代码块行高偏紧，JSON 要多看几行，放宽一点 |
| 快捷键提示 | `font-mono text-xs` | 12px | `--ink-strong` | Zed |

## 颜色

背景文档已有的四个变量不再列出。浅色值是本轮要用的；深色值和背景文档一样，先写好备用，本轮不启用。

**文字**

| 变量 | 用途 | 浅色 | 深色（备用） | 来源 |
| --- | --- | --- | --- | --- |
| `--ink-strong` | 小标题、header 品牌名、面板标签 | `hsl(0 0% 0%)` | `hsl(220 13% 95%)` | Zed；深色 Zed 用纯白，降到 95% |
| `--ink-muted` | 占位符、图标、次要说明 | `hsl(220 9% 43%)` | `hsl(220 10% 52%)` | 推导，见下 |
| `--code-ink` | 代码文字 | `hsl(220 13% 10%)` | `hsl(220 13% 95%)` | Zed |

Zed 的次要色是中性灰 `#747474`，在纸色上对比度只有 4.3:1，不到 4.5。这里换成同色相的冷灰，对比度 5.0:1，也和 `--ink` 更协调。

**强调色**

| 变量 | 用途 | 浅色 | 深色（备用） | 来源 |
| --- | --- | --- | --- | --- |
| `--accent` | 链接、折叠占位文字、悬停文字、输入框焦点边框 | `hsl(220 92% 42%)` | `hsl(220 93% 75%)` | Zed |
| `--accent-soft` | 折叠占位和选区底色、行内代码底色 | `hsl(220 93% 42% / 0.1)` | `hsl(220 93% 42% / 0.25)` | Zed |
| `--accent-soft-hover` | 图标按钮悬停底色 | `hsl(220 93% 42% / 0.15)` | `hsl(220 93% 42% / 0.4)` | Zed |
| `--link-underline` | 链接下划线 | `hsl(220 93% 42% / 0.2)` | `hsl(220 92% 80% / 0.4)` | Zed |
| `--link-underline-hover` | 链接悬停时的下划线 | `hsl(220 93% 42% / 0.5)` | `hsl(220 92% 80% / 0.8)` | Zed |
| `--focus-ring` | 键盘焦点环 | `hsl(220 92% 42% / 0.5)` | `hsl(220 93% 75% / 0.5)` | 浅色取 Zed；深色推导 |

浅色下 `--accent` 和 `--ink-title` 的值相同，但用途不同，分开保留。

**线**

| 变量 | 用途 | 浅色 | 深色（备用） | 来源 |
| --- | --- | --- | --- | --- |
| `--line-soft` | 小标题下划线 | `hsl(220 13% 90%)` | `hsl(220 13% 15%)` | Zed |
| `--line-strong` | 控件边框悬停 | `hsl(220 13% 70%)` | `hsl(220 13% 40%)` | Zed |
| `--line-field` | 输入框边框 | `hsl(220 50% 45% / 0.2)` | `hsl(220 90% 80% / 0.1)` | Zed 搜索框 |
| `--divider` | header 和主区域之间的分隔线 | `hsl(220 50% 45% / 0.1)` | `hsl(220 13% 12%)` | Zed |

背景文档里 `--line` 写的是"边框、分隔线"。Zed 的区域分隔其实用的是更淡的蓝色半透明线，所以这里把区域分隔交给 `--divider`，`--line` 只用于控件边框（次按钮）。

**面**

| 变量 | 用途 | 浅色 | 深色（备用） | 来源 |
| --- | --- | --- | --- | --- |
| `--surface` | 输入框、代码面板底色 | `hsl(0 0% 100%)` | `hsl(220 13% 5%)` | Zed |
| `--paper-deep` | 次按钮底色 | `hsl(50 25% 92%)` | `hsl(220 13% 8%)` | Zed 页面操作按钮 |
| `--paper-hover` | 次按钮、分组标题悬停 | `hsl(50 25% 88%)` | `hsl(220 13% 11%)` | Zed |

**代码面板**

| 变量 | 用途 | 浅色 | 深色（备用） | 来源 |
| --- | --- | --- | --- | --- |
| `--code-line` | 边框 | `hsl(220 93% 42% / 0.3)` | `hsl(220 93% 70% / 0.3)` | Zed |
| `--code-shadow` | 右下硬投影 | `hsl(220 93% 42% / 0.07)` | `hsl(220 93% 70% / 0.1)` | Zed |

**主按钮**（取自 Zed 的 Download 按钮：浅蓝底、深蓝字，不是实心蓝）

| 变量 | 用途 | 浅色 | 深色（备用） |
| --- | --- | --- | --- |
| `--primary` | 底色 | `hsl(220 60% 95%)` | `hsl(220 90% 30% / 0.5)` |
| `--primary-hover` | 悬停底色 | `hsl(220 60% 93%)` | `hsl(220 90% 50% / 0.4)` |
| `--primary-ink` | 文字 | `hsl(220 60% 30%)` | `hsl(220 90% 95%)` |
| `--primary-line` | 边框 | `hsl(220 60% 40% / 0.2)` | `hsl(220 90% 80% / 0.2)` |
| `--primary-line-hover` | 悬停边框 | `hsl(220 60% 50% / 0.2)` | `hsl(220 90% 80% / 0.4)` |
| `--primary-shadow` | 底部内阴影 | `hsl(220 40% 60% / 0.1)` | `hsl(220 50% 60% / 0.15)` |

**快捷键**（取自 Zed 的 kbd）

| 变量 | 用途 | 浅色 | 深色（备用） |
| --- | --- | --- | --- |
| `--key` | 底色 | `hsl(0 0% 94%)` | `hsl(220 20% 10%)` |
| `--key-line` | 边框 | `hsl(0 0% 80%)` | `hsl(220 13% 20%)` |
| `--key-shadow` | 底部内阴影 | `hsl(0 0% 90%)` | `hsl(220 13% 20%)` |

**报错**（Zed docs 只有一个报错提示的边框色，其余照它的警告框推导：浅色边、极淡的底、深色字）

| 变量 | 用途 | 浅色 | 深色（备用） | 来源 |
| --- | --- | --- | --- | --- |
| `--danger` | 报错文字 | `hsl(0 72% 40%)` | `hsl(0 90% 80%)` | 推导 |
| `--danger-soft` | 报错时的投影 | `hsl(0 90% 50% / 0.06)` | `hsl(0 90% 60% / 0.1)` | 推导 |
| `--danger-line` | 报错边框 | `hsl(0 90% 50% / 0.3)` | `hsl(0 90% 80% / 0.3)` | Zed |

**首页工具卡片**（取自 Zed 页面底部的翻页按钮）

| 变量 | 用途 | 浅色 | 深色（备用） |
| --- | --- | --- | --- |
| `--card` | 底色 | `hsl(220 60% 98% / 0.4)` | `hsl(220 90% 95% / 0.01)` |
| `--card-hover` | 悬停底色 | `hsl(220 60% 93% / 0.5)` | `hsl(220 90% 50% / 0.05)` |
| `--card-line` | 边框 | `hsl(220 60% 40% / 0.15)` | `hsl(220 90% 90% / 0.05)` |
| `--card-line-hover` | 悬停边框 | `hsl(220 60% 50% / 0.2)` | `hsl(220 90% 80% / 0.2)` |

**表格**（Markdown 预览里的表格；浅色取自 Zed，深色是推导的）

| 变量 | 用途 | 浅色 | 深色（备用） |
| --- | --- | --- | --- |
| `--table-head` | 表头底色 | `hsl(220 50% 90% / 0.4)` | `hsl(220 50% 50% / 0.15)` |
| `--table-line` | 边框 | `hsl(220 93% 42% / 0.15)` | `hsl(220 93% 70% / 0.15)` |
| `--table-stripe` | 隔行底色 | `hsl(220 10% 90% / 0.4)` | `hsl(220 10% 50% / 0.1)` |

**对比度**（浅色，按 WCAG 公式计算，不含噪点层）

| 组合 | 对比度 |
| --- | --- |
| `--ink` / 纸色 | 7.2 |
| `--ink-muted` / 纸色 | 5.0 |
| `--accent` / 纸色 | 6.8 |
| `--accent` / `--accent-soft` 底（折叠占位） | 5.6 |
| `--primary-ink` / `--primary` | 9.1 |
| `--danger` / `--surface` | 7.0 |

全部高于 4.5。

## 间距与尺寸

只用下面这几档，不写任意值。唯一的例外是行内代码，它的尺寸要跟随周围字号，用 em。

| Tailwind | 像素 | 用在 |
| --- | --- | --- |
| `1` | 4px | 分组标题左右内边距、快捷键左右内边距 |
| `1.5` | 6px | 按钮里图标和文字的间距 |
| `2` | 8px | 控件左右内边距、面板标签和面板之间、header 上下内边距、面包屑分隔符两侧 |
| `3` | 12px | 代码面板内边距 |
| `4` | 16px | 标题和说明之间 |
| `6` | 24px | 两个面板之间 |
| `8` | 32px | 主区域内边距、header 左右内边距、首页标题和卡片之间（Zed 正文区就是 32px） |
| `12` | 48px | Markdown 的源码和预览之间，中间挂标题导航 |

| 尺寸 | 值 | 来源 |
| --- | --- | --- |
| header 高 | 约 44px（`py-2` 加 `text-xl` 行高） | 推导 |
| 按钮、输入框高 | 28px（`h-7`） | Zed |
| 图标按钮 | 28×28（`size-7`） | Zed |
| 图标 | 16px（`size-4`） | 推导 |
| 说明文字最大宽度 | 672px（`max-w-2xl`） | Zed 正文宽 690px，取最接近的档位 |
| 面板左外侧的窄栏（`w-aside`） | 最宽 48px；页边距不够时跟着收窄，最窄 32px | 推导 |
| 工具页宽度 `small` | 768px（`max-w-3xl`） | 推导 |
| 工具页宽度 `medium` | 1152px（`max-w-6xl`） | 推导 |
| 工具页宽度 `full` | 不限 | 推导 |
| 工具页宽度 `auto` | 跟随用户在 header 上选的档位，默认 `medium` | 推导 |

## 圆角

| 类名 | 值 | 用在 | 来源 |
| --- | --- | --- | --- |
| `rounded-none` | 0 | 代码面板、QR 结果卡片、欢迎页外框、Markdown 代码块和表格 | Zed |
| `rounded-squircle-xs` | 2px；支持 `corner-shape` 时 4px squircle | 分组标题、行内代码、下拉选项和高亮块、编辑器折叠占位 | Zed 分组标题 2px、行内代码 3px，统一成 2px |
| `rounded-squircle-sm` | 4px；支持 `corner-shape` 时 8px squircle | 按钮、切换按钮组、下拉的触发按钮和弹层、输入框（含编辑器查找栏）、快捷键、欢迎页操作项、首页卡片 | Zed |

不用更大的圆角，也不再直接用 Tailwind 的 `rounded-xs`/`rounded-sm`。两个 `rounded-squircle-*` 是 `index.css` 里的 `@utility`，半径来自 `--squircle-xs`、`--squircle-sm` 两个变量（CodeMirror 主题写在 JS 里，直接引用变量，再加 `cornerShape: "squircle"`）。`corner-shape: squircle` 目前只有 Chromium 支持，其他浏览器是普通圆角。同样半径下 squircle 显得更方，半径翻倍后削掉的角和原来的圆角相当，所以两边视觉分量一致。

## 投影

| 名称 | 值 | 用在 |
| --- | --- | --- |
| `shadow-card` | `4px 4px 0 var(--code-shadow)` | 代码面板 |
| `shadow-card-danger` | `4px 4px 0 var(--danger-soft)` | 报错状态的代码面板 |
| `inset-shadow-press` | `inset 0 -2px 0 var(--primary-shadow)` | 主按钮 |
| `inset-shadow-key` | `inset 0 -1px 0 var(--key-shadow)` | 快捷键 |

都来自 Zed，只有 `shadow-card-danger` 是推导的。没有模糊投影。

## 动效

- 颜色、底色、边框、投影的过渡：100ms（`transition-colors duration-100`，涉及投影时用 `transition-all`）。取自 Zed。
- 按钮按下：缩到 97%，100ms（`transition duration-100`，`transition` 才包含缩放）。macOS 原生按钮按下只变暗，缩放借的是 iOS 的手感。推导。
- 分组标题的展开箭头旋转：200ms。取自 Zed。
- 切换按钮组的滑块：弹簧 0.2s、不回弹。推导。
- 下拉、菜单里的高亮块：同样是弹簧 0.2s、不回弹，见"滑动高亮"。推导。
- 系统开启"减少动态效果"时，取消所有过渡；motion 的位移和缩放动画由 `main.tsx` 的 `MotionConfig reducedMotion="user"` 去掉。

## 层级

背景文档把 z-index 规范留到了后面，这里补上。

| 用途 | z-index |
| --- | --- |
| 普通内容 | 不设 |
| 吸顶元素 | `z-10` |
| 下拉、浮层 | `z-20` |
| 对话框 | `z-30` |
| 消息提示 | `z-40` |
| 纸面噪点层 | `9999`（背景文档已定，始终最高） |

## 焦点与禁用

- **键盘焦点**：按钮、链接在 `:focus-visible` 时显示 3px 的 `--focus-ring` 外框。取自 Zed。
- **输入框和代码面板**：聚焦时不显示外框，边框换成 `--accent`。原因是文本框用鼠标点进去也会触发 `:focus-visible`，大块编辑区套 3px 外框太重。这一条是推导的。
- **禁用**：`opacity-50`、`cursor-not-allowed`，悬停时不变化。推导。

## 布局

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Pocket / JSON Formatter                                         (1) (2) │
├─────────────────────────────────────────────────────────────────────────┤
│ Input                               Output                              │
│ ┌─────────────────────────────────┐ ┌─────────────────────────────────┐ │
│ │ {"id": 1}                       │ │ {                               │ │
│ │                                 │ │   "id": 1                       │ │
│ │                                 │ │ }                               │ │
│ └─────────────────────────────────┘ └─────────────────────────────────┘ │
│  (3)                                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

1. 品牌名：`font-serif text-xl`，`--ink-strong`，链接回首页。推导，Zed docs 这个位置放的是 logo。
2. 分隔符和工具名：和品牌名同字号，"/" 用 `--ink-muted`，工具名用 `--ink`，是页面唯一的 `<h1>`。只在工具页出现。推导。
3. 代码面板：白底、蓝色细边、右下角 4px 实色投影。工具页不显示页面标题和说明，header 下面直接是工作区。

- **header**：和页面同底色，底部一条 `--divider` 分隔线，`px-8 py-2`，高约 44px。高度固定，不随内容滚动。不放工具列表，换工具回首页。工具页右侧有宽度切换（见"header 面包屑"）。
- **主区域**：在 header 下方撑满剩余高度，内容多了自己滚动。内边距 32px。首页和 404 不限宽；工具页按实际档位限宽并水平居中：`meta.width` 为 `auto` 时用用户选的档位，否则用工具写死的档位（档位见"尺寸"表）；header 始终通栏。
- **两栏**：`grid-cols-2`，间距 24px；Markdown 是 48px，中间挂标题导航。`md` 以下改成上下排列（实施计划已定）。
- **窄屏**：header 保持一行，不做折叠菜单。自用站点以桌面为主。

## 组件

本轮外壳和 JSON 工具用到的有：header 面包屑、页面标题与说明、代码面板、首页工具卡片、链接。
按钮、输入框、快捷键、行内代码、分组标题和小标题先把样式定好，等有工具用到时再实现。

### header 面包屑

| 部分 | 样式 |
| --- | --- |
| 品牌名 | `font-serif text-xl`、`--ink-strong`，链接回首页；悬停只把文字换成 `--accent`（Zed 的做法） |
| 分隔符 `/` | 同字号，`--ink-muted`，`aria-hidden`，两侧间距 8px（`gap-2`） |
| 工具名 | 同字号，`--ink`，用 `<h1>`，不可点 |
| 宽度切换 | 靠右、垂直居中，切换按钮组 Small / Medium / Full，`font-sans`（不继承 header 的衬线字体）。选择存在 localStorage，默认 Medium。工具写死宽度时整组禁用，高亮工具实际用的档位，悬停提示 "Width set by this tool"。视口窄于 `md`（768px）时隐藏：这时三档宽度几乎一样，留着会把 header 挤成两行 |

分隔符、工具名和宽度切换只在工具页显示；首页和 404 页只有品牌名。换工具回首页，header 里不放工具列表。

### 分组标题（工具多了再用）

`text-sm`、`--accent`，高 32px，`px-1`，`rounded-squircle-xs`。悬停时底色变 `--paper-hover`。右侧有一个 `❯`，60% 不透明度，展开时旋转 90°。

### 页面标题与说明

- 标题：见"字号与行高"。
- 说明：标题下方 16px，`max-w-2xl`。
- 工具页不显示页面标题和说明：工具名在 header 里，body 直接是工作区。工具的 `description` 只用在首页卡片上。首页和 404 页仍显示页面标题。
- 小标题（需要分节时）：上方留 36px，底部 10px 内边距加一条 `--line-soft` 线。取自 Zed 的 h2。

### 按钮

所有按钮：高 28px、`text-sm`、`px-2`、`rounded-squircle-sm`，带图标时图标和文字间距 6px。按下时缩到 97%；禁用时不缩。

| 类型 | 默认 | 悬停 |
| --- | --- | --- |
| 主按钮 | 底 `--primary`，字 `--primary-ink`，1px `--primary-line` 边，`inset-shadow-press` | 底 `--primary-hover`，边 `--primary-line-hover`；按下时再去掉内阴影，像按键被压下去 |
| 次按钮 | 底 `--paper-deep`，字 `--ink`，1px `--line` 边 | 底 `--paper-hover`，边 `--line-strong` |
| 图标按钮 | 28×28，无底无边，图标 `--ink-muted` | 图标 `--ink-strong`，底 `--accent-soft-hover` |

一个页面最多一个主按钮。禁用的按钮照"焦点与禁用"一节：`opacity-50`、`cursor-not-allowed`，悬停不变化。按钮组件在 `packages/ui` 的 `Button`，用 `variant` 选主按钮或次按钮，图标按钮还没实现。去别的页面的操作用同一个文件里的 `LinkButton`：外观一样，渲染成 `<a>`，可以右键复制地址，悬停时浏览器状态栏会显示去向。

### 切换按钮组

用于在几个视图之间切换，例如 JSON 工具输出面板的 Editor / Tree / Graph、Markdown 工具的 Split / Preview。推导，Zed 没有对应组件。组件是 `packages/ui` 的 `ToggleGroup`。

- 每个按钮：高 28px、`px-2`、`text-sm`、`rounded-squircle-sm`，按钮之间 4px，颜色过渡 100ms，按下时缩到 97%。外层 `role="group"` 加 `aria-label`，每个按钮带 `aria-pressed`。
- 选中项：字 `--accent`，底 `--accent-soft`。底色是一个滑块，切换时从旧选项滑到新选项（motion 的 `layoutId`，弹簧 0.2s、不回弹，动画和"滑动高亮"一样），像 macOS 的分段控件。
- 未选中项：字 `--ink-muted`，悬停时换成 `--ink-strong`。
- 还没实现的项：`aria-disabled="true"` 加 `title` 提示（如 "Coming soon"），`opacity-50`、`cursor-not-allowed`，点击无反应。不用 `disabled`，因为有的浏览器在禁用按钮上不显示 title 提示。
- 整组禁用：外层 `opacity-50`，`title` 写在外层上说明原因；每个按钮 `aria-disabled="true"`、`cursor-not-allowed`，点击和悬停都无反应。选中项保留 `--accent` 字和 `--accent-soft` 底（滑块停在当前项上），禁用时仍看得出当前是哪一项。还没实现的项和整组禁用时按下都不缩。

### 滑动高亮

下拉、菜单、弹层列表这类竖排选项，用一个会滑动的高亮块表示"指到了哪一项"，不给每项各写悬停变色。推导。主题下拉（`Select`）和 Markdown 的标题列表在用；欢迎页的操作项还是普通的悬停变色。

- 底 `--paper-hover`，`rounded-squircle-xs`，撑满所在的那一项。换项时从旧的滑到新的（motion 的 `layoutId`，弹簧 0.2s、不回弹）。
- 指针或键盘焦点到哪一项，高亮就到哪一项。刚进入列表时直接出现，离开列表就消失。
- 两种情况直接到位、不滑：滚动列表时（选项从指针下经过，滑的话会一直追不上），系统开启"减少动态效果"时。
- 正在用键盘时，指针只是停在列表上没动，不抢高亮；指针一动就交还给它。
- 只表示指到哪一项。当前选中的项另用 `--accent` 字色，两者可以同时出现。
- 滑动途中会经过别的项，所以高亮块不接收鼠标事件，选项的内容也要压在它上面（`relative z-10`）。

都在 `packages/ui`：`SlidingHighlight` 是高亮块本身，给自带高亮状态的组件用（如 `Select`）；普通列表用 `useSlidingHighlight`，指针、焦点和滚动都由它处理。

### 输入框（单行）

高 28px，`px-2`，`text-sm`，底 `--surface`，1px `--line-field` 边，`rounded-squircle-sm`。占位符 `--ink-muted`。聚焦时边框换成 `--accent`。取自 Zed 的搜索框。

### 代码面板

JSON 工具的输入和输出、Markdown 工具的源码区都用它。CodeMirror 的封装、基础扩展和主题在 `packages/editor`，各工具再加自己的语言、行号等扩展。

- **外观**：底 `--surface`，1px `--code-line` 边，直角，`shadow-card`，内边距 12px。文字 `font-mono text-sm leading-relaxed`，颜色 `--code-ink`。
- **面板标签**：在面板上方，和面板间隔 8px，`text-sm`、`--ink-strong`。标签行高 28px（和按钮同高），左右面板的顶边因此对齐。右侧放操作按钮（次按钮），输出面板右侧是视图切换（见"切换按钮组"）；操作失败的提示用 `text-sm`、`--danger`，不换行，紧贴在按钮左边，再编辑输入就消失。
- **左外侧**：可以挂一栏窄内容（`Panel` 的 `aside`），和面板等高，落在页边距或两个面板的间隔里，不占面板宽度。目前只有 Markdown 的标题导航在用。
- **可编辑**（输入）：也用 CodeMirror，带行号、折叠和同一套高亮；聚焦时边框换成 `--accent`；光标颜色 `--accent`。Tab 用来缩进（2 个空格），键盘用户按 Esc 再按 Tab 离开编辑器。输入 `{`、`[`、`"` 时自动补全配对符号。
- **只读**（输出）：外观相同，文字可以选中。用 CodeMirror 只读模式展示，带行号和折叠箭头，聚焦时边框同样换成 `--accent`。
- **语法高亮**（输入和输出）：只用强调蓝和墨色深浅，不加别的彩色。主题直接引用下面这些 CSS 变量。

  | 内容 | 颜色 |
  | --- | --- |
  | 键 | `--accent` |
  | 字符串 | `--code-ink` |
  | 数字、`true`、`false`、`null` | `--ink-muted` |
  | 括号、逗号、冒号 | `--ink-muted` |
  | 行号、折叠箭头 | `--ink-muted`，悬停 `--ink-strong` |
  | 折叠占位 `…` | 底 `--accent-soft`，字 `--accent` |
  | 选区 | `--accent-soft`，聚焦时 `--accent-soft-hover` |
  | 查找命中 | `--accent-soft`；当前命中 `--accent-soft-hover` 加 1px `--accent` 描边 |
  | 配对括号（输入） | 底 `--accent-soft` |
  | 配不上的括号（输入） | 字 `--danger` |

  查找面板（Cmd/Ctrl+F）沿用"输入框（单行）"和"次按钮"的样式，底 `--paper-deep`。
- **Markdown 源码**：自动折行，不横向滚动；带行号，不加折叠。着色同样只用蓝和墨色深浅。

  | 内容 | 样式 |
  | --- | --- |
  | 标题、链接文字 | `--accent` |
  | 标记符号（`#`、`*`、`>`、反引号等）、链接地址、引用、代码块语言名、分隔线 | `--ink-muted` |
  | 强调、加粗、删除线 | 斜体、700 字重、删除线 |
- **空状态**：占位符，`--ink-muted`。输出为空时面板留白，不显示行号。
- **报错状态**：只出现在输出面板上，输入面板不变。报错信息替换掉输出内容。面板底色仍是 `--surface`，只把边框换成 `--danger-line`、投影换成 `shadow-card-danger`，不铺淡红底，免得整块面板发粉。报错信息用 `font-sans text-sm`，颜色 `--danger`。报错是一句话，不是代码，所以不用等宽字体。
- **加载中**：工具界面按需加载时显示的 `Loading…` 用 `text-sm`、`--ink-muted`。

### 首页工具卡片

首页每个工具一张卡片，点进对应工具。样式取自 Zed docs 页面底部的"上一页 / 下一页"按钮，那是 Zed 里唯一一种可点击的块状链接。

- 底 `--card`，1px `--card-line` 边，`rounded-squircle-sm`，内边距 16px。
- 工具名 `text-base`、`--accent`；简介在下方 4px，`text-sm`、`--ink`。
- 悬停：底 `--card-hover`，边 `--card-line-hover`。
- 卡片之间间距 16px。卡片宽度留给实施阶段。

### 行内代码

`font-mono`，字号 0.875em，`--code-ink`，底 `--accent-soft`，内边距 0.1em 0.3em，`rounded-squircle-xs`。取自 Zed。

### 快捷键

`font-mono text-xs`，`--ink-strong`，底 `--key`，1px `--key-line` 边，`rounded-squircle-sm`，`px-1`，`inset-shadow-key`。用 `<kbd>`。欢迎页的操作项可以在右侧带一个，见"欢迎页与拖放"。

### 链接

文字 `--accent`，下划线颜色 `--link-underline`；悬停时只把下划线加深到 `--link-underline-hover`。取自 Zed。

### Markdown 正文

Markdown 工具的预览区用它，照 Zed docs 的正文样式。内容放在代码面板里（白底），内边距 24px，多了在面板里滚动。正文不单独限宽，宽度跟随工具页档位：想要舒服的阅读宽度就选 Small。

| 元素 | 样式 |
| --- | --- |
| h1 | `font-serif text-3xl`，`--ink-title` |
| h2 | `font-serif text-2xl`，`--ink-strong`，底部 8px 内边距加一条 `--line-soft` 线 |
| h3、h4、h5 和 h6 | `font-serif`，依次是 `text-xl`、`text-lg`、`text-base`，`--ink-strong` |
| 段落 | `text-base leading-relaxed`，`--ink` |
| 块间距 | 块与块之间 16px；h1、h2 上方 32px，h3 到 h6 上方 24px；第一个块顶部不留 |
| 链接 | 见"链接"；外链在新标签页打开，脚注这类页内链接留在原地 |
| 加粗、斜体、删除线 | 700 字重；斜体；删除线加 `--ink-muted` |
| 列表 | 左缩进 24px，项与项之间 4px，圆点和序号用 `--ink-muted`；任务列表去掉圆点，复选框只读 |
| 引用 | 左侧 2px `--code-line` 线，左内边距 16px，字 `--ink-muted` |
| 行内代码 | 见"行内代码" |
| 代码块 | 底 `--paper`，1px `--code-line` 边，直角，内边距 12px，`font-mono text-sm leading-relaxed`，`--code-ink`，过长时横向滚动。不加投影，外层面板已经有了 |
| 表格 | `text-sm`，1px `--table-line` 边，单元格 `px-3 py-2`，表头底 `--table-head`，隔行底 `--table-stripe`；太宽时在自己的容器里横向滚动 |
| 分隔线 | 一条 `--line-soft` 线，上下各 32px |
| 图片 | 最宽 100% |

- **字重**：加粗和表头用 700。这是"全站 400 字重"的例外：加粗是 Markdown 内容的一部分，不显示出来就丢了信息。
- **小标题间距**：h2 用规定档位里的 32px 和 8px，没有照搬"页面标题与说明"里取自 Zed 的 36px 和 10px。
- **代码块着色**：只用强调蓝和墨色深浅。关键字、标签名、属性名用 `--accent`；注释、标点、数字、`true` / `false` / `null`、元信息用 `--ink-muted`；其余用 `--code-ink`。没标语言的代码块不着色。
- **内嵌 HTML**：不渲染。成块的 HTML 显示成代码块（保留换行），行内的按原文显示，注释不显示。
- **渲染出错**：预览区只显示一句报错，`font-sans text-sm`、`--danger`，源码区不受影响，改动源码后自动重试。

### 标题导航

Markdown 预览面板的左外侧有一排小横线，每个标题一条，读过的变蓝。悬停、点按或用键盘展开全部标题，点标题跳过去。推导，样子参照 ChatGPT 和 Notion。

```
            ┌───────────────────────────┐
            │ # Title                   │
       ━━━  │ ┌───────────────────┐     │  ━ 读过
        ━━  │ │ Title             │     │  ─ 没读
         ━  │ │   Install         │     │
        ──  │ │     macOS         │     │
         ─  │ │   Usage           │     │
            │ └───────────────────┘     │
            └───────────────────────────┘
```

| 部分 | 样式 |
| --- | --- |
| 横线栏 | 预览面板的 `aside`，宽度见"尺寸"表。横线在栏里左右、上下都居中，上下至少各留 24px。源码和预览左右并排时，两个面板的间隔放宽到 48px，横线栏正好在中间 |
| 横线 | 厚 2px，每条占 12px 高；三级长度依次 16px、12px、8px，右端对齐，从面板一侧向左伸出；读过的 `--accent`，没读的 `--line-strong`，颜色过渡 100ms。标题太多放不下时间距自动压缩 |
| 列表 | 压在预览面板左侧，离面板左边 8px，和横线居中对齐；底 `--surface`，1px `--line` 边，`rounded-squircle-sm`，`shadow-card`，内边距 4px；最宽 288px，窄屏放不下时收窄；最高不超出预览面板，多了在列表里滚动 |
| 列表项 | 高 28px，`text-sm`，`rounded-squircle-xs`；三级缩进依次 8px、16px、24px；`--ink`，当前标题 `--accent`；用"滑动高亮"；太长截断 |

- 只取 h1 到 h3，级别从文档里用到的最高一级算起，没有文字的标题跳过。标题少于 2 个，或者内容不足一屏（只多出十几像素也算）时不显示。
- 鼠标停 100ms 才展开，移开 100ms 后收起，没有展开动画。横线在源码和预览之间，不等一下的话，鼠标每次路过都会闪一下。按着鼠标经过（多半在选文字）不展开。
- 鼠标在横线上时，滚轮照样滚动预览，列表跟着当前标题走。
- 展开时列表滚到当前标题。悬停展开不抢焦点；用键盘展开时，焦点落在当前标题上。
- 跳转直接到位，标题上方留 24px，不改地址栏。最后一屏的标题滚不到顶部，停在屏幕里。
- 跳转后焦点到预览区。按 Esc 或点别处收起时，焦点还在列表里才回到预览区；正在源码里打字的，光标留在源码里。
- 无障碍名称 "Table of contents"。

### 欢迎页与拖放

要先拿到文件才能干活的工具，进入时先显示欢迎页，布局参照 Zed 的欢迎页。Markdown 和 QR 两个工具在用，组件是 `packages/ui` 的 `WelcomeScreen` 和 `WelcomeItem`，拖放用同一个包里的 `useFileDrop`。

```
              Preview Markdown
        Write it here, or open a file

  GET STARTED ─────────────────────────
  +   New file
  ▢   Open file…

        Drop a Markdown file anywhere
```

| 部分 | 样式 |
| --- | --- |
| 外框 | 占满工作区，1px `--line-soft` 边，直角，不加投影 |
| 内容列 | 最宽 448px（`max-w-md`），在外框里居中；高度不够时从顶部排起，在外框里滚动 |
| 标题 | 居中，`font-serif text-3xl`，`--ink-title`。用 h2，header 里的工具名已经是 h1 |
| 副标题 | 居中，标题下方 8px，`--ink-muted` |
| 分组标签 | 副标题下方 32px，`font-mono text-xs` 大写，`--ink-muted`；右侧一条 `--line-soft` 线，间隔 12px。取自 Zed |
| 操作项 | 分组标签下方 8px，项与项之间 4px。每项高 32px，`px-2`，`rounded-squircle-sm`，`--ink`；图标 16px、`--ink-muted`，和文字间隔 12px；悬停底 `--paper-hover`。字号和间距照 Zed 欢迎页的列表，比普通按钮大。有对应按键的项在右侧放一个"快捷键"，Zed 的欢迎页也是这样；只放真能用的按键（⌘N、⌘O 被浏览器占着，所以 Markdown 没有） |
| 提示行 | 操作项下方 32px，居中，`text-sm`，`--ink-muted` |

各工具的文案：

| | Markdown | QR |
| --- | --- | --- |
| 标题 | Preview Markdown | Read a QR code |
| 副标题 | Write it here, or open a file | From a screenshot, a photo, or any image |
| 操作项 | New file（进 Split）、Open file…（进 Preview） | Open image…、Paste from clipboard（右侧 `⌘V`，非 Mac 是 `Ctrl+V`） |
| 提示行 | Drop a Markdown file anywhere | Drop an image anywhere |
| 有内容后拖入的遮罩 | Release to replace the current Markdown | Release to read this image |
| 类型不对 | Only .md, .markdown and .txt files | Only image files |
| 读取失败 | Couldn't read this file | Couldn't read this image |
| 剪贴板 | | 没有图片：No image in the clipboard；不让读：Clipboard access was blocked. Press ⌘V instead |

**拖动反馈**：浏览器在拖动过程中拿不到文件名，类型也判断不准，所以拖动时只提示松手后会怎样，类型等松手后再检查。

- 欢迎页：外框换成 `--accent` 边、`--accent-soft` 底；提示行换成 `--accent` 的 "Release to open"。拖动中的提示优先于上一次的报错。
- 有内容后：整个工作区上盖一层 `z-20` 遮罩，底是 90% 不透明的 `--paper`，1px `--accent` 边，正中写松手后会怎样（`--accent`）。遮罩不拦截鼠标事件。
- 颜色过渡 100ms。只有拖动的是文件时才有反馈，在编辑器里拖动选中的文字不触发。

**报错**：都是 `text-sm`、`--danger`。欢迎页的报错显示在提示行；有内容后显示在面板标签行右侧，规则同"代码面板"的面板标签：紧贴按钮左边，不换行，下一次成功打开后消失（Markdown 再编辑也会消失）。

### QR 识别

读完图片后只列出结果，不显示图片：用户要的是码里的内容，图是他自己刚贴进来的，不用再给他看一遍。图片可以选文件、拖入或粘贴，再来一张直接替换列表。

```
Result                                              [Open image…]
┌───────────────────────────────────────────────────────────────┐
│ LINK                                                          │
│ example.com                                                   │
│ https://example.com/docs/getting-started?ref=qr#install       │
│ [Open link]  [Copy]                                           │
└───────────────────────────────────────────────────────────────┘
┌───────────────────────────────────────────────────────────────┐
│ TEXT                                                          │
│ WIFI:S:home-network;T:WPA;P:correct horse battery;;           │
│ [Copy]                                                        │
└───────────────────────────────────────────────────────────────┘
```

- **布局**：一栏，宽度跟随工具页的档位。上方是标签行 `Result`，右侧是次按钮 `Open image…`；报错规则见"欢迎页与拖放"。
- **结果卡片**：一个码一张，外观同代码面板（底 `--surface`，1px `--code-line` 边，直角，`shadow-card`），内边距 16px，卡片之间 16px，高度随内容，多了在列表里滚动。一张图里有几个码就有几张，按码在图上的阅读顺序排：从上到下、同一排从左到右。从上到下：
  - 标签：`font-mono text-xs` 大写、`--ink-muted`，和欢迎页的分组标签同款。写 `LINK` 或 `TEXT`。
  - 链接卡片（整段内容就是一个 `http(s)` 地址）：标签下方 8px 是域名，`font-serif text-2xl`、`--ink-strong`；再往下 4px 是完整地址，`font-mono text-sm leading-relaxed`，用"链接"样式，长了在任意位置折行。域名取的是真正要去的主机，带端口，国际化域名显示成 punycode，不做美化：这一行就是给人核对"这是哪个站"的。
  - 文字卡片：标签下方 8px 是内容，`font-mono text-sm leading-relaxed`、`--code-ink`，保留换行。夹在里面的 `http(s)` 地址用"链接"样式，其他一律是普通文字。
  - 按钮：内容下方 16px，按钮之间 8px。链接卡片是 `Open link` 和 `Copy`，文字卡片只有 `Copy`。`Copy` 复制整段内容，点后变成 `Copied`，1.5 秒后恢复。
- **主按钮**：只有一条结果且是链接时，`Open link` 用主按钮；多条时都用次按钮，守住"一个页面最多一个主按钮"。链接都在新标签页打开。
- **识别中**：一张卡片写 `Reading…`，`text-sm`、`--ink-muted`。
- **没找到**：一张报错卡片（`--danger-line` 边、`shadow-card-danger`）。第一行 "No QR code found"，`--danger`；下面 4px 一行 `text-sm`、`--ink-muted` 的建议："Try a sharper image, or crop closer to the code."

## 接入（Tailwind 4）

写在 `apps/web/src/index.css`，接在背景文档那一段后面。下面的 `@theme inline` 并入背景文档里已有的那一段。

```css
:root {
  /* 文字 */
  --ink-strong: hsl(0 0% 0%);
  --ink-muted: hsl(220 9% 43%);
  --code-ink: hsl(220 13% 10%);

  /* 强调色 */
  --accent: hsl(220 92% 42%);
  --accent-soft: hsl(220 93% 42% / 0.1);
  --accent-soft-hover: hsl(220 93% 42% / 0.15);
  --link-underline: hsl(220 93% 42% / 0.2);
  --link-underline-hover: hsl(220 93% 42% / 0.5);
  --focus-ring: hsl(220 92% 42% / 0.5);

  /* 线 */
  --line-soft: hsl(220 13% 90%);
  --line-strong: hsl(220 13% 70%);
  --line-field: hsl(220 50% 45% / 0.2);
  --divider: hsl(220 50% 45% / 0.1);

  /* 面 */
  --surface: hsl(0 0% 100%);
  --paper-deep: hsl(50 25% 92%);
  --paper-hover: hsl(50 25% 88%);

  /* 代码面板 */
  --code-line: hsl(220 93% 42% / 0.3);
  --code-shadow: hsl(220 93% 42% / 0.07);

  /* 主按钮 */
  --primary: hsl(220 60% 95%);
  --primary-hover: hsl(220 60% 93%);
  --primary-ink: hsl(220 60% 30%);
  --primary-line: hsl(220 60% 40% / 0.2);
  --primary-line-hover: hsl(220 60% 50% / 0.2);
  --primary-shadow: hsl(220 40% 60% / 0.1);

  /* 快捷键 */
  --key: hsl(0 0% 94%);
  --key-line: hsl(0 0% 80%);
  --key-shadow: hsl(0 0% 90%);

  /* 报错 */
  --danger: hsl(0 72% 40%);
  --danger-soft: hsl(0 90% 50% / 0.06);
  --danger-line: hsl(0 90% 50% / 0.3);

  /* 首页工具卡片 */
  --card: hsl(220 60% 98% / 0.4);
  --card-hover: hsl(220 60% 93% / 0.5);
  --card-line: hsl(220 60% 40% / 0.15);
  --card-line-hover: hsl(220 60% 50% / 0.2);

  /* 表格 */
  --table-head: hsl(220 50% 90% / 0.4);
  --table-line: hsl(220 93% 42% / 0.15);
  --table-stripe: hsl(220 10% 90% / 0.4);
}

/* 标题用系统衬线：macOS 上是 Charter，Windows 上回退到 Georgia */
@theme {
  --font-serif: Charter, "Bitstream Charter", Georgia, Cambria, "Times New Roman", serif;
}

@theme inline {
  --color-ink-strong: var(--ink-strong);
  --color-ink-muted: var(--ink-muted);
  --color-code-ink: var(--code-ink);

  --color-accent: var(--accent);
  --color-accent-soft: var(--accent-soft);
  --color-accent-soft-hover: var(--accent-soft-hover);
  --color-link-underline: var(--link-underline);
  --color-link-underline-hover: var(--link-underline-hover);
  --color-focus-ring: var(--focus-ring);

  --color-line-soft: var(--line-soft);
  --color-line-strong: var(--line-strong);
  --color-line-field: var(--line-field);
  --color-divider: var(--divider);

  --color-surface: var(--surface);
  --color-paper-deep: var(--paper-deep);
  --color-paper-hover: var(--paper-hover);

  --color-code-line: var(--code-line);

  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-ink: var(--primary-ink);
  --color-primary-line: var(--primary-line);
  --color-primary-line-hover: var(--primary-line-hover);

  --color-key: var(--key);
  --color-key-line: var(--key-line);

  --color-danger: var(--danger);
  --color-danger-soft: var(--danger-soft);
  --color-danger-line: var(--danger-line);

  --color-card: var(--card);
  --color-card-hover: var(--card-hover);
  --color-card-line: var(--card-line);
  --color-card-line-hover: var(--card-line-hover);

  --color-table-head: var(--table-head);
  --color-table-line: var(--table-line);
  --color-table-stripe: var(--table-stripe);

  --shadow-card: 4px 4px 0 var(--code-shadow);
  --shadow-card-danger: 4px 4px 0 var(--danger-soft);
  --inset-shadow-press: inset 0 -2px 0 var(--primary-shadow);
  --inset-shadow-key: inset 0 -1px 0 var(--key-shadow);
}

@layer base {
  :focus-visible {
    outline: 3px solid var(--focus-ring);
  }

  ::placeholder {
    color: var(--ink-muted);
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0s !important;
  }
}
```

### 深色（备用，本轮不启用）

并入背景文档里深色那一段的 `:root`：

```css
@media (prefers-color-scheme: dark) {
  :root {
    --ink-strong: hsl(220 13% 95%);
    --ink-muted: hsl(220 10% 52%);
    --code-ink: hsl(220 13% 95%);

    --accent: hsl(220 93% 75%);
    --accent-soft: hsl(220 93% 42% / 0.25);
    --accent-soft-hover: hsl(220 93% 42% / 0.4);
    --link-underline: hsl(220 92% 80% / 0.4);
    --link-underline-hover: hsl(220 92% 80% / 0.8);
    --focus-ring: hsl(220 93% 75% / 0.5);

    --line-soft: hsl(220 13% 15%);
    --line-strong: hsl(220 13% 40%);
    --line-field: hsl(220 90% 80% / 0.1);
    --divider: hsl(220 13% 12%);

    --surface: hsl(220 13% 5%);
    --paper-deep: hsl(220 13% 8%);
    --paper-hover: hsl(220 13% 11%);

    --code-line: hsl(220 93% 70% / 0.3);
    --code-shadow: hsl(220 93% 70% / 0.1);

    --primary: hsl(220 90% 30% / 0.5);
    --primary-hover: hsl(220 90% 50% / 0.4);
    --primary-ink: hsl(220 90% 95%);
    --primary-line: hsl(220 90% 80% / 0.2);
    --primary-line-hover: hsl(220 90% 80% / 0.4);
    --primary-shadow: hsl(220 50% 60% / 0.15);

    --key: hsl(220 20% 10%);
    --key-line: hsl(220 13% 20%);
    --key-shadow: hsl(220 13% 20%);

    --danger: hsl(0 90% 80%);
    --danger-soft: hsl(0 90% 60% / 0.1);
    --danger-line: hsl(0 90% 80% / 0.3);

    --card: hsl(220 90% 95% / 0.01);
    --card-hover: hsl(220 90% 50% / 0.05);
    --card-line: hsl(220 90% 90% / 0.05);
    --card-line-hover: hsl(220 90% 80% / 0.2);

    --table-head: hsl(220 50% 50% / 0.15);
    --table-line: hsl(220 93% 70% / 0.15);
    --table-stripe: hsl(220 10% 50% / 0.1);
  }
}
```

## Zed 里有、这一轮不用的

以后用到时可以直接参考这些值：

| 东西 | 浅色值 |
| --- | --- |
| 浮层 | 底 `#fafafa`，边 `#cccccc`，投影 `0 10px 15px -3px hsl(0 0% 0% / 0.1), 0 4px 6px -4px hsl(0 0% 0% / 0.1)`（Zed 唯一用模糊投影的地方） |
| 消息提示 | 底 `hsl(220 93% 98%)`，边 `hsl(220 93% 42% / 0.3)`；成功的边 `hsl(120 73% 42% / 0.3)` |
| 警告框 | 底 `hsl(42 100% 60% / 0.1)`，边 `hsl(25 100% 85%)`，图标 `hsl(42 100% 30%)` |

## 留给实施阶段

- 图标库选型。要求是线性图标、16px，和 Zed 一样细。
- 编辑区的高度。
- 首页卡片的宽度和排列方式。
- 是否自定义文字选中色和滚动条样式。
- 深色模式什么时候启用，和背景文档一致。
