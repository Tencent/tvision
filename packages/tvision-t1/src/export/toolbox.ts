/**
 * 工具栏配置，工具栏支持“缩放按钮”和“恢复按钮”
 */
export interface ToolboxOption {
  feature: {
    dataZoom?: {
      // 标题配置
      title?: {
        zoom: string;
        // 后退
        back: string;
      }
    };
  };
}
