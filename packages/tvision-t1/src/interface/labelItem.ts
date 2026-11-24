/**
 * LabelItem
 */
export interface LabelItem {
  // 字符串
  text: string;
  // 文本样式
  textStyle?: {
    fontStyle?: string;
    fontVariant?: string;
    fontWeight?: string;
    // 字体大小
    fontSize?: string;
    // 字体
    fontFamily?: string;
  },
  // 颜色
  color?: string;
}
