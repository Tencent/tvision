import { equal } from '../../../utils/commonUtil';
import { ValueRange } from '../../../interface/ValueRange';
import { calculateRect, rectAddPaddings, validateRect } from '../../../utils/drawUtil';
import { pointMultiplyMatrix } from '../../../utils/matrixUtil';
import BarPlugin from './barPlugin';

/**
 * Retro LCD 柱状图插件配置接口
 */
export interface RetroLCDConfig {
  /**
   * 条纹高度（像素），如果不设置则自动等分
   * @default undefined (自动等分)
   */
  stripeHeight?: number;
  /**
   * 条纹间距（像素）
   * @default 2
   */
  stripeGap?: number;
  /**
   * 格子数量（仅在 stripeHeight 未设置时生效，用于等分）
   * @default undefined (自动计算)
   */
  stripeCount?: number;
  /**
   * 是否显示未填充的背景条纹
   * @default true
   */
  showBackground?: boolean;
  /**
   * 背景条纹颜色
   * @default 'rgba(128, 128, 128, 0.2)'
   */
  backgroundColor?: string;
  /**
   * 圆角半径
   * @default 2
   */
  borderRadius?: number;
  /**
   * 发光效果强度，0 表示关闭
   * @default 0
   */
  glowIntensity?: number;
  /**
   * 渐变模式：'none' | 'vertical' | 'horizontal'
   * @default 'none'
   */
  gradientMode?: 'none' | 'vertical' | 'horizontal';
}

/**
 * Retro LCD 柱状图插件
 * 实现类似 Grafana 的 Retro LCD 显示模式
 * 将柱子渲染为水平条纹分段样式，模拟老式 LCD 显示器效果
 */
export default class RetroLCDBarPlugin implements BarPlugin {
  // Retro LCD 模式配置
  private config: RetroLCDConfig = {
    stripeHeight: undefined,  // 默认自动等分
    stripeGap: 2,
    showBackground: true,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    borderRadius: 2,
    glowIntensity: 0,
    gradientMode: 'none',
  };

  // 用于计算最大高度的参考值（由外部设置）
  private maxHeight: number = 0;
  // 坐标轴最大值（用于自动计算最大高度）
  private axisMax: number = 0;
  // 是否为水平柱状图（由外部设置）
  private isHorizontal: boolean = false;

  // tooltip 方法
  tooltipFun = (param): string => {
    const value = (typeof param.data === 'object' && param.data !== null && 'value' in param.data) ? param.data.value : param.data;
    if (!equal(value, null)) {
      return value;
    }
  };

  /**
   * 设置 Retro LCD 配置
   * @param config Retro LCD 配置
   */
  setConfig(config: Partial<RetroLCDConfig>) {
    this.config = { ...this.config, ...config };
  }

  /**
   * 获取当前配置
   * @returns 当前配置
   */
  getConfig(): RetroLCDConfig {
    return { ...this.config };
  }

  /**
   * 设置最大高度参考值
   * @param height 最大高度
   */
  setMaxHeight(height: number) {
    this.maxHeight = height;
  }

  /**
   * 设置坐标轴最大值
   * @param max 最大值
   */
  setAxisMax(max: number) {
    this.axisMax = max;
  }

  /**
   * 设置是否为水平柱状图（对齐 v2 57445743「柱状图支持Retro LCD模式」：
   * 水平柱状图时条纹沿宽度方向垂直排列，由 chartBarComponent 按数值轴位置判定后注入）
   * @param horizontal 是否水平柱状图
   */
  setHorizontal(horizontal: boolean) {
    this.isHorizontal = horizontal;
  }

  /**
   * 获取是否为水平柱状图
   * @returns 是否水平柱状图
   */
  getHorizontal(): boolean {
    return this.isHorizontal;
  }

  /**
   * 获取自定义 tooltip
   * @returns tooltip 函数
   */
  getCustomTooltip(): (any: any) => string {
    return this.tooltipFun;
  }

  /**
   * 设置自定义 tooltip
   * @param fun tooltip 函数
   */
  setCustomTooltip(fun: (any: any) => string) {
    this.tooltipFun = fun;
  }

  /**
   * 获取取值范围
   * @param data 数据
   * @returns 值范围
   */
  getRange(data: any): ValueRange {
    const value = (typeof data === 'object' && data !== null && 'value' in data) ? data.value : data;
    return {
      max: value,
      min: value,
    };
  }

  /**
   * 获取 tooltip
   * @param param 参数
   * @returns tooltip 字符串
   */
  getTooltip(param: any): string {
    return this.tooltipFun(param);
  }

