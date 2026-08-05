import {
  generateLineIdBlock2025Svg,
  getLineIdBlockWidth,
} from '@kyuri-metro/shmetro-line-id-block-2025-svg-generator'

export type HangingSignLineColor = {
  background: string
  foreground: string
}

export type HangingSignLineLabel2025Props = {
  cjkFontFamily?: string
  /**
   * 自定义各方块颜色；若传入则长度必须与 `lineNumbers` 相同。
   * 省略时各方块按线路号使用官方色板。
   */
  colors?: HangingSignLineColor[]
  height?: number
  latinFontFamily?: string
  /** 一条或多条线路号（0–99），从左到右排列。 */
  lineNumbers: Array<string | number>
  /**
   * 为各方块向内侧绘制白边（不增加方块长宽）；边宽为方块高度 a 的 0.025 倍。
   */
  whiteBorder?: boolean
}

export const HANGING_SIGN_LINE_LABEL_BASE_HEIGHT = 1000
/** 单条两位线路号时的参考画布宽（与 docs/22-only-sign.svg 一致）。 */
export const HANGING_SIGN_LINE_LABEL_SINGLE_BASE_WIDTH = 2400
/** 方块高度记为 a；相邻方块间距为 0.15a。 */
export const HANGING_SIGN_BLOCK_GAP_RATIO = 0.15
/** 方块高度记为 a；开启白边时内侧白边宽度为 0.025a。 */
export const HANGING_SIGN_WHITE_BORDER_RATIO = 0.025
export const HANGING_SIGN_ZH_LABEL = '号线'
export const HANGING_SIGN_EN_LINE_PREFIX = 'Line '
export const DEFAULT_HANGING_SIGN_LATIN_FONT_FAMILY = 'Arial, Helvetica, sans-serif'
export const DEFAULT_HANGING_SIGN_CJK_FONT_FAMILY = 'SimHei, "Microsoft YaHei", sans-serif'

const LABEL_FILL = '#000'
const ZH_LABEL_LAYOUT = { fontSize: 620, y: 583.5 }
const EN_LABEL_LAYOUT = { fontSize: 315, y: 946.5, letterSpacing: 3 }
/** 末块右缘到「号线」x 的距离（两位块宽 a=1000 时与模板 1170 对齐）。 */
const ZH_X_AFTER_BLOCKS = 170
/** 「Line …」相对「号线」的 x 偏移。 */
const EN_X_AFTER_ZH = 20
/** 末块右缘之后保留的画布宽度（两位单线：2400−1000）。 */
const TRAILING_WIDTH_AFTER_BLOCKS = HANGING_SIGN_LINE_LABEL_SINGLE_BASE_WIDTH - HANGING_SIGN_LINE_LABEL_BASE_HEIGHT

/** 后接号码以 1 起首时的逗号 letter-spacing（补偿 1 的左侧空白）。 */
export const COMMA_LETTER_SPACING_BEFORE_1 = -85
/** 后接号码以其他数字起首时的逗号 letter-spacing。 */
export const COMMA_LETTER_SPACING_BEFORE_OTHER = -60

