export function coordinateZoomReady(chart) {
  const pending = chart.eventHandler.batchEventMap;
  if (pending.coordinateChange || pending.xAxisChange) return false;
  return chart.dataContainer.getPipelines().every(pipeline => {
    const coordinate = chart.getCoordinateInfo(pipeline.getXAxisIndex(), pipeline.getYAxisIndex());
    return JSON.stringify(pipeline.getMatrix()) === JSON.stringify(coordinate.transformMatrix);
  });
}
