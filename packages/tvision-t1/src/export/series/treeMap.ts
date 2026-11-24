import {
//   LineStyle,
//   MultiLabelOption,
  SerieLabel,
//   SerieOption,
} from '../common';


export interface TreeMapSeries {
  type: 'treeMap';
  label?: SerieLabel;
  /**
     * 期望矩形长宽比率。布局计算时会尽量向这个比率靠近。
     * 默认为黄金比：0.5 * (1 + Math.sqrt(5))。
     * */
  squareRatio?: number;
  /**
     * 设置了 leafDepth 后，下钻（drill down）功能开启。drill down 功能即点击后才展示子层级。
     * leafDepth 表示『展示几层』，层次更深的节点则被隐藏起来。点击则可下钻看到层次更深的节点。
     * 例如，leafDepth 设置为 1，表示展示一层节点。
     * 默认没有开启 drill down（即 leafDepth 为 null 或 undefined）。
     */
  leafDepth?: number;
  // 当节点可以下钻时的提示符。只能是字符。
  drillDownIcon?: string;
  roam?: boolean | string;
  /**
     * 点击节点后的行为。可取值为：
     * false：节点点击无反应。
     * 'zoomToNode'：点击节点后缩放到节点。
     * 'link'：如果节点数据中有 link 点击节点后会进行超链接跳转。
     */
  nodeClick?: boolean | string;
  // 点击某个节点，会自动放大那个节点到合适的比例（节点占可视区域的面积比例），这个配置项就是这个比例。
  zoomToNodeRatio?: number;
  // treemap 中支持对数据其他维度进行视觉映射
  visualDimension?: number;
  /**
     * 当前层级的最小 value 值。如果不设置则自动统计。
     * 手动指定 visualMin、visualMax ，即手动控制了 visual mapping 的值域（当 colorMappingBy 为 'value' 时有意义）。
     */
  visualMin?: number;
  /**
     * 当前层级的最大 value 值。如果不设置则自动统计。
     * 手动指定 visualMin、visualMax ，即手动控制了 visual mapping 的值域（当 colorMappingBy 为 'value' 时有意义）。
     */
  visualMax?: number;
  // 表示同一层级节点，在颜色列表中（参见 color 属性）选择时，按照什么来选择。
  colorMappingBy?: string;
  /**
     * 如果某个节点的矩形的面积，小于这个数值（单位：px平方），这个节点就不显示。
     * 如果不加这个限制，很小的节点会影响显示效果。
     */
  visibleMin?: number;
  /**
     * 如果某个节点的矩形面积，小于这个数值（单位：px平方），则不显示这个节点的子节点。
     * 这能够在矩形面积不足够大时候，隐藏节点的细节。当用户用鼠标缩放节点时，如果面积大于此阈值，又会显示子节点。
     */
  childrenVisibleMin?: number;
  // upperLabel 用于显示矩形的父节点的标签。当 upperLabel.show 为 true 的时候，『显示父节点标签』功能开启。
  upperLabel?: SerieLabel;
  emphasis?:  {
    disabled?: boolean;
    /**
         * 在高亮图形时，是否淡出其它数据的图形已达到聚焦的效果。支持如下配置：
         * 'none' 不淡出其它图形，默认使用该配置。
         * 'self' 只聚焦（不淡出）当前高亮的数据的图形。
         * 'series' 聚焦当前高亮的数据所在的系列的所有图形。
         * 'ancestor' 聚焦所有祖先节点。
         * 'descendant' 聚焦所有子孙节点。
         */
    focus?: string;
    blurScope?: string;
    label?: SerieLabel;
    labelLine?: {
      show?: boolean;
      lineStyle?: {};
    };
    upperLabel?: SerieLabel;
    itemStyle?: {color?: string;}
  }
}