type ParsedLine = {
  lineId: number
  lineString: string
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function parseLineNumber(lineNumber: string | number): ParsedLine | null {
  const lineString = String(lineNumber).trim()

  if (!/^\d{1,2}$/.test(lineString)) {
    return null
  }

  const lineId = Number(lineString)

  if (!Number.isInteger(lineId) || lineId < 0 || lineId > 99) {
    return null
  }

  return { lineId, lineString }
}

function parseLineNumbers(lineNumbers: Array<string | number>): ParsedLine[] | null {
  if (lineNumbers.length === 0) {
    return null
  }

  const parsed: ParsedLine[] = []

  for (const item of lineNumbers) {
    const next = parseLineNumber(item)

    if (!next) {
      return null
    }

    parsed.push(next)
  }

  return parsed
}

export function commaLetterSpacingForFollowingLine(followingLineString: string) {
  return followingLineString.startsWith('1')
    ? COMMA_LETTER_SPACING_BEFORE_1
    : COMMA_LETTER_SPACING_BEFORE_OTHER
}

function getBlockGap(blockHeight: number) {
  return blockHeight * HANGING_SIGN_BLOCK_GAP_RATIO
}

function layoutBlocks(lines: ParsedLine[], blockHeight: number) {
  const gap = getBlockGap(blockHeight)
  let x = 0
  const blocks: { line: ParsedLine; x: number; width: number }[] = []

  for (const line of lines) {
    const width = getLineIdBlockWidth(line.lineString, blockHeight)

    if (width === null) {
      return null
    }

    blocks.push({ line, x, width })
    x += width + gap
  }

  const last = blocks.at(-1)

  if (!last) {
    return null
  }

  return {
    blocks,
    blocksEndX: last.x + last.width,
  }
}

function nestLineIdBlockSvg(svg: string, x: number, y: number) {
  if (!svg.startsWith('<svg')) {
    return ''
  }

  return svg.replace('<svg', `<svg x="${x}" y="${y}"`)
}

/** evenodd：外矩形 − 内矩形，仅填充内侧边框带，不扩大外轮廓。 */
function whiteBorderMarkup(x: number, width: number, height: number, border: number) {
  const innerW = width - 2 * border
  const innerH = height - 2 * border

  return `<path fill="#fff" fill-rule="evenodd" d="M${x},0h${width}v${height}h${-width}zM${x + border},${border}h${innerW}v${innerH}h${-innerW}z"/>`
}

function formatEnLineLabel(
  lines: ParsedLine[],
  enX: number,
  latinFontFamily: string,
  cjkFontFamily: string,
) {
  const escapedLatin = escapeXml(latinFontFamily)
  const escapedCjk = escapeXml(cjkFontFamily)
  let inner = escapeXml(`${HANGING_SIGN_EN_LINE_PREFIX}${lines[0].lineString}`)

  for (let index = 1; index < lines.length; index += 1) {
    const following = lines[index].lineString
    const commaSpacing = commaLetterSpacingForFollowingLine(following)

    inner += `<tspan font-family="${escapedCjk}" letter-spacing="${commaSpacing}">,</tspan>${escapeXml(following)}`
  }

  return `<text x="${enX}" y="${EN_LABEL_LAYOUT.y}" font-size="${EN_LABEL_LAYOUT.fontSize}" font-family="${escapedLatin}" letter-spacing="${EN_LABEL_LAYOUT.letterSpacing}" fill="${LABEL_FILL}">${inner}</text>`
}

export function getHangingSignLineLabel2025Width(
  lineNumbers: Array<string | number>,
  height = HANGING_SIGN_LINE_LABEL_BASE_HEIGHT,
) {
  const parsed = parseLineNumbers(lineNumbers)

  if (!parsed) {
    return null
  }

  const layout = layoutBlocks(parsed, HANGING_SIGN_LINE_LABEL_BASE_HEIGHT)

  if (!layout) {
    return null
  }

  const baseWidth = layout.blocksEndX + TRAILING_WIDTH_AFTER_BLOCKS

  return (baseWidth / HANGING_SIGN_LINE_LABEL_BASE_HEIGHT) * height
}

export function generateHangingSignLineLabel2025Svg({
  cjkFontFamily = DEFAULT_HANGING_SIGN_CJK_FONT_FAMILY,
  colors,
  height = HANGING_SIGN_LINE_LABEL_BASE_HEIGHT,
  latinFontFamily = DEFAULT_HANGING_SIGN_LATIN_FONT_FAMILY,
  lineNumbers,
  whiteBorder = false,
}: HangingSignLineLabel2025Props) {
  const parsed = parseLineNumbers(lineNumbers)

  if (!parsed) {
    return ''
  }

  if (colors !== undefined && colors.length !== parsed.length) {
    return ''
  }

  const layout = layoutBlocks(parsed, HANGING_SIGN_LINE_LABEL_BASE_HEIGHT)

  if (!layout) {
    return ''
  }

  const baseWidth = layout.blocksEndX + TRAILING_WIDTH_AFTER_BLOCKS
  const width = (baseWidth / HANGING_SIGN_LINE_LABEL_BASE_HEIGHT) * height
  const zhX = layout.blocksEndX + ZH_X_AFTER_BLOCKS
  const enX = zhX + EN_X_AFTER_ZH
  const a = HANGING_SIGN_LINE_LABEL_BASE_HEIGHT
  const border = whiteBorder ? a * HANGING_SIGN_WHITE_BORDER_RATIO : 0

  const blockMarkup = layout.blocks
    .map(({ line, x, width: blockWidth }, index) => {
      const color = colors?.[index]
      const badge = generateLineIdBlock2025Svg({
        background: color?.background,
        foreground: color?.foreground,
        height: a,
        lineNumber: line.lineString,
      })
      const nested = nestLineIdBlockSvg(badge, x, 0)

      if (!whiteBorder) {
        return nested
      }

      return `${nested}${whiteBorderMarkup(x, blockWidth, a, border)}`
    })
    .join('')

  const zhText = `<text x="${zhX}" y="${ZH_LABEL_LAYOUT.y}" font-size="${ZH_LABEL_LAYOUT.fontSize}" font-family="${escapeXml(cjkFontFamily)}" fill="${LABEL_FILL}">${HANGING_SIGN_ZH_LABEL}</text>`
  const enText = formatEnLineLabel(parsed, enX, latinFontFamily, cjkFontFamily)

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${baseWidth} ${HANGING_SIGN_LINE_LABEL_BASE_HEIGHT}" xmlns="http://www.w3.org/2000/svg">${zhText}${enText}${blockMarkup}</svg>`
}