  /**
   * 绘制 Retro LCD 风格的柱状图
   * @param ctx Canvas 上下文
   * @param param 绘制参数
   */
  draw(ctx: CanvasRenderingContext2D, { data, index, matrix, offset, color, paddings }): void {
    const maxValue = (typeof data === 'object' && data !== null && 'value' in data) ? data.value : data;
    let point;
    let barBottomPoint;
    let rect;

    if (maxValue != null) {
      point = pointMultiplyMatrix({ x: index, y: maxValue }, matrix);
      barBottomPoint = pointMultiplyMatrix({ x: index, y: 0 }, matrix);
      rect = calculateRect([point, barBottomPoint]);

      if (validateRect(rect)) {
        rect.x = rect.x + offset.x;
        rect.y = rect.y + offset.y;
        rect = rectAddPaddings(rect, paddings);

        // 计算最大高度（坐标轴最大值对应的像素长度）
        let currentMaxHeight = this.maxHeight;
        if (currentMaxHeight <= 0 && this.axisMax > 0) {
          // 取「数据坐标 (0,0) → (0, axisMax)」这两个点变换后的 x/y 位移，取较大者。
          // 垂直柱状图时 y 方向是数值轴 → 取 y 位移；水平柱状图时 matrix 把 y 方向
          // 映射到屏幕 x 方向 → 取 x 位移。
          // 注意：不能像早期版本那样用 (axisMax, 0) 另算一个 x 位移 —— 那表示
          // 「第 axisMax 个类目、值为 0」的点，对垂直柱状图算出的是类目轴方向的距离，
          // 会让 effectiveMaxLength 严重失真（格子尺寸被放大、填充格数算成 0）
          // （对齐 v2 57445743）
          const p0 = pointMultiplyMatrix({ x: 0, y: 0 }, matrix);
          const pMax = pointMultiplyMatrix({ x: 0, y: this.axisMax }, matrix);
          const distX = Math.abs(pMax.x - p0.x);
          const distY = Math.abs(pMax.y - p0.y);
          currentMaxHeight = Math.max(distX, distY);
        }

        // 处理 color 参数：可能是字符串或数组（对齐 v2 57445743）
        let actualColor: string;
        if (Array.isArray(color)) {
          actualColor = color[index % color.length] || color[0];
        } else {
          actualColor = color;
        }

        this.drawRetroLCDBar(ctx, rect, actualColor, currentMaxHeight);
      }
    }
  }

