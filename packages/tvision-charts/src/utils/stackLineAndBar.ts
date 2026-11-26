import ChartLine from '../widget/chartLine/chartLine';
import { convertToNum, getMax, isFun, isNum, quicklyForEach } from './commonUtil';
import ChartBar from '../widget/chartBar/chartBar';

type GetRangeFun = (...arg) => any;

const getRangeFunFromChartLine = (chartLine): GetRangeFun => {
  const getRange = isFun(chartLine?.getPlugin) ? chartLine.getPlugin()?.getRange : undefined;
  return getRange;
};


// 按顺序，计算堆叠结果。第一条线保持不变，第二条线的值 + 第一条线的值
export function stackLineBar(chartLines) {
  if (!(chartLines instanceof Array)) {
    return;
  }

  const stackMap = {};

  chartLines.forEach((pipeline) => {
    if ((pipeline instanceof ChartLine || pipeline instanceof ChartBar)) {
      const stack = pipeline.getStack();
      if (stack) {
        stackMap[stack] = stackMap[stack] || [];
        stackMap[stack].push(pipeline);
      } else {
        handleStack([pipeline]);
      }
    }
  });
  for (const stack in stackMap) {
    const chartLines = stackMap[stack];
    handleStack(chartLines);
  }
}

export function handleStack(chartLines) {
  let  maxSize = 0;
  quicklyForEach(chartLines, (line) => {
    maxSize = getMax(line?.valueArray?.length, maxSize);
  });
  const nowValueObj: {positive: number[]; nagtive: number[], preIsNagtive: boolean[]} = {
    positive: new Array(maxSize),
    nagtive: new Array(maxSize),
    preIsNagtive: new Array(maxSize),
  };
  if (chartLines?.length > 1) {
    for (let i = 0; i < chartLines.length; i++) {
      const chartLine = chartLines[i];
      if (chartLine.isVisible()) {
        const { valueArray } = chartLine;
        const stackValueArray = new Array(valueArray?.length);
        for (let j = 0; j < valueArray.length; j++) {
          const newValue = convertToNum(valueArray[j]);
          if (isNum(newValue)) {
            if (newValue > 0) {
              // 正数堆叠
              const preValue = nowValueObj.positive[j] > 0 ? nowValueObj.positive[j] : 0;
              nowValueObj.positive[j] = preValue + newValue;
              stackValueArray[j] = nowValueObj.positive[j];
            } else if (newValue < 0) {
              // 负数堆叠
              const preValue = nowValueObj.nagtive[j] < 0 ? nowValueObj.nagtive[j] : 0;
              nowValueObj.nagtive[j] = preValue + newValue;
              stackValueArray[j] = nowValueObj.nagtive[j];
              nowValueObj.preIsNagtive[j] = true;
            } else {
              let preValue;
              if (nowValueObj.preIsNagtive[j]) {
                preValue = nowValueObj.nagtive[j];
              } else {
                preValue = nowValueObj.positive[j];
              }
              stackValueArray[j] = preValue || 0;
            }
          } else {
            // stackValueArray[j] = valueArray[j];
            let preValue;
            if (nowValueObj.preIsNagtive[j]) {
              preValue = nowValueObj.nagtive[j];
            } else {
              preValue = nowValueObj.positive[j];
            }
            stackValueArray[j] = preValue;
          }
        }
        chartLine.areas = { values: stackValueArray };
        const getRange = getRangeFunFromChartLine(chartLine);
        chartLine.valueRangeDataManage.calculate(stackValueArray, 200, null, getRange);
      }
    }
  } else if (chartLines.length === 1) {
    const chartLine = chartLines[0];
    const stackValueArray = chartLine?.valueArray || [];
    const getRange = getRangeFunFromChartLine(chartLine);
    chartLine.valueRangeDataManage.calculate(stackValueArray, 200, null, getRange);
    chartLine.areas = { values: stackValueArray };
  }
}
