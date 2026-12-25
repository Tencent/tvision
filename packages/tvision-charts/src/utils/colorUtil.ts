import {
  BLUE_MAJOR, BLUE_1, BLUE_2, BLUE_3, BLUE_4, BLUE_5, BLUE_6, BLUE_7, BLUE_8, BLUE_9, BLUE_10,
  CYAN_MAJOR, CYAN_1, CYAN_2, CYAN_3, CYAN_4, CYAN_5, CYAN_6, CYAN_7, CYAN_8, CYAN_9, CYAN_10,
  GREEN_MAJOR, GREEN_1, GREEN_2, GREEN_3, GREEN_4, GREEN_5, GREEN_6, GREEN_7, GREEN_8, GREEN_9, GREEN_10,
  YELLOW_MAJOR, YELLOW_1, YELLOW_2, YELLOW_3, YELLOW_4, YELLOW_5, YELLOW_6, YELLOW_7, YELLOW_8, YELLOW_9, YELLOW_10,
  ORANGE_MAJOR, ORANGE_1, ORANGE_2, ORANGE_3, ORANGE_4, ORANGE_5, ORANGE_6, ORANGE_7, ORANGE_8, ORANGE_9, ORANGE_10,
  RED_MAJOR, RED_1, RED_2, RED_3, RED_4, RED_5, RED_6, RED_7, RED_8, RED_9, RED_10,
  PINK_MAJOR, PINK_1, PINK_2, PINK_3, PINK_4, PINK_5, PINK_6, PINK_7, PINK_8, PINK_9, PINK_10,
  PURPLE_MAJOR, PURPLE_1, PURPLE_2, PURPLE_3, PURPLE_4, PURPLE_5, PURPLE_6, PURPLE_7, PURPLE_8, PURPLE_9, PURPLE_10,
} from 'tvision-token/esm/light/base';

// 色彩工具代码
type RGBColor = [number, number, number];
type RGBAColor = [number, number, number, number];
/**
 * 将16进制值（形如 #ABC, #ABCD, #AABBCC, #AABBCCDD) 值转换为 [r, g, b, a] 格式
 * @param hex 待转换的16进制值
 * @returns 转换后的 [r, g, b, a] 数组
 */
function convertHexToRgba(hex: string): RGBAColor {
  const isValidHex = /^#([A-Fa-f0-9]{3,4}){1,2}$/.test(hex);
  if (isValidHex) {
    const chunkSize = Math.floor((hex.length - 1) / 3);
    const hexArr = hex.slice(1).match(new RegExp(`.{${chunkSize}}`, 'g'));
    return hexArr.map(v => parseInt(v.repeat(2 / v.length), 16)) as RGBAColor;
  }

  return [0, 0, 0, 0];
}
/**
 * 将16进制值（形如 #ABC, #ABCD, #AABBCC, #AABBCCDD) 值转换为 [r, g, b] 格式
 * @param hex 待转换的16进制值
 * @returns 转换后的 [r, g, b] 数组
 */
export function convertHexToRgb(hex: string): RGBColor {
  return convertHexToRgba(hex).slice(0, 3) as RGBColor;
}
/**
 * 计算W3定义的相对亮度值，值介于0~1之间，0对应黑色，1对应白色
 * see: https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 *
 * @param rgbColor rgb格式的待计算颜色 (分量值在0~255区间)
 * @param sRGB 输入颜色为sRGB（是否需要sRGB解码）
 *
 * @returns 亮度值
 */
export const getW3RelativeLuminance = (rgbColor: RGBColor, sRGB = true) => {
  // normalize channels to 0~1
  let normalized = rgbColor.map(channel => channel / 255);

  if (sRGB) {
    normalized = sRGBDecode(normalized as RGBColor, false);
  }

  return 0.2126 * normalized[0] + 0.7152 * normalized[1] + 0.0722 * normalized[2];
};

/**
 * 对 RGB 颜色数组进行 sRGB 解码，
 * 若参数scaled为true（默认值）则输入和返回的颜色分量值均为0~255区间
 * 否则为0～1区间
 *
 * @param rgbColor sRGB编码后的rgb颜色数组
 * @param scaled 颜色分量值是否已缩放到0~255区间（chroma.js 默认），否则为0～1区间
 *
 * @returns 解码后的线性RGB颜色数组
 */
