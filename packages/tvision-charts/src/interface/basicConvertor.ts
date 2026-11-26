/* eslint-disable @typescript-eslint/no-unused-vars */
import { IdManager } from '../utils/id-manager';
import { AnimationCore } from '../animation/animation';
import { getByPath, quicklyForEach } from '../utils/commonUtil';
import { Convertor } from './convertor';
import Pipeline from './pipeline';
import { ChartCore } from '../chart-core';

export default class BasicConvertor extends IdManager implements Convertor {
  // 创建图形实例
  public createChart = (...param: any) => {};
  // Convertor的类型
  public getHandleType: Function;
  // createChart处理后，handleForCreateChart可以被调用，用于创建额外的小图形
  public handleForCreateChart = (...param: any) => {};
  // 在draw方法前调用
  public beforeDraw = (...param: any) => {};
  // 绘制单一图形，临时
  public drawOneChart = (param: { pipeline: Pipeline; canvasContext: CanvasRenderingContext2D, chart: any }) => {
    if (param) {
      param.pipeline?.draw?.(param.canvasContext);
    }
  };
  public afterUpdateOption(chart: ChartCore) {}
  public afterSizeChange(chart: ChartCore) {}
  public beforeDestroy(chart: ChartCore) {}
}

export function transformWithCoordinate(chart: ChartCore, filterFun: (arr: Pipeline[]) => Pipeline[]) {
  const series = chart.optionManager.getFromOption('series') || [];
  const maps = {};
  quicklyForEach(series, (seriesItem) => {
    // 对series进行分组
    const xAxisIndex = seriesItem.xAxisIndex || 0;
    const yAxisIndex = seriesItem.yAxisIndex || 0;
    maps[xAxisIndex] = maps[xAxisIndex] || {};
    maps[xAxisIndex][yAxisIndex] = getByPath(maps, [xAxisIndex, yAxisIndex], []);
    const array = maps[xAxisIndex][yAxisIndex];
    array.push(seriesItem.data || []);
  });

  const pipelinesList = filterFun(chart.dataContainer.getPipelines());
  // const coordinate = chart.coordinateControl?.getCoordinate?.();
  const handleCoordinateInfo = (pipeline) => {
    if (!pipeline) {
      return;
    }
    const xAxisIndex = pipeline.getXAxisIndex();
    const yAxisIndex = pipeline.getYAxisIndex();

    // const arrays = maps[xAxisIndex][yAxisIndex];
    // let max = 0;
    // //  fix me, max的获取方式要修改
    // arrays.forEach((seriesItem) => {
    //   if (max < seriesItem.length) {
    //     max = seriesItem.length;
    //   }
    // });
    const coordinateInfo = chart.getCoordinateInfo(xAxisIndex, yAxisIndex);
    // fix me;
    pipeline.setMatrix(coordinateInfo.transformMatrix);
    // coordinate的刻度和折线的点有一对一的关系，coordinate刻度的显示范围有多少，折线的点的展示范围就有多少。
    pipeline.setIndexRange(coordinateInfo.startIndex, coordinateInfo.endIndex);
    pipeline.calculatePointInfo(coordinateInfo.rect, getByPath(coordinateInfo.rect, ['width']));
    if (pipeline.isAnimation()) {
      const animation = pipeline.buildAnimation();
      if (animation instanceof AnimationCore) {
        animation.setFinishCallback(() => {
          chart.animationManager?.removeAnimation?.(animation);
          animation.clear();
        });
        chart.animationManager?.addAnimation?.(animation);
      } else {
        if (chart.animationArray instanceof Array) {
          chart.animationArray.push(animation);
        }
      }
    }
  };

  pipelinesList.forEach((chartLine) => {
    handleCoordinateInfo(chartLine);
  });
}
