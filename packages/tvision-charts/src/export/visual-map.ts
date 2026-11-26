/* eslint-disable max-len */
/**
 * 分段型数据映射的区间配置。
 */
interface PiecewiseVisualMapItem {
  /**
   * 当前区间的左边界值。
   * `gt` 表示大于，也就是开区间，即不包含该数值。
   */
  gt?: number;
  /**
   * 当前区间的左边界值（闭区间）。
   * `gte` 表示大于或等于，即包含该数值。
   */
  gte?: number;
  /**
   * 当前区间的右边界值。
   * `lte` 表示小于或等于，也就是闭区间，即包含该数值。
   */
  lte?: number;
  /**
   * 当前区间的右边界值（开区间）。
   * `lt` 表示小于，即不包含该数值。
   */
  lt?: number;
  /**
   * 精确匹配的数据值。配置后该分段只对等于该值的数据生效，
   * 不再参与区间（gt/gte/lt/lte）匹配。
   *
   * **视觉载体限制（review §6-P1-1）**：
   * 精确值 piece 的 `color` 仅作用于**点标记（marker）**；
   * 不参与线段 stroke 的 LinearGradient 分色
   * ——与 ECharts `visualMap-piecewise` 的 `getVisualGradient` 行为一致，
   * 零宽区间 `[v, v]` 不进入渐变 color stop。
   *
   * 若需要让该值对应的**线段**也上色，请改用极小区间
   * （如 `{ gt: v - ε, lt: v + ε }`），或在点标记（`showSymbol: true`）上展示 piece 色。
   *
   * @example
   * ```js
   * // 精确值 piece：某点 value=50 时在 marker 上显示 piece 色（showSymbol 必须开启）
   * visualMap: {
   *   dimension: 1,
   *   pieces: [
   *     { value: 50, color: '#f00' },
   *     { lt: 50, color: '#2d8cf0' },
   *     { gt: 50, color: '#19be6b' },
   *   ],
   * }
   * ```
   */
  value?: number;
  /**
   * 当前区间标签名
   */
  label?: string;
  /**
   * 当前区间的数据颜色
   */
  color?: string;
  /**
   * hover 加粗高亮配置。仅当 `enable: true` 时，该区间对应的折线段在鼠标 hover 命中时加粗。
   * 加粗范围为命中段所在的「连续同区间段」，左右边界取折线与区间阈值线的精确交点。
   * @example
   * ```js
   * visualMap: {
   *   dimension: 1,
   *   pieces: [{ gt: 100, lte: 150, color: '#FC7D02', hoverBold: { enable: true, lineWidth: 4 } }]
   * }
   * ```
   */
  hoverBold?: {
    /**
     * 是否启用 hover 加粗。
     * @defaultValue false
     */
    enable: boolean;
    /**
     * 加粗后的线宽；不配置时默认为 `series.lineWidth * 2`。
     */
    lineWidth?: number;
  };
}

/** 分段型数据映射配置。 */
interface PiecewiseVisualMapOption {
  /**
   * 组件距离容器上边界的值。
   */
  top?: number;
  /**
   * 组件距离容器右边界的值。
   */
  right?: number;
  /**
   * 指定视觉映射取数据的哪个维度。
   * - `0`：第 0 维度（类目/x 轴索引）
   * - `1`：第 1 维度（y 轴数值）
   *
   * 不配置时按第 0 维度处理（对齐 v2 67d32a81 的默认值调整）。
   * @defaultValue 0
   * @example
   * ```js
   * visualMap: {
   *   dimension: 1,
   *   pieces: [{ gt: 15000, lte: 30000, color: 'red' }]
   * }
   * ```
   */
  dimension?: number;
  /**
   * 分段区间的配置。
   * @example
   * ```js
   * visualMap: {
   *  top: 50,
      right: 10,
      pieces: [
        {
          gt: 0,
          lte: 50,
          label: '<50',
          color: '#93CE07'
        }, {
          gt: 50,
          lte: 100,
          label: '<100',
          color: '#FBDB0F'
        }, {
          gt: 100,
          lte: 150,
          label: '<150',
          color: '#FC7D02'
        }
      ]
   * }
   * ```
   */
  pieces: PiecewiseVisualMapItem[];
  /**
   * 值域外（pieces 之间的空隙 gap 及值域两端外侧）区域的视觉配置。
   *
   * **作用范围**：
   * - 线段 stroke：未被任何 piece 覆盖的区段使用 `outOfRange.color`
   * - 点标记（marker）：未命中任何 piece 的数据点同样使用 `outOfRange.color`
   *   （review §6-P2-6 — 线/点视觉保持一致）
   *
   * 不配置时回退到系列原色（对齐 ECharts outOfRange 语义）。
   */
  outOfRange?: {
    /** 值域外区段的颜色 */
    color?: string;
  };
}