export const sRGBDecode = (rgbColor: RGBColor, scaled = true) => rgbColor.map((channel) => {
  const encoded = scaled ? channel / 255 : channel;
  let linear: number;
  if (encoded <= 0.03928) {
    linear = encoded / 12.92;
  } else {
    // eslint-disable-next-line no-restricted-properties
    linear = Math.pow((encoded + 0.055) / 1.055, 2.4);
  }

  return scaled ? linear * 255 : linear;
});

const colorsArr = [
  [BLUE_MAJOR, BLUE_1, BLUE_2, BLUE_3, BLUE_4, BLUE_5, BLUE_6, BLUE_7, BLUE_8, BLUE_9, BLUE_10],
  [CYAN_MAJOR, CYAN_1, CYAN_2, CYAN_3, CYAN_4, CYAN_5, CYAN_6, CYAN_7, CYAN_8, CYAN_9, CYAN_10],
  [GREEN_MAJOR, GREEN_1, GREEN_2, GREEN_3, GREEN_4, GREEN_5, GREEN_6, GREEN_7, GREEN_8, GREEN_9, GREEN_10],
  [YELLOW_MAJOR, YELLOW_1, YELLOW_2, YELLOW_3, YELLOW_4, YELLOW_5, YELLOW_6, YELLOW_7, YELLOW_8, YELLOW_9, YELLOW_10],
  [ORANGE_MAJOR, ORANGE_1, ORANGE_2, ORANGE_3, ORANGE_4, ORANGE_5, ORANGE_6, ORANGE_7, ORANGE_8, ORANGE_9, ORANGE_10],
  [RED_MAJOR, RED_1, RED_2, RED_3, RED_4, RED_5, RED_6, RED_7, RED_8, RED_9, RED_10],
  [PINK_MAJOR, PINK_1, PINK_2, PINK_3, PINK_4, PINK_5, PINK_6, PINK_7, PINK_8, PINK_9, PINK_10],
  [PURPLE_MAJOR, PURPLE_1, PURPLE_2, PURPLE_3, PURPLE_4, PURPLE_5, PURPLE_6, PURPLE_7, PURPLE_8, PURPLE_9, PURPLE_10],
];

export const getColorByIndex = (index: number) => {
  const len = colorsArr.length;
  if (index > len - 1) {
    const index1 = index % len;

    return colorsArr[index1][0];
  }

  return colorsArr[index][0];
};

/**
 * 在指定色系内按排名取色：排名越靠前（数值越大）颜色越深
 * @param rank 矩形在同级中的排名，从 0 开始；超出档位数时停留在最浅的一档，负数或非有限数按 0 处理
 * @param majorColor 所属色系的主色；为空或未匹配到色系时使用蓝色系
 * @returns 色系中对应深浅的颜色
 */
export function getColorByRankInMajor(rank: number, majorColor: string) {
  const normalizedMajorColor = typeof majorColor === 'string' ? majorColor.toUpperCase() : '';
  let majorIndex = normalizedMajorColor
    ? colorsArr.findIndex(item => item.includes(normalizedMajorColor))
    : 0;
  if (majorIndex < 0) {
    majorIndex = 0;
  }
  // 下标 0 是主色，与色系中的一档重复，取色时跳过；从最深的一档到最浅的一档
  const shades = colorsArr[majorIndex].slice(1).reverse();
  const safeRank = Number.isFinite(rank) ? Math.max(Math.trunc(rank), 0) : 0;
  const index = Math.min(safeRank, shades.length - 1);

  return shades[index];
}

const WHITE = '#FFFFFF';
const BLACK = '#000000';

/**
 * 根据背景色的亮度选择对比度更高的文字颜色（黑或白）
 * @param backgroundColor 背景色，HEX 格式
 * @returns 文字颜色
 */
export function getContrastTextColor(backgroundColor: string) {
  const luminance = getW3RelativeLuminance(convertHexToRgb(backgroundColor));
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  const contrastWithBlack = (luminance + 0.05) / 0.05;

  return contrastWithWhite >= contrastWithBlack ? WHITE : BLACK;
}
