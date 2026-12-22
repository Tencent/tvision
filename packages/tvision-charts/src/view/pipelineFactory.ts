import Pipeline from '../interface/pipeline';
import { Convertor } from '../interface/convertor';


export function getPipelineInstance(convertorMap: Record<string, Convertor>, optionManager, eventHandler, extendParam) {
  const series = optionManager.getFromOption('series', []);
  const pipelines: any = [];
  let seriesIndex = 0;
  series.forEach((serie, index) => {
    if (!serie) {
      return;
    }
    const { type: serieType } = serie;
    // 绘制器按标准类型登记；未登记的类型再忽略大小写查找一次（如 'hBar' -> 'HBar'）
    const convertorType = convertorMap[serieType]
      ? serieType
      : Object.keys(convertorMap).find((key) => key.toLowerCase() === String(serieType).toLowerCase());

    const color = optionManager.getColorByIndex(seriesIndex);
    const commonParams = {
      ...extendParam,
      color,
      seriesIndex,
      series,
    };
    // 这里可能是单个pipeline对象，也可能是一个pipeline的数组
    const pipeline = convertorMap[convertorType]?.createChart?.(optionManager, serie, eventHandler, commonParams);
    if (pipeline instanceof Array) {
      pipeline.forEach((element) => {
        if (element instanceof Pipeline && pipelines.indexOf(element) < 0) {
          element.setSeriesType(convertorType || serieType);
          element.setSeriesName(serie.name || ''); // what's the default serie name
          element.setSeriesIndex(index);
          pipelines.push(element);
        }
      });
    } else if (pipeline instanceof Pipeline && pipelines.indexOf(pipeline) < 0) {
      pipeline.setSeriesType(convertorType || serieType);
      pipeline.setSeriesName(serie.name || '');
      pipeline.setSeriesIndex(index);
      pipelines.push(pipeline);
    }
    seriesIndex += 1;
  });
  return pipelines;
}
