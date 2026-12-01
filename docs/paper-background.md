# 纸质背景设计

日期：2026-11-27
状态：已确认

## 目的

让站点背景带一点纸的质感：底色微暖，表面有一层几乎察觉不到的细颗粒。
参考 [zed.dev/docs](https://zed.dev/docs/)。

## 效果要求

- 远看是干净的米白，不能发黄。
- 近看能感觉到细颗粒，但不能毛躁。
- 不影响文字、输入框的可读性。

## 考虑过的做法

| 做法 | 结果 |
| --- | --- |
| SVG 纸纹起伏（`feDiffuseLighting`）+ 颗粒 | 纸感最强，但起伏和颗粒叠在一起显得杂；用 multiply 叠灰色光照还会让整页变暗发灰 |
| 只用高对比颗粒，不透明度 12% | 明显毛躁，像脏 |
| 高饱和暖底色 `hsl(42 40% 94%)` | 太黄 |
| 微暖底色 + 冷色文字 + 2.4% 细噪点（选定） | 克制。纸感主要来自冷暖对比，颗粒只做点缀 |

选定的就是 Zed docs 的做法。配色数值取自它的样式表；噪点不用它的图片素材，改用 SVG 生成，参数校准到和原图看起来一致。

## 配色

| 变量 | 用途 | 浅色 | 深色（备用） |
| --- | --- | --- | --- |
| `--paper` | 页面底色 | `hsl(50 25% 96%)` | `hsl(220 13% 7.5%)` |
| `--paper-sidebar` | 侧边栏底色 | `hsl(50 25% 94%)` | `hsl(220 13% 6.5%)` |
| `--ink` | 正文 | `hsl(220 13% 34%)` | `hsl(220 14% 70%)` |
| `--ink-title` | 一级标题 | `hsl(220 92% 42%)` | `hsl(220 92% 80%)` |
| `--line` | 边框、分隔线 | `hsl(220 13% 80%)` | `hsl(220 13% 20%)` |

- 底色只带一点暖（色相 50，饱和度 25%），文字用冷调蓝灰。冷色的字把底色衬得像纸，所以底色本身不需要更暖。
- 饱和度到 40% 时已经明显发黄，调暖时以此为上限参考。
- 深色是冷调蓝黑，不追求纸感，只保留同一层噪点。

## 噪点层

| 参数 | 值 | 说明 |
| --- | --- | --- |
| 生成方式 | `feTurbulence` 分形噪声，内联为 data URI | 不需要图片文件 |
| `baseFrequency` | `0.8` | 颗粒大小，约 1px |
| `numOctaves` | `3` | 细节层数 |
| 对比度 | `slope='4' intercept='-1.5'` | 把噪声拉成接近黑白的杂点。保持 intercept = (1 − slope) / 2，中灰才不偏 |
| alpha | 固定为 1 | 强弱只由 CSS `opacity` 控制 |
| 平铺尺寸 | `256px` | `stitchTiles='stitch'` 保证无缝 |
| 不透明度 | 浅色 `0.024`，深色 `0.012` | 同样的噪点在深色底上更显眼，所以减半 |
| 混合模式 | `normal` | |

**校准**：与 Zed 原图（256px 黑白杂点缩到 180px 平铺，不透明度 2.4%）在 Chrome 1x、2x 下渲染对比：
亮度均值相差不到 0.5 级（0–255），标准差 1.75 对 1.70–1.78。

SVG 源码如下。改参数后按 `<`→`%3C`、`>`→`%3E`、`#`→`%23`、`%`→`%25` 重新编码：

```xml
<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>
  <filter id='n' x='0' y='0' width='100%' height='100%'>
    <feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/>
    <feColorMatrix type='saturate' values='0'/>
    <feComponentTransfer>
      <feFuncR type='linear' slope='4' intercept='-1.5'/>
      <feFuncG type='linear' slope='4' intercept='-1.5'/>
      <feFuncB type='linear' slope='4' intercept='-1.5'/>
      <feFuncA type='linear' slope='0' intercept='1'/>
    </feComponentTransfer>
  </filter>
  <rect width='100%' height='100%' filter='url(#n)'/>
</svg>
```

## 图层

```
最上  噪点层  body::after，fixed，铺满视口，不响应鼠标
      内容    侧边栏、输入框等，各自的背景
最下  底色    html 背景
```

- **噪点盖在内容上面**（和 Zed 一致）。侧边栏、输入框有自己的不透明背景，噪点放在下面会被挡住，只剩主区域有颗粒，看起来不统一。
  2.4% 的不透明度对文字可读性的影响可以忽略。
- **噪点层的 z-index 要高于所有浮层**。以后定 z-index 规范时，把它放在最顶层。
- 用 `position: fixed` 的伪元素，不用 `background-attachment: fixed`，后者在移动端滚动时会卡。
- 打印时隐藏噪点层。

## 接入（Tailwind 4）

写在 `apps/web/src/index.css`，接在 `@import "tailwindcss"` 和 `@source` 之后。

颜色先定义成普通 CSS 变量，再用 `@theme inline` 映射给 Tailwind。以后启用深色时，只需在媒体查询里覆盖这些变量。

```css
:root {
  color-scheme: light;

  --paper: hsl(50 25% 96%);
  --paper-sidebar: hsl(50 25% 94%);
  --ink: hsl(220 13% 34%);
  --ink-title: hsl(220 92% 42%);
  --line: hsl(220 13% 80%);

  --paper-noise: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='4' intercept='-1.5'/%3E%3CfeFuncG type='linear' slope='4' intercept='-1.5'/%3E%3CfeFuncB type='linear' slope='4' intercept='-1.5'/%3E%3CfeFuncA type='linear' slope='0' intercept='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  --paper-noise-opacity: 0.024;
}

/* 生成 bg-paper、bg-paper-sidebar、text-ink、text-ink-title、border-line */
@theme inline {
  --color-paper: var(--paper);
  --color-paper-sidebar: var(--paper-sidebar);
  --color-ink: var(--ink);
  --color-ink-title: var(--ink-title);
  --color-line: var(--line);
}

@layer base {
  html {
    background: var(--paper);
    color: var(--ink);
  }

  /* 纸面噪点，盖在所有内容之上 */
  body::after {
    content: "";
    position: fixed;
    inset: 0;
    z-index: 9999;
    pointer-events: none;
    background: var(--paper-noise) 0 0 / 256px;
    opacity: var(--paper-noise-opacity);
  }
}

@media print {
  body::after {
    display: none;
  }
}
```

`color-scheme: light` 让输入框、滚动条等原生控件在系统深色模式下也保持浅色，和页面一致。

### 深色（备用，本轮不启用）

需要跟随系统深色时，加上这一段：

```css
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;

    --paper: hsl(220 13% 7.5%);
    --paper-sidebar: hsl(220 13% 6.5%);
    --ink: hsl(220 14% 70%);
    --ink-title: hsl(220 92% 80%);
    --line: hsl(220 13% 20%);

    --paper-noise-opacity: 0.012;
  }
}
```

## 调参

| 想要 | 改哪里 |
| --- | --- |
| 颗粒更明显或更淡 | `--paper-noise-opacity`。参考：0.12 的高对比颗粒已经明显毛躁 |
| 颗粒更粗或更细 | `baseFrequency`，调小更粗 |
| 底色更暖或更白 | `--paper` 的饱和度，40% 已经发黄 |

不要做的：

- 用 multiply 叠灰色纹理：整页会变暗、发灰。
- 直接引用 Zed 的 `noise.png`：那是对方站点的素材。

## 留给实施阶段

- z-index 的整体规范，噪点层要在最顶层。
- 深色模式什么时候启用。
