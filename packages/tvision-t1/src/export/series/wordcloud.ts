import { SerieOption } from '../common';

interface WordCloudData {
  /**
   * name 文本内容
   */
  name: string;
  /**
   * value 值
   */
  value: number;
  /**
   * 自定义字体大小，默认根据value计算
   */
  fontSize?: number;
  /**
   * 自定义字体颜色
   */
  color?: string;
}

interface WordcloudSeries {
  /**
   * 数据源
   */
  data: WordCloudData[];
  /**
   * 是否需要开启自适应
   * @dafult false
   * 开启后，为了避免部分内容不能显示问题将会根据数据自动计算字体大小
   */
  openAdaptive?: boolean
  /**
   * 螺距，螺距越大，螺线越稀疏
   * @default 1
   */
  spiralDistance?: number
  /**
   * 字体大小范围
   */
  sizeRange?: [number, number]
  /**
   * 步长，步长越长，螺线上的位置点分布越稀疏
   * @default 0.1
   */
  radianStep?: number
  /**
   * 起始点与极坐标中心的距离
   * @default 0
   */
  initialDistance?: number
  /**
   * 是否需要每次从中心重新计算位置，开启后计算速度将变慢，谨慎使用
   * @default false
   */
  calculateFromCenter?: boolean

  /**
   * 是否开启单色词云
   * @default false
   */
  openSingleColor?: boolean
}

export type WordcloudSeriesOption = WordcloudSeries & SerieOption<'wordcloud'>;
