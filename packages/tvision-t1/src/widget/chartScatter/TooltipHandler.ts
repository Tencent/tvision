import ChartScatter from './chartScatter';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import { isInRect } from '../../utils/drawUtil';
import PointInfo from '../../interface/pointInfo';
import { distance } from '../../utils/vectorUtil';
import { quicklyFindInArray } from '../../utils/commonUtil';

/**
 * 双数值轴下按类目索引定位的系列没有类目名，xValue 为空。
 * 此时数据点画在 x = 索引 处，用索引兜底做轴标签，避免 tooltip 标题显示 undefined。
 */
function withIndexAsAxisLabel(lineData) {
  const items = lineData.items.map(item => ({
    ...item,
    axisValueLabel: item.axisValueLabel ?? item.dataIndex,
    name: item.name ?? item.dataIndex,
  }));
  return {
    ...lineData,
    items,
    title: lineData.title ?? items[0]?.axisValueLabel,
  };
}

export default class TooltipHandler {
  /**
   * 判断某个方法是否需要适配。
   * 与其他 handler 的 `pipelines[0]` 判定不同：只要图表里存在散点系列就由本 handler 接管，
   * 否则散点不在 series[0] 时命中散点也不会有 tooltip。
   * 折线 handler 会在存在散点系列时让位，保证同一时刻只有一个 handler 出 tooltip。
   * @param {*} pipelines 图表类型
   */
  public concert(pipelines) {
    // 注意：quicklyFindInArray 以「返回值不为 undefined」判定命中，回调不能返回 false
    return !!quicklyFindInArray(pipelines, (pipeline) => {
      if (pipeline instanceof ChartScatter) {
        return true;
      }
    });
  }

  /**
   * 显示tooltip。
   * 散点图按二维就近命中，多个系列同时命中时取距离鼠标最近的那个点。
   * @param {*} pipelines pipeline 列表
   * @param {*} params tooltip 的参数
   */
  public showTooltip(pipelines, params) {
    const { point, handleTooltip, coordinateControl, clearTopCanvasRect, isCancel, handleLineHoverData } = params;
    const rect = coordinateControl?.getCoordinateRegion?.();
    if (rect && !isInRect(rect, point.x, point.y)) {
      clearTopCanvasRect?.();
      return;
    }

    let nearest: { pipeline: ChartScatter; pointInfo: PointInfo; dist: number } | undefined;
    pipelines.forEach((pipeline) => {
      if (!(pipeline instanceof ChartScatter) || !pipeline.isVisible()) {
        return;
      }
      const pointInfo: PointInfo = pipeline.getPointInfo(point.x, point.y);
      if (!pointInfo) {
        return;
      }
      const dist = distance(point, pointInfo.getPoint());
      if (!nearest || dist < nearest.dist) {
        nearest = { pipeline, pointInfo, dist };
      }
    });

    if (isCancel) {
      clearTopCanvasRect?.();
      return;
    }

    // 没有命中散点时，把机会让给同图表中按类目索引取值的系列（折线、柱状）。
    // handleLineHoverData 只处理 line / bar，散点系列会被它跳过，不会重复出数据。
    if (!nearest) {
      const lineData = handleLineHoverData?.(point.x, point.y, pipelines);
      if (lineData?.items?.length > 0) {
        handleTooltip?.(point, [withIndexAsAxisLabel(lineData)]);
      } else {
        clearTopCanvasRect?.();
      }
      return;
    }

    const { pipeline, pointInfo } = nearest;
    const color = pipeline.getColor();
    const seriesType = pipeline.getSeriesType();
    const xValue = pointInfo.getXValue();
    const yValue = pointInfo.getYValue();
    const dataItem: GraphTooltipFormatterParam = {
      seriesType,
      seriesIndex: pipeline.getSeriesIndex(),
      seriesName: pipeline.getSeriesName(),
      dataIndex: pointInfo.getIndex(),
      name: xValue,
      // 保留完整数对，便于自定义 formatter 同时拿到 x 与 y
      data: [xValue, yValue],
      value: yValue,
      color,
      marker: getDefaultTooltipMarker({ seriesType, color }),
      axisValueLabel: xValue,
      chartLineId: pipeline.getId(),
    } as GraphTooltipFormatterParam;

    if (handleTooltip) {
      handleTooltip(point, [{ items: [dataItem], title: xValue }]);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public hideTooltip(pipelines, params) {
    params?.clearTopCanvasRect?.();
  }
}
