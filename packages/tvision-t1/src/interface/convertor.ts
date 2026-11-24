/* eslint-disable @typescript-eslint/no-unused-vars */
import { ChartCore } from '../chart-core';
import Pipeline from './pipeline';

export interface Convertor {
  createChart: Function;
  handleForCreateChart?: Function;
  transformChart?: Function;
  beforeDraw?: Function;
  getHandleType?: Function;
  drawOneChart?: (param: { pipeline: Pipeline; canvasContext: CanvasRenderingContext2D, chart: any }) => void ;
  getId: () => string;
  afterUpdateOption: (chart: ChartCore) => void;
  afterSizeChange: (chart: ChartCore) => void;
  beforeDestroy: (chart: ChartCore) => void;
}
