import { SerieOption } from '../common';

export type Hue = '' | 'cold';

interface FlameDataNode {
  /**
   * name 名称
   */
  name?: string;
  /**
   * value 值
   */
  value: number;
  /**
   * children数据
   */
  children?: FlameDataNode[];
  /**
   * 填充颜色，默认根据色调自动计算
   */
  fillColor?: string;
  /**
   * 字体颜色，默认根据色调自动计算
   */
  labelColor?: string;
}

interface FlameSeries {
  /**
   * 数据源
   */
  data?: FlameDataNode;
  /**
   * 火焰图色调，默认暖色调
   */
  hue?: Hue

  /**
   * 背景配置
   */
  backgroundStyle?: BackgroundStyle

  /**
   * 火焰图方块配置
   */
  itemStyle?: FlameItemStyle

  /**
   * 描述，绘制背景时搭配使用
   */
  descriptions?: Array<Description>
}

export interface BackgroundStyle{
  /**
   * 是否显示
   */
  show?: boolean
  /**
   * 起始色值
   */
  startColor?: string
  /**
   * 结尾色值
   */
  stopColor?: string
}

export interface FlameItemStyle{
  /**
   * 方块高度
   * @default 20
   */
  height?: number
  /**
   * 方块最小高度，方块自适应高度计算，最终计算结果不会超过height
   * @default 1
   */
  minHeight?: number
  /**
   * 方块间距大小
   * @default 1
   */
  padding?: number
  /**
   * 方块颜色
   * 优先级：series.data.fillColor > series.itemStyle.calcFillColor(data) > 随机默认颜色
   */
  calcFillColor?: (data: FlameRectData) => string
  /**
   * 方块文本颜色
   * 优先级：series.data.labelColor > series.itemStyle.calcLabelColor(data) > 随机默认颜色
   */
  calcLabelColor?: (data: FlameRectData, colorIndex: number) => string
}

export interface Description{
  /**
   * 是否显示
   */
  show?: boolean
  /**
   * 展示文本
   */
  text?: string
  /**
   * 文字颜色
   */
  color?: string
  /**
   * X偏移
   */
  transformX?: (width, height) => number
  /**
   * Y偏移
   */
  transformY?: (width, height) => number

  /**
   * 字体大小
   * @default 12
   */
  fontSize?: number
}

export interface FlameRectData {
  /**
   * name 名称
   */
  name: string
  /**
   * value 值
   */
  value: number
}

export type FlameSeriesOption = FlameSeries & SerieOption<'flame'>;
