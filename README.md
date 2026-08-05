# 上海地铁悬挂指示牌线路标识 2025 SVG Generator

[![TypeScript](https://img.shields.io/badge/TypeScript-Source%20Package-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](LICENSE)

> 以下内容为 Composer 生成，未经过人工检查，请谨慎对待。

这是 kyuri-metro 组织下的 2025 版上海地铁**悬挂指示牌**线路标识 SVG 生成仓库：左侧为一路或多路线路号方块（复用 `@kyuri-metro/shmetro-line-id-block-2025-svg-generator`），右侧为「号线」与 `Line …` 文案。

## 统一参数规格

- `lineNumbers`：线路号数组，每项 0–99，从左到右排列
- `height`（默认 1000；画布高度为 a，宽度按内容与尾部留白比例缩放）
- `colors`（可选）：与 `lineNumbers` **等长**的 `{ foreground, background }[]`；省略则各方块按线路号走官方色板；长度不一致时返回空字符串
- `whiteBorder`（可选，默认 `false`）：为各方块向内侧绘制白边，边宽 **0.025a**，不增加方块长宽
- `latinFontFamily` / `cjkFontFamily`（整牌共用）

布局约定（v1）：

- 相邻方块间距为 **0.15a**（a = 方块高度）
- 开启白边时内侧白边宽度为 **0.025a**
- 英文列表中逗号的 `letter-spacing`：**后接号码以 `1` 起首为 -85，其余为 -60**（相对字号 315 的模板值）

## 使用例

```bash
npm install @kyuri-metro/shmetro-hanging-sign-line-label-2025-svg-generator
```

```ts
import { generateHangingSignLineLabel2025Svg } from '@kyuri-metro/shmetro-hanging-sign-line-label-2025-svg-generator'

const svg = generateHangingSignLineLabel2025Svg({
  lineNumbers: [2, 13, 22],
  height: 1000,
  whiteBorder: true,
})

document.body.innerHTML = svg
```

自定义各方块颜色：

```ts
const svg = generateHangingSignLineLabel2025Svg({
  lineNumbers: [2, 13, 22],
  colors: [
    { foreground: '#000000', background: '#8CC220' },
    { foreground: '#000000', background: '#E999C0' },
    { foreground: '#FFFFFF', background: '#5F376F' },
  ],
})
```

单线路：

```ts
const svg = generateHangingSignLineLabel2025Svg({
  lineNumbers: [22],
})
```

## 参考资料

- [docs/22-only-sign.svg](docs/22-only-sign.svg)、[docs/2-13-22-sign.svg](docs/2-13-22-sign.svg) 两张参考图描摹自上海市《城市轨道交通导向标识系统设计规范（征求意见稿）（2025）》图 10
- 该目录仅用于仓库留档和人工比对，不参与运行时引用；已加入 `.npmignore`
- 线路号方块：[`@kyuri-metro/shmetro-line-id-block-2025-svg-generator`](https://www.npmjs.com/package/@kyuri-metro/shmetro-line-id-block-2025-svg-generator)
