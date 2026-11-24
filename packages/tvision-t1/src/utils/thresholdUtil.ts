import { convertToNum, isNum } from './commonUtil';

/**
 * 阈值分档。
 * 对齐 Grafana `FieldConfig.thresholds.steps`：阈值本身只是一组「带颜色的分档数值」。
 *
 * `value` 是**下界（含）**：数据值 `x >= value` 时命中本档。
 * 省略 `value`（或写 `null`）的档位是 **base 档**（Grafana 的 base step），
 * 它覆盖所有低于最小阈值的数据值，语义上就是「基础色」。
 */
export interface ThresholdStep {
  /**
   * 分档数值（下界，含）。
   * 省略或为 `null` 时表示 base 档；base 档只允许一个，重复的会被忽略。
   */
  value?: number | null;
  /** 命中该档位时使用的颜色 */
  color: string;
}

/**
 * base 档的哨兵值：小于任何数值，因此永远被命中，排序时永远排最前。
 */
const BASE_STEP_VALUE = -Infinity;

/**
 * 阈值取值模式。
 * - `absolute`  ：`steps.value` 为绝对数值（默认）
 * - `percentage`：`steps.value` 为相对数值轴域的百分比（0-100）
 *
 * ⚠️ `percentage` 的分母是**数值轴的实际轴域**（`valueAxis.getScaleInfo()` 的
 * `minSupport` / `maxSupport`），不是用户显式配置的 `min` / `max`。
 * 轴自动缩放时轴域由数据极值决定，因此**阈值位置会随数据漂移**。
 * 需要固定阈值时必须显式配置 `yAxis.min` / `yAxis.max`（横向柱状图则是 `xAxis.min` / `max`）。
 */
export type ThresholdMode = 'absolute' | 'percentage';

/**
 * 阈值渐变模式（Grafana `gradientMode` 的超集）。
 * - `none`  ：整根柱子使用命中的档位纯色
 * - `inside`：整张图共用一条色带，色带按数值轴域定位，柱子只作为「窗口」截取色带
 * - `bar`   ：色带压缩到每根柱子自身的 [0, value] 区间，每根柱子都完整展示一遍渐变
 */
export type ThresholdGradientMode = 'none' | 'inside' | 'bar';

/**
 * 阈值配置。
 * 阈值既是「带颜色的分档数值」，也携带自己的渲染策略（gradientMode）——
 * 三者合一后不存在「配了但不生效」的无效组合：不配 thresholds 就走系列色。
 */
/** 预置的无障碍纹理样式 */
export type ThresholdDecalStyle = 'diagonal' | 'backDiagonal' | 'cross' | 'dot';

/** 全部可用样式；`decal: true` 回落为第一项 */
export const THRESHOLD_DECAL_STYLES: ThresholdDecalStyle[] = [
  'diagonal', 'backDiagonal', 'cross', 'dot',
];

/** 归一化 decal：非法值 → 关闭，`true` → 默认样式，样式名 → 原样保留 */
export function resolveDecalStyle(value?: boolean | ThresholdDecalStyle): ThresholdDecalStyle | false {
  if (value === true) {
    return THRESHOLD_DECAL_STYLES[0];
  }
  if (typeof value === 'string' && THRESHOLD_DECAL_STYLES.indexOf(value) >= 0) {
    return value;
  }
  return false;
}

export interface ThresholdsOption {
  mode?: ThresholdMode;
  steps?: ThresholdStep[];
  gradientMode?: ThresholdGradientMode;
  /**
   * 无障碍纹理（decal）。所有柱子共用**同一种**图案，使颜色不再是唯一的区分手段。
   * `false` / 不传关闭；`true` 等价于默认样式 `'diagonal'`；也可直接传预置样式名。
   *
   * @defaultValue false
   */
  decal?: boolean | ThresholdDecalStyle;
}

/** 归一化后的阈值配置（已过滤非法项、去重、按 value 升序排列） */
export interface NormalizedThresholds {
  mode: ThresholdMode;
  steps: ThresholdStep[];
  gradientMode: ThresholdGradientMode;
  decal: ThresholdDecalStyle | false;
}

/** 数值轴域 [min, max] */
export type ValueDomain = [number, number];

/** 色带停靠点 */
export interface ThresholdColorStop {
  /** 0-1 的偏移 */
  offset: number;
  /** 停靠点颜色 */
  color: string;
}

