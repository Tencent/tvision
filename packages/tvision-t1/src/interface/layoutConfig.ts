export interface LayoutConfig {
  // 宽
  width?: number | string;
  // 高
  height?: number | string;
  // 最大高度
  maxHeight?: number | string;
  // 最大宽度
  maxWidth?: number | string;
  // 高度的拉伸因子
  heightGrow?: number;
  // 宽度的拉伸因子
  widthGrow?: number;
  // 高度的收缩因子
  heightShrink?: number;
  // 宽度的收缩因子
  widthShrink?: number;
  // 定位类型： absolute 和 relative
  position?: string;
}

export type LayoutConfigItemNode = LayoutConfig & {
  name?: string;
  text?: string;
  style?: {
    color?: string;
    backgroundColor?: string;
  };
  direction?: 'vertical' | 'horizontal';
  horizontalAlign?: string;
  verticalAlign?: string;
  children?: LayoutConfigItemNode[];
};
