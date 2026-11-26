export const common = {
  BIG_FONT: '60px sans-serif',
  FONT: '14px/24px sans-serif',
  SMALL_FONT: '12px/24px sans-serif',
};

export function setCursorById(dom: HTMLElement, cursorStyle) {
  if (dom?.style) {
    // eslint-disable-next-line no-param-reassign
    dom.style.cursor = cursorStyle;
  }
}
/**
 * 颜色
 */
export const colorMap = {
  // 浅粉红
  LightPink: '#FFB6C1',
  // 粉红
  Pink: '#FFC0CB',
  // 深红
  Crimso: '#DC143C',
  // 淡紫色腮红
  LavenderBlush: '#FFF0F5',
  PaleVioletRed: '#DB7093',
  // 浅紫罗兰红色
  HotPink: '#FF69B4',
  // 深粉红
  DeepPink: '#FF1493',
  // 间紫罗兰色
  MediumVioletRed: '#C71585',
  Orchid: '#DA70D6',
  Thistle: '#D8BFD8',
  // 紫红色
  plum: '#DDA0DD',
  // 蓝紫色
  Violet: '#EE82EE',
  // 洋红
  Magenta: '#FF00FF',
  // 紫红色
  Fuchsia: '#FF00FF',
  // 深品红色
  DarkMagenta: '#8B008B',
  // 紫色
  Purple: '#800080',
  // 适中的兰花紫
  MediumOrchid: '#BA55D3',
  DarkVoilet: '#9400D3',
  DarkOrchid: '#9932CC',
  // 靛蓝
  Indigo: '#4B0082',
  BlueViolet: '#8A2BE2',
  // 中紫色
  MediumPurple: '#9370DB',
  // 中板岩蓝
  MediumSlateBlue: '#7B68EE',
  // 板岩蓝
  SlateBlue: '#6A5ACD',
  // 深色条纹蓝
  DarkSlateBlue: '#483D8B',
  // 淡紫色
  Lavender: '#E6E6FA',
  GhostWhite: '#F8F8FF',
  Blue: '#0000FF',
  MediumBlue: '#0000CD',
  // 午夜蓝
  MidnightBlue: '#191970',
  // 深蓝色
  DarkBlue: '#00008B',
  Navy: '#000080',
  // 宝蓝
  RoyalBlue: '#4169E1',
  // 矢车菊蓝
  CornflowerBlue: '#6495ED',
  // 亮钢蓝
  LightSteelBlue: '#B0C4DE',
  // 浅色条纹灰色
  LightSlateGray: '#778899',
  // 板条灰色
  SlateGray: '#708090',
  // 道奇蓝
  DoderBlue: '#1E90FF',
  AliceBlue: '#F0F8FF',
  // 钢蓝色
  SteelBlue: '#4682B4',
  LightSkyBlue: '#87CEFA',
  SkyBlue: '#87CEEB',
  DeepSkyBlue: '#00BFFF',
  LightBLue: '#ADD8E6',
  // 淡蓝色
  PowDerBlue: '#B0E0E6',
  // 军服蓝
  CadetBlue: '#5F9EA0',
  // 蔚蓝
  Azure: '#F0FFFF',
  // 淡青色
  LightCyan: '#E1FFFF',
  // 淡青色
  PaleTurquoise: '#AFEEEE',
  // 青色
  Cyan: '#00FFFF',
  Aqua: '#00FFFF',
  // 湖绿色
  DarkTurquoise: '#00CED1',
  // 深色条纹灰色
  DarkSlateGray: '#2F4F4F',
  DarkCyan: '#008B8B',
  // 青色
  Teal: '#008080',
  // 中绿宝石
  MediumTurquoise: '#48D1CC',
  // 浅海洋绿
  LightSeaGreen: '#20B2AA',
  // 绿松石
  Turquoise: '#40E0D0',
  Auqamarin: '#7FFFAA',
  MediumAquamarine: '#00FA9A',
  MediumSpringGreen: '#F5FFFA',
  MintCream: '#00FF7F',
  SpringGreen: '#3CB371',
  SeaGreen: '#2E8B57',
  Honeydew: '#F0FFF0',
  LightGreen: '#90EE90',
  // 苍白的绿色
  PaleGreen: '#98FB98',
  DarkSeaGreen: '#8FBC8F',
  // 酸橙绿
  LimeGreen: '#32CD32',
  // 酸橙
  Lime: '#00FF00',
  // 森林绿
  ForestGreen: '#228B22',
  Green: '#008000',
  DarkGreen: '#006400',
  // 淡黄绿色
  Chartreuse: '#7FFF00',
  // 草坪绿
  LawnGreen: '#7CFC00',
  GreenYellow: '#ADFF2F',
  // 橄榄土褐色
  OliveDrab: '#556B2F',
  // 米黄色的
  Beige: '#6B8E23',
  // 亮菊黄
  LightGoldenrodYellow: '#FAFAD2',
  // 乳白色
  Ivory: '#FFFFF0',
  LightYellow: '#FFFFE0',
  Yellow: '#FFFF00',
  // 橄榄绿
  Olive: '#808000',
  // 暗卡其色
  DarkKhaki: '#BDB76B',
  LemonChiffon: '#FFFACD',
  // 淡蓝色
  PaleGodenrod: '#EEE8AA',
  // 卡其色
  Khaki: '#F0E68C',
  Gold: '#FFD700',
  // 玉米色
  Cornislk: '#FFF8DC',
  GoldEnrod: '#DAA520',
  FloralWhite: '#FFFAF0',
  OldLace: '#FDF5E6',
  Wheat: '#F5DEB3',
  Moccasin: '#FFE4B5',
  Orange: '#FFA500',
  PapayaWhip: '#FFEFD5',
  BlanchedAlmond: '#FFEBCD',
  NavajoWhite: '#FFDEAD',
  AntiqueWhite: '#FAEBD7',
  // 棕褐色的
  Tan: '#D2B48C',
  BrulyWood: '#DEB887',
  Bisque: '#FFE4C4',
  // 深橙色
  DarkOrange: '#FF8C00',
  // 亚麻色
  Linen: '#FAF0E6',
  Peru: '#CD853F',
  PeachPuff: '#FFDAB9',
  SandyBrown: '#F4A460',
  Chocolate: '#D2691E',
  // 马鞍棕色
  SaddleBrown: '#8B4513',
  SeaShell: '#FFF5EE',
  Sienna: '#A0522D',
  LightSalmon: '#FFA07A',
  // 珊瑚色, 红色的,粉红的
  Coral: '#FF7F50',
  OrangeRed: '#FF4500',
  DarkSalmon: '#E9967A',
  Tomato: '	#FF6347',
  MistyRose: '#FFE4E1',
  // 浅橙色的,鲑肉粉红色
  Salmon: '#FA8072',
  Snow: '#FFFAFA',
  LightCoral: '#F08080',
  RosyBrown: '#BC8F8F',
  IndianRed: '#CD5C5C',
  // 印度红
  Red: '#FF0000',
  // 棕色
  Brown: '#A52A2A',
  // 火砖色
  FireBrick: '#B22222',
  DarkRed: '#8B0000',
  // 褐红色的
  Maroon: '#800000',
  White: '#FFFFFF',
  WhiteSmoke: '#F5F5F5',
  // 淡灰色
  Gainsboro: '#DCDCDC',
  LightGrey: '#D3D3D3',
  // 银
  Silver: '#C0C0C0',
  DarkGray: '#A9A9A9',
  // 灰色
  Gray: '#808080',
  DimGray: '#696969',
  Black: '#000000',
};

const COLOR_MAP = {};

// 颜色作为key，名称作为value
for (const key of Object.keys(colorMap)) {
  COLOR_MAP[key] = colorMap[key];
  COLOR_MAP[key.toLowerCase()] = colorMap[key].toLowerCase();
  COLOR_MAP[key.toUpperCase()] = colorMap[key];
}

export function transColor(key) {
  const k = key.toUpperCase();
  return COLOR_MAP[k];
}

/**
 * 格式化盒模型相关的值，统一处理成[number, number, number, number]
 * @param {number|number[]} value
 * @param {number} defaultValue
 */
export function formatBoxValue(value, defaultValue) {
  if (typeof value === 'number' && !isNaN(value)) {
    return [value, value, value, value];
  }
  if (Array.isArray(value)) {
    if (value.length === 1) {
      return [value[0], value[0], value[0], value[0]];
    }
    if (value.length === 2) {
      return [value[0], value[1], value[0], value[1]];
    }
    if (value.length === 3) {
      return [value[0], value[1], value[2], value[1]];
    }
    return value;
  }
  if (defaultValue) {
    return [defaultValue, defaultValue, defaultValue, defaultValue];
  }
  throw new TypeError('Unsupported type');
}