  /**
   * 绘制 Retro LCD 风格的柱子
   * @param ctx Canvas 上下文
   * @param rect 柱子矩形区域
   * @param color 柱子颜色
   * @param maxHeight 最大高度/宽度（像素），对应坐标轴最大值
   */
  private drawRetroLCDBar(
    ctx: CanvasRenderingContext2D,
    rect: any,
    color: string,
    maxHeight: number,
  ): void {
    const {
      stripeHeight,
      stripeGap,
      stripeCount,
      showBackground,
      backgroundColor,
      borderRadius,
      glowIntensity,
      gradientMode,
    } = this.config;

    // 直接使用原始坐标，不做额外取整或内缩
    // 这样可以确保边缘的格子（如坐标轴首尾位置）能完整渲染
    const x = rect.x;
    const y = rect.y;
    const width = rect.width;
    const height = rect.height;

    // 判断是水平柱状图还是垂直柱状图
    // 水平柱状图：条纹是垂直排列的（沿宽度方向）
    // 垂直柱状图：条纹是水平排列的（沿高度方向）
    const isHorizontalBar = this.isHorizontal;

    // 对于水平柱状图，使用宽度；对于垂直柱状图，使用高度
    const barLength = isHorizontalBar ? width : height;
    const barThickness = isHorizontalBar ? height : width;

    // maxHeight 是坐标轴最大值对应的像素长度，这是背景条纹需要覆盖的完整区域
    // 使用 maxHeight 作为格子布局的基准，确保不超出坐标轴范围
    // 关键点：基准取自坐标轴最大值（对所有柱子一致），而不是当前柱子长度 ——
    // 否则每根柱子的格子总数会随自身高度变化，LCD 点阵就对不齐了
    // 如果 maxHeight 无效（<=0），则使用当前柱子长度作为后备
    const effectiveMaxLength = maxHeight > 0 ? maxHeight : barLength;

    // 计算条纹尺寸和数量
    let actualStripeSize: number;
    let maxStripeCount: number;

    if (stripeHeight !== undefined && stripeHeight > 0) {
      // 用户指定了条纹高度，使用固定值
      actualStripeSize = stripeHeight;
      // 计算能容纳的完整格子数量
      // n 个格子 + (n-1) 个间隙 <= effectiveMaxLength，即 n*(h+gap)-gap <= L
      // => n <= (L + gap) / (h + gap)，用 floor 确保不超出
      const totalStripeUnit = actualStripeSize + stripeGap;
      maxStripeCount = Math.floor((effectiveMaxLength + stripeGap) / totalStripeUnit);
      maxStripeCount = Math.max(maxStripeCount, 1);
    } else if (stripeCount !== undefined && stripeCount > 0) {
      // 用户指定了格子数量，自动计算条纹高度（等分）
      maxStripeCount = stripeCount;
      actualStripeSize = (effectiveMaxLength - (maxStripeCount - 1) * stripeGap) / maxStripeCount;
      actualStripeSize = Math.max(actualStripeSize, 1); // 至少1像素
    } else {
      // 默认行为：自动等分 —— 先用默认条纹高度 8 估算数量，再按数量重新等分填满
      const defaultStripeHeight = 8;
      const totalStripeUnit = defaultStripeHeight + stripeGap;
      const tempCount = Math.floor((effectiveMaxLength + stripeGap) / totalStripeUnit);
      maxStripeCount = Math.max(tempCount, 1);
      actualStripeSize = (effectiveMaxLength - (maxStripeCount - 1) * stripeGap) / maxStripeCount;
      actualStripeSize = Math.max(actualStripeSize, 1);
    }

    // 计算坐标轴 0 点的像素位置（所有格子的起始基准点）
    // 垂直柱状图：0 点在柱子底部 = rect.y + rect.height
    // 水平柱状图：0 点在柱子左边 = rect.x
    const axisZeroPos = isHorizontalBar ? x : (y + height);

    // 格子从坐标轴 0 点开始向上/右排列：i=0 在最底部/最左边
    // 计算当前数据应该填充多少个格子
    let filledStripeCount: number;
    if (effectiveMaxLength > 0) {
      const fillRatio = barLength / effectiveMaxLength;
      filledStripeCount = Math.round(fillRatio * maxStripeCount);
    } else {
      filledStripeCount = maxStripeCount;
    }
    filledStripeCount = Math.max(0, Math.min(filledStripeCount, maxStripeCount));

    ctx.save();

    // 绘制发光效果
    if (glowIntensity > 0) {
      ctx.shadowBlur = glowIntensity;
      ctx.shadowColor = color;
    }

    const totalStripeUnit = actualStripeSize + stripeGap;

    // 绘制背景条纹（未填充部分）
    if (showBackground) {
      for (let i = 0; i < maxStripeCount; i++) {
        if (isHorizontalBar) {
          // 水平柱状图：条纹从左到右排列
          const stripeX = axisZeroPos + i * totalStripeUnit;
          this.drawStripe(ctx, stripeX, y, actualStripeSize, barThickness, backgroundColor, borderRadius);
        } else {
          // 垂直柱状图：条纹从底到顶排列
          const stripeY = axisZeroPos - (i + 1) * actualStripeSize - i * stripeGap;
          this.drawStripe(ctx, x, stripeY, barThickness, actualStripeSize, backgroundColor, borderRadius);
        }
      }
    }

    // 绘制填充的条纹（从坐标轴 0 点开始填充）
    for (let i = 0; i < filledStripeCount; i++) {
      let stripeColor = color;

      // 应用渐变模式
      if (gradientMode === 'vertical') {
        const opacity = 0.5 + 0.5 * (i / Math.max(filledStripeCount, 1));
        stripeColor = this.setOpacity(color, opacity);
      } else if (gradientMode === 'horizontal') {
        stripeColor = color;
      }

      if (isHorizontalBar) {
        // 水平柱状图：从左向右填充
        const stripeX = axisZeroPos + i * totalStripeUnit;
        this.drawStripe(ctx, stripeX, y, actualStripeSize, barThickness, stripeColor, borderRadius);
      } else {
        // 垂直柱状图：从底向上填充
        const stripeY = axisZeroPos - (i + 1) * actualStripeSize - i * stripeGap;
        this.drawStripe(ctx, x, stripeY, barThickness, actualStripeSize, stripeColor, borderRadius);
      }
    }

    ctx.restore();
  }

  /**
   * 绘制单个条纹
   * @param ctx Canvas 上下文
   * @param x X 坐标
   * @param y Y 坐标
   * @param width 宽度
   * @param height 高度
   * @param color 颜色
   * @param borderRadius 圆角半径
   */
  private drawStripe(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    borderRadius: number,
  ): void {
    ctx.beginPath();

    if (borderRadius > 0 && borderRadius < Math.min(width / 2, height / 2)) {
      // 绘制圆角矩形
      this.roundRect(ctx, x, y, width, height, borderRadius);
    } else {
      // 绘制普通矩形
      ctx.rect(x, y, width, height);
    }

    ctx.fillStyle = color;
    ctx.fill();
  }

  /**
   * 绘制圆角矩形路径
   * @param ctx Canvas 上下文
   * @param x X 坐标
   * @param y Y 坐标
   * @param width 宽度
   * @param height 高度
   * @param radius 圆角半径
   */
  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ): void {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.arcTo(x + width, y, x + width, y + r, r);
    ctx.lineTo(x + width, y + height - r);
    ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
    ctx.lineTo(x + r, y + height);
    ctx.arcTo(x, y + height, x, y + height - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
  }

  /**
   * 设置颜色透明度
   * @param color 颜色 (hex 或 rgb/rgba)
   * @param opacity 透明度 (0-1)
   * @returns rgba 颜色字符串
   */
  private setOpacity(color: string, opacity: number): string {
    if (color.startsWith('#')) {
      const hex = color.replace('#', '');
      if (hex.length === 3) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      } if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
    } else if (color.startsWith('rgb')) {
      // 处理 rgb 或 rgba 格式
      const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
      if (match) {
        return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${opacity})`;
      }
    }
    return color;
  }
}
