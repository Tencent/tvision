import { checkPoint, isNoneValue } from '../../utils/commonUtil';
import { ChartCore } from '../../chart-core';
import { getEventPosition } from '../EventHandler';

import { isInRect, validateRect } from '../../utils/drawUtil';
import { buildAndDrawPickedMarkForBackground } from '../../remark/background';

export function handleClickForChart(chart: ChartCore, event: MouseEvent) {
  const pos = getEventPosition(event);
  const coordinateRect = chart.coordinateControl.coordinate.getCoordinateRect();
  const isRightButtonClick = event?.button === 2;
  chart.clickIndex = undefined;

  if (validateRect(coordinateRect) && isInRect(coordinateRect, pos.x, pos.y)) {
    // 点击在坐标区域内
    chart.posClick = pos;
  } else if (isRightButtonClick) {
    // 右键
    chart.posClick = null;
  } else {
    chart.posClick = null;
  }
}

// function buildPickedMark({ x, y, matrix, valueAxis, categoryAxis, shadowStyle, clipRect }) {
//   const index = getIndexFromPos(x, y, matrix);
//   const scaleInfo = valueAxis?.getScaleInfo?.();
//   const maxIndex = categoryAxis.getFromAxisParam('data.length', 0) - 1;
//   if (scaleInfo?.maxSupport - scaleInfo?.minSupport > 0) {
//     const valueRange = { min: scaleInfo?.minSupport, max: scaleInfo?.maxSupport };
//     if (index >= 0 && index <= maxIndex) {
//       const pickMark = new PickedMark();
//       pickMark.setValueRange(valueRange);
//       pickMark.setVisible(true);
//       pickMark.setShadowStyle(shadowStyle);
//       pickMark.setIndex(index);
//       pickMark.setClipRect(clipRect);
//       pickMark.setMatrix(matrix);
//       pickMark.calculateLayout();
//       return pickMark;
//     }
//   }
// }

export function buildAndDrawPickedMark(ctx, chart) {
  const pos = chart.posClick;
  if (!checkPoint(pos)) {
    return;
  }
  const itemSelect = chart.optionManager.getFromOption('tooltip.itemSelect', false);
  if (!itemSelect) {
    return;
  }
  const shadowStyle = chart.optionManager.getFromOption('tooltip.axisPointer.clickStyle', {});
  const oldIndex = chart.optionManager.getFromOption('tooltip.dataIndex', chart.clickIndex);
  if (!checkPoint(pos) && isNoneValue(oldIndex)) {
    return;
  }
  buildAndDrawPickedMarkForBackground(ctx, chart, pos, shadowStyle, oldIndex);
}

