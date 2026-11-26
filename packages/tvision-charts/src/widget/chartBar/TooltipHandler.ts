import ChartBar from './chartBar';
import Animation from '../../animation/animation';
import { isInRect } from '../../utils/drawUtil';

export default class TooltipHandler {
  public markPointAnimation;

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartBar;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    // eslint-disable-next-line max-len
    const { point, handleTooltip, handleLineHoverData, coordinateControl, clearTopCanvasRect, drawMarkPoints } = params;

    let hasHoverSeries = '';
    pipelines.forEach((pipeline) => {
      if (pipeline instanceof ChartBar) {
        if (pipeline.getFocus() === 'series') {
          const { pointInfoList, seriesName } = pipeline;
          pointInfoList.forEach((pointInfo) => {
            const barRect = pointInfo.getAdditionalDataByKey('barRect');
            if (isInRect(barRect, point.x, point.y)) {
              hasHoverSeries = seriesName;
            }
          });
        }
      }
    });
    pipelines.forEach((pipeline) => {
      if (pipeline instanceof ChartBar) {
        const { seriesName } = pipeline;
        if (hasHoverSeries && seriesName !== hasHoverSeries) {
          pipeline.setIsHover(false);
        } else {
          pipeline.setIsHover(true);
        }
      }
    });

    const rect = coordinateControl?.getCoordinate()?.getCoordinateRect();
    if (!isInRect(rect, point.x, point.y)) {
      clearTopCanvasRect();
      return;
    }
    const data = handleLineHoverData(point.x, point.y, pipelines);
    const dataItems = [];
    dataItems.push(data);
    const millisecond = 100;
    // 结束动画
    this.markPointAnimation?.done?.(true);
    this.markPointAnimation = new Animation(millisecond, (timeFloat) => {
      const percent = timeFloat / millisecond;
      // this.clearTopCanvas();
      clearTopCanvasRect();
      // 解决 Error: Failed to execute 'arc' on 'CanvasRenderingContext2D': The radius provided is negative.
      if (percent >= 0) {
        drawMarkPoints(point.x, point.y, data, 4 * percent);
      }
    });
    this.markPointAnimation.run();
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public hideTooltip(pipelines, params) {
    if (this.markPointAnimation instanceof Animation) {
      this.markPointAnimation.cancel();
    }
    if (this.markPointAnimation) {
      this.markPointAnimation = null;
    }
  }
}
