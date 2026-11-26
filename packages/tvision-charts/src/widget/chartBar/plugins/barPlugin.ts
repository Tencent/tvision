import { ValueRange } from '../../../interface/ValueRange';

export default interface BarPlugin {
  // 获取tooltip
  getTooltip(param: any): string;
  // 获取自定义tooltip
  getCustomTooltip(): (any) => string;
  // 获取自定义tooltip
  setCustomTooltip(fun: (any) => string): void;
  // 获取取值范围
  getRange(param: any): ValueRange;
  // 绘制方法
  draw(ctx: CanvasRenderingContext2D, param: any): void;
}