/** 明显的注入字符：引号、尖括号、分号、花括号、反斜杠，以及 url( / expression( 等 */
const COLOR_UNSAFE_REG = /["'`<>;{}\\]|url\s*\(|expression\s*\(/i;
/** 无 DOM 环境（SSR / 单测）下的兜底：hex / 颜色函数 / 纯字母颜色名 */
const COLOR_FALLBACK_REG = /^(#[0-9a-f]{3,8}|[a-z]+|(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([\d\s.,%/+\-a-z]*\))$/i;
const colorValidCache = new Map<string, boolean>();
let colorProbeCtx: CanvasRenderingContext2D = null;

/**
 * 校验颜色字符串是否可用（Canvas 与 tooltip HTML 两端都能安全消费）。
 *
 * 对齐 MR !417 code-review 2.2：「非空字符串」不足以证明合法。
 * 分三层：①过滤注入字符；②用 Canvas 解析探测（赋值非法颜色会被忽略，保留旧值）；
 * ③无 DOM 环境时用正则兜底。`CSS.supports` 仅作预校验，不替代 Canvas 解析。
 * @param color 待校验颜色
 * @returns 是否合法
 */
export function isValidColor(color: unknown): color is string {
  if (typeof color !== 'string') {
    return false;
  }
  const c = color.trim();
  if (c.length === 0 || c.length > 128 || COLOR_UNSAFE_REG.test(c)) {
    return false;
  }
  if (colorValidCache.has(c)) {
    return colorValidCache.get(c);
  }
  let valid: boolean;
  try {
    if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && !CSS.supports('color', c)) {
      valid = false;
    } else if (typeof document !== 'undefined') {
      if (!colorProbeCtx) {
        colorProbeCtx = document.createElement('canvas').getContext('2d');
      }
      // 非法颜色赋值会被忽略 → 两次读回值不同；合法颜色两次读回一致
      colorProbeCtx.fillStyle = '#000000';
      colorProbeCtx.fillStyle = c;
      const first = colorProbeCtx.fillStyle;
      colorProbeCtx.fillStyle = '#ffffff';
      colorProbeCtx.fillStyle = c;
      valid = first === colorProbeCtx.fillStyle;
    } else {
      valid = COLOR_FALLBACK_REG.test(c);
    }
  } catch (e) {
    valid = false;
  }
  colorValidCache.set(c, valid);
  return valid;
}

function clamp01(value: number): number {
  if (!isNum(value)) {
    return 0;
  }
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * 归一化阈值配置：过滤非法分档、解析 base 档、**按 value 去重**、升序排列、解析渐变模式。
 *
 * 重复 `value` 采用「**后者覆盖前者**」而不是并列保留：
 * 并列会让两条渲染路径给出不同答案（命中取最后一个、色带却被拉开成相邻两档），
 * 命中顺序也就不再确定。
 *
 * @param option 用户配置的阈值
 * @returns 归一化结果，配置无效时返回 null
 */
export function normalizeThresholds(option: ThresholdsOption): NormalizedThresholds {
  if (!option || !Array.isArray(option.steps)) {
    return null;
  }
  // value -> color，重复 value 后者覆盖前者
  const byValue = new Map<number, string>();
  option.steps.forEach((step) => {
    if (!step || !isValidColor(step.color)) {
      return;
    }
    const color = step.color.trim();
    // 对齐 MR !417 code-review 2.2：仅「省略 / null」表示 base 档，
    // 非法值（非法字符串、NaN、布尔、±Infinity）整档过滤，不能退化成 base，
    // 更不能覆盖内部 -Infinity 哨兵
    if (step.value === undefined || step.value === null) {
      // base 档：只允许一个，多余的忽略
      if (byValue.has(BASE_STEP_VALUE)) {
        return;
      }
      byValue.set(BASE_STEP_VALUE, color);
      return;
    }
    const num = isNum(step.value) ? convertToNum(step.value, NaN) : NaN;
    if (!isFinite(num)) {
      return;
    }
    byValue.set(num, color);
  });
  if (byValue.size === 0) {
    return null;
  }
  const steps: ThresholdStep[] = Array.from(byValue.entries())
    .map(([value, color]) => ({ value, color }))
    .sort((a, b) => a.value - b.value);
  const { gradientMode } = option;
  return {
    mode: option.mode === 'percentage' ? 'percentage' : 'absolute',
    steps,
    gradientMode: gradientMode === 'inside' || gradientMode === 'bar' ? gradientMode : 'none',
    decal: resolveDecalStyle(option.decal),
  };
}

/**
 * 1a. 阈值命中：解析数值落在哪个档位，返回该档位的**下标**。
 *
 * 规则：`value` 是下界（含），取「最大的、且 `value <= x` 的那一档」。
 * - 配置了 base 档时，低于最小阈值的数值命中 base 档；
 * - 未配置 base 档时，**最小档自动兼作 base**（与 Canvas 渐变在首个 stop 之前的取色规则一致），
 *   因此下标 0 一定是兜底档，永远不会返回 -1。
 *
 * 这个函数是「颜色解析」的唯一入口：取色、无障碍纹理（decal）选哪种图案都基于它，
 * 保证柱子 / 图例 / tooltip 三者不会各走一套。
 *
 * @param value 数据值
 * @param thresholds 归一化阈值
 * @param domain 数值轴域
 * @returns 命中的档位下标，无法命中时返回 -1
 */
export function resolveThresholdIndex(
  value: number,
  thresholds: NormalizedThresholds,
  domain: ValueDomain,
): number {
  if (!thresholds || thresholds.steps.length === 0 || !isNum(value)) {
    return -1;
  }
  const [min, max] = domain;
  let x = value;
  if (thresholds.mode === 'percentage' && isNum(min) && isNum(max) && max !== min) {
    x = ((value - min) / (max - min)) * 100;
  }
  let hit = 0;
  for (let i = 0; i < thresholds.steps.length; i++) {
    if (x >= thresholds.steps[i].value) {
      hit = i;
    } else {
      break;
    }
  }
  return hit;
}

/**
 * 1b. 阈值命中：解析数值落在哪个档位，返回该档位的颜色。
 * @param value 数据值
 * @param thresholds 归一化阈值
 * @param domain 数值轴域
 * @returns 命中的颜色，无法命中时返回 null
 */
export function resolveThresholdColor(
  value: number,
  thresholds: NormalizedThresholds,
  domain: ValueDomain,
): string {
  const index = resolveThresholdIndex(value, thresholds, domain);
  return index >= 0 ? thresholds.steps[index].color : null;
}

/**
 * 2. 生成色带停靠点（inside / bar 渐变模式的核心）。
 * 把阈值当作色带上的停靠点：`offset` = 阈值在数值轴域中的相对位置。
 * base 档（哨兵值 -Infinity）会被钳制到 offset 0，即色带起点。
 * @param thresholds 归一化阈值
 * @param domain 色带覆盖的数值区间
 * @returns 停靠点数组
 */
export function buildThresholdStops(
  thresholds: NormalizedThresholds,
  domain: ValueDomain,
): ThresholdColorStop[] {
  if (!thresholds) {
    return [];
  }
  const [min, max] = domain;
  const span = max - min;
  return thresholds.steps.map((step) => {
    let offset: number;
    if (thresholds.mode === 'percentage') {
      offset = step.value / 100;
    } else if (span === 0) {
      offset = step.value <= min ? 0 : 1;
    } else {
      offset = (step.value - min) / span;
    }
    return { offset: clamp01(offset), color: step.color };
  });
}

/**
 * 把停靠点写入 Canvas 渐变。
 * Canvas 要求 offset 落在 [0, 1]，因此这里做钳制；同时保证 offset 严格递增，
 * 避免多档位落在同一位置时被浏览器按插入顺序覆盖。
 * @param gradient Canvas 渐变对象
 * @param stops 停靠点
 * @returns 是否成功写入了至少一个停靠点
 */
export function applyThresholdStops(
  gradient: CanvasGradient,
  stops: ThresholdColorStop[],
): boolean {
  if (!gradient || !stops || stops.length === 0) {
    return false;
  }
  const MIN_GAP = 1e-4;
  let last = -1;
  let count = 0;
  try {
    for (let i = 0; i < stops.length; i++) {
      let offset = clamp01(stops[i].offset);
      if (offset <= last) {
        offset = last + MIN_GAP;
      }
      if (offset > 1) {
        break;
      }
      gradient.addColorStop(offset, stops[i].color);
      last = offset;
      count += 1;
    }
  } catch (e) {
    // 非法颜色会让 addColorStop 抛 SyntaxError：局部兜底，调用方退回纯色 / 系列色，
    // 不让异常中断整次 pipeline 绘制（对齐 MR !417 code-review 2.2）
    return false;
  }
  return count > 0;
}
