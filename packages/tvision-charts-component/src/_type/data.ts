export type ShapeType = 'line' | 'bar' | 'pie';

/**
 * 指定的数据点元信息
 */
export interface MetaData {
  /**
   * 数据值
   */
  value?: number;
  /**
   * 数据文本
   */
  valueText?: string;
  /**
   * 数据点颜色
   */
  color?: string;
  /**
   * 数据点标签文本
   */
  label?: string;
  /**
   * 系列名
   */
  serieName?: string;
  /**
   * 标题
   */
  title?: string;
  /**
   * 若作为占比，则为该数据点的占比值
   */
  percentage?: number;
  /**
   * 该行数据的值信息
   */
  row?: Data;
}

/**
 * 事件数据
 */
export interface EventData {
  /**
   * x 位置
   */
  x?: number;
  /**
   * y 位置
   */
  y?: number;
  /**
   * 分类数据
   */
  category?: string;
  /**
   * 该点的元信息
   */
  metaData?: MetaData[];
  /**
   * 索引
   */
  index?: number;
}

/**
 * 原始数据行
 */
export interface Data {
  [key: string]: any;
}

/**
 * 原始数据
 */
export type DataSource = Data[];

/**
 * 加工成行列式的数据节点
 */
export interface DataLeaf {
  /**
   * 原始值
   */
  value?: number;
  /**
   * 数据堆叠后的值
   */
  stackValue?: number;
  /**
   * 行名
   */
  category?: string;
  /**
   * 颜色名
   */
  colorName?: string;
  /**
   * 列名
   */
  serieName?: string;
  /**
   * 原始数据
   */
  origin?: Data;

  /**
   * 按分类的百分比
   */
  percent?: number;

  /**
   * 百分比堆叠后的值
   */
  stackPercent?: number;
}

/**
 * 图例数据
 */
export interface LegendData {
  /**
   * 图例文本
   */
  label?: string;
  /**
   * 图例颜色
   */
  color?: string;
  /**
   * 图例对应的字段名
   */
  key?: string;
  /**
   * 图例映射的数据系列类型，如折线、柱状图
   */
  type?: ShapeType;

  /**
   * 索引
   */
  index?: number;

  /**
   * 当前数据系列的数据
   */
  values?: DataLeaf[];
}
