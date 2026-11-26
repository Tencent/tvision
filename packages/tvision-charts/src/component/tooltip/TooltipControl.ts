import Point from '../../interface/point';
import { TooltipData } from './tooltip';

interface TooltipControlParams {
  handleTooltip: (point: Point, dataItems: TooltipData[]) => void;
  [key: string]: any;
}

export interface TooltipHandler {
  concert(pipeline: any): boolean;
  showTooltip(pipeline: any, params: TooltipControlParams): void;
  hideTooltip?: (pipeline: any, params: TooltipControlParams) => void;
}
/**
 * 处理各个图表类型的tooltip
 */
const TooltipControl = {
  /**
   * 在这里注册对应图表的tooltip的处理逻辑
   */
  handlers: {} as {
    [type: string]: TooltipHandler;
  },
  registerHandler(type, handler: TooltipHandler) {
    this.handlers[type] = handler;
  },

  /**
   * 取消hover是事件
   * @param pipelines pipeline列表
   * @param params 需要的参数
   */
  cancelConcert(pipelines, params: TooltipControlParams) {
    const keys = Object.keys(this.handlers) || [];
    keys.forEach((key) => {
      const handler = this.handlers[key];
      if (handler.concert(pipelines)) {
        handler.hideTooltip?.(pipelines, params);
      }
    });
    return false;
  },

  /**
   * 显示对应图表的tooltip
   * @param pipelines pipeline列表
   * @param params 需要的参数
   */
  concert(pipelines, params) {
    const keys = Object.keys(this.handlers) || [];
    keys.forEach((key) => {
      const handler = this.handlers[key];
      if (handler.concert(pipelines)) {
        handler.showTooltip(pipelines, params);
      }
    });
    return false;
  },
};
export default TooltipControl;
