export function createOptions (reversed = false) {
  const values = [820, 932, 901, 934, 600, 500, 700]
  return {
    animation: true,
    xAxis: { type: 'category', data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00'] },
    yAxis: { type: 'value' },
    series: [{ type: 'line', data: reversed ? values.reverse() : values }]
  }
}