/**
 * 连续型视觉映射配置
 */
interface ContinuousVisualMapOption {
  /**
   * 整体区间的最小值
   */
  min: number;
  /**
   * 整体区间的最大值
   */
  max: number;
  /**
   * 整体区间两端的标签名。
   * 第一个为最大值标签，第二个为最小值标签。
   */
  text: string[];
  /**
   * 区间颜色配置。
   * 支持多个颜色，第一个为最小值颜色，最后一个为最大值颜色。可以根据配置的区间颜色自动划分精确到数据维度的颜色。
   */
  inRange: {
    color: string[];
  };
}

/**
 * 数据映射组件。
 * 这是一种帮助图表展示数据范围的可视化组件。它可以以颜色等视觉通道的形式呈现数据的分布情况，便于用户直观地观察数据的大小、变化趋势及密度等信息。
 *
 * 具体来说，visualMap 将数据的取值范围映射到可定义的视觉属性上，如颜色等，并绘制相应的图例，用户可以通过图例上的交互手段来控制数据的筛选和显示。比如，在地图上使用 visualMap 可以将省份的GDP值映射到不同的颜色上，数据越高的省份将呈现出深色，从而直观地体现出各省份GDP值的分布情况。
 *
 * `visualMap` 支持两种类型的展示，会自动根据传入的配置字段来进行区分：
 * - `PiecewiseVisualMap`，分段型数据映射
 * - `ContinuousVisualMap`，连续型数据映射
 *
 * 分段型 visualMap（PiecewiseVisualMap）可以将数据分成多个离散区域，每个区域对应一种颜色以及数据值的范围。分段型 visualMap 通常适用于以下场景：
 * - 数据值分布不均匀，需要在不同数据区间内使用不同的颜色表达。比如，在地图上展示不同城市的人口密度范围，使用分段型 visualMap 可以让用户更加直观地观察到人口密度的变化趋势，更好地理解不同区域之间的差异。
 * - 数据存在峰值或极端值，需要高亮区分。比如，在某个地区的房价中，存在少部分房价非常高的房屋，使用分段型 visualMap 可以将这些房屋在地图上标记出来，让用户更容易地寻找到相应的房源。
 * - 数据值的意义不同，需要分类标记。比如，在某个地区的餐厅评分中，4分以下表示较差，4~4.5分表示中等，4.5分以上表示较好，使用分段型 visualMap 可以为不同的评分段落设置不同的颜色，让用户更清晰地了解不同评分段落的含义。
 *
 * 简单来说，分段型 visualMap 组件可以为数据提供更加详尽的视觉呈现以及更好的分析功能，方便用户分辨、比较、分析数据，是数据可视化中非常重要的一种组件。
 *
 * 连续型 visualMap（ContinuousVisualMap）通常适用于以下场景：
 * - 数据值呈现连续变化，需要使用渐变的颜色或大小。例如，在地图上展示国家的人均 GDP 或者气温等连续的数值数据。
 * - 数据值分布在一个较大的范围内，并且需要关注不同值之间的变化趋势。例如，在股票市场中，需要通过不断变化的股票价格表示市场热度的高低。
 * - 数据值的变化频率较高，需要随时关注不同时间点的数据变化情况。例如，在展示运动员的心率变化过程时，可以使用连续型 visualMap 来呈现其心率变化的趋势。
 * - 想要强调相对数值的大小，连续型 visualMap 可以通过色阶的形式在颜色映射中体现数值差异。例如，在地图上展示各省市的人口增长率时，可以使用连续型 visualMap 来突出不同省市之间人口增长率的差异。
 *
 * 总之，连续型 visualMap 适用于数值型数据呈现，可以帮助用户更好地理解数据的数值大小及变化趋势等信息，是数据可视化中常用的一种组件。
 */
export type VisualMapOption = PiecewiseVisualMapOption | ContinuousVisualMapOption;
