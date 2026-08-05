# Changelog

本项目的 notable 变更按 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 记录，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

> 以下内容为 Composer 生成，未经过人工检查，请谨慎对待

## [0.2.0] - 2026-08-05

### Added

- `HangingSignLineLabel2025Props.whiteBorder`（可选，默认 `false`）：为每一个线路号方块向内侧绘制白边，边宽为方块高度 a 的 **0.025** 倍，不增加方块长宽，也不改动整体布局与 `getHangingSignLineLabel2025Width`。
- 导出常量 `HANGING_SIGN_WHITE_BORDER_RATIO`（`0.025`）。

### 说明

- 默认关闭白边时，输出与 0.1.0 一致。
- 启用 `whiteBorder: true` 时 SVG 字符串会新增各方块上的白色 evenodd `<path>`；若下游依赖固定 SVG 字符串或视觉快照，请按需更新基准。

## [0.1.0] - 2026-08-04

### Added

- 初始发布：`generateHangingSignLineLabel2025Svg`、`getHangingSignLineLabel2025Width`。
- 2025 版上海地铁悬挂指示牌线路标识 SVG 生成；左侧复用 `@kyuri-metro/shmetro-line-id-block-2025-svg-generator` 绘制一路或多路线路号方块，右侧为「号线」与 `Line …` 文案。
- 可选 `height`、`colors`、`latinFontFamily`、`cjkFontFamily`。
- 布局：相邻方块间距 **0.15a**；英文列表逗号 `letter-spacing` 按后接号码是否以 `1` 起首区分（`-85` / `-60`）。
