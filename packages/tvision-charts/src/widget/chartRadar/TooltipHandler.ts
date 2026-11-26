import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import { ChartRadar } from './chartRadar';
import Animation from '../../animation/animation';
import { SymbolPoint } from 'src/interface/symbolPoint';
import { Radar } from './radar';

export default class TooltipHandler {
  public markPointAnimation;
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartRadar;
  }
  /**
   * symbolPoint基本样式定义
   */
  public baseSymbolPointConfig(isDark: boolean) {
    return {
      arcConfig: {
        radius: 4,
        borderColor: '#fff',
        fillColor: '#fff',
      },
      textConfig: {
        color: isDark ? '#999' : '#000',
        needRotate: true,
        textDistance: 8,
      },
    };
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, handleTooltip, radarManager, drawSymbols, optionManager } = params;
    const symbolPoints: Array<SymbolPoint> = [];
    const isDark = optionManager.isDarkTheme();
    const { arcConfig, textConfig } = this.baseSymbolPointConfig(isDark);

    // 获取到两个雷达图的数据
    const mixedPipelineData = [];
    const indicators = pipelines[0]?.radarManager?.maps[0]?.radarPram?.indicator;
    indicators.forEach((item) => {
      const singleObj: { title: string; data: { label: string; value: number | string; }[]; } = {
        title: '',
        data: [],
      };
      singleObj.title = item.name;
      mixedPipelineData.push(singleObj);
    });
    // 遍历雷达获取多组数据 注入mixedPipelineData中
    pipelines.forEach((pipeline) => {
      const dataArray = pipeline.valueArray;
      mixedPipelineData.forEach((pipeData, pdIndex) => {
        pipeData.data.push({
          label: pipeline.name,
          value: dataArray[pdIndex],
        });
      });
    });
    pipelines.forEach((pipeline) => {
      const chartRadar: ChartRadar = pipeline as ChartRadar;
      const pointInfo = chartRadar.getPointInfo(point.x, point.y);
      const isSingleDimension = chartRadar.getDimensionType();
      const seriesType = chartRadar.getSeriesType();
      const data: any = { items: [], title: chartRadar.getName() };
      const radarIndex = chartRadar.getRadarIndex();
      const radar: Radar = radarManager.getRadar(radarIndex);
      const showHoverAxisLabel = radar?.getFromRadarPram?.('axisLabel.hover.show', true);
      const closeLine = chartRadar.closeLine;
      const axisInfo = chartRadar.getAxisInfo(point.x, point.y);
      if (axisInfo) {
        if (showHoverAxisLabel) {
          symbolPoints.push(...axisInfo.axisPoints.map(o => ({ ...o, type: 'text', textConfig: { ...textConfig, content: o.textContent, rotateAngle: o.textRotate } })));
        }
        symbolPoints.push({ ...closeLine[axisInfo.axis], type: 'arc', arcConfig: { ...arcConfig, borderColor: chartRadar.color } });
      }

      if (isSingleDimension) {
        for (let i = 0; i < pipelines.length; i++) {
          const color = pipelines[i].color;
          const dataItem: GraphTooltipFormatterParam = {
            label: mixedPipelineData[0].data[i].label,
            chartLineId: chartRadar.getId(),
            seriesIndex: chartRadar.getSeriesIndex(),
            seriesName: chartRadar.getSeriesName(),
            seriesType,
            dataIndex: chartRadar.getDataIndex(),
            name: chartRadar.getName(),
            value: mixedPipelineData[i].data[i].value,
            data: chartRadar.getData(),
            color,
            marker: getDefaultTooltipMarker({
              seriesType,
              color,
            }),
          };
          data.items.push(dataItem);
        }
        if (pointInfo) {
          symbolPoints.push(...closeLine.map(o => ({ ...o, type: 'arc', arcConfig: { ...arcConfig, borderColor: chartRadar.color } })));
          data.items.forEach((item: any, index) => {
            // eslint-disable-next-line no-param-reassign
            item.seriesName = mixedPipelineData[pointInfo.index].title;
            // eslint-disable-next-line no-param-reassign
            item.value = mixedPipelineData[pointInfo.index].data[index].value;
          });
          dataItems.push(data);
        }
      } else {
        if (pointInfo) {
          symbolPoints.push(...closeLine.map(o => ({ ...o, type: 'arc', arcConfig: { ...arcConfig, borderColor: chartRadar.color } })));
          if (radar) {
            const indicator = radar.getFromRadarPram('indicator', []);
            const valueArray = chartRadar.valueArray || [];
            for (let i = 0; i < indicator.length && i < valueArray.length; i++) {
              const item = indicator[i];
              const value = valueArray[i];
              if (value != null && item) {
                const color = chartRadar.getColor();
                const dataItem: GraphTooltipFormatterParam = {
                  label: item.name || item.text,
                  chartLineId: chartRadar.getId(),
                  seriesIndex: chartRadar.getSeriesIndex(),
                  seriesName: chartRadar.getSeriesName(),
                  seriesType,
                  dataIndex: chartRadar.getDataIndex(),
                  name: chartRadar.getName(),
                  value,
                  data: chartRadar.getData(),
                  color,
                  marker: getDefaultTooltipMarker({
                    seriesType,
                    color,
                  }),
                };
                data.items.push(dataItem);
              }
            }
            dataItems.push(data);
          }
        }
      }
    });

    if (symbolPoints?.length) {
      const miliSecond = 100;
      // 结束动画
      this.markPointAnimation?.done?.(true);
      this.markPointAnimation = new Animation(miliSecond, (timefloat) => {
        const percent = timefloat / miliSecond;
        // 解决 Error: Failed to execute 'arc' on 'CanvasRenderingContext2D': The radius provided is negative.
        if (percent >= 0) {
          drawSymbols(symbolPoints);
        }
      });
      this.markPointAnimation.run();
    }
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }
}
