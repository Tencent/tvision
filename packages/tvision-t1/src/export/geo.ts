/**
 * 地图组件支持“缩放”和“拖拽画布”
 */
export interface GeoOption {
  /**
   * roam: 缩放、者移动
   */
  roam?: boolean | 'move' | 'scale';
  /**
   * 缩放范围
   */
  scaleLimit?: {
    min?:  number | string; // 倍数或百分数
    max?: number | string;
  };
  /**
   * 水平，垂直方向的移动范围
   */
  moveLimit?:  {
    horizontal?: number | string; // 倍数或百分数
    vertical?: number | string;
  };
}
