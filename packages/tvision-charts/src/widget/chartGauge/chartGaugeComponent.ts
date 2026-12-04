/*
 * @Date: 2022-08-05 14:29:42
 * @LastEditTime: 2022-08-05 14:53:06
 * @FilePath: \tvision-t1\packages\tvision-charts\src\widget\chartGauge\chartGaugeConvertor.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Convertor } from '../../interface/convertor';
import { ChartGauge } from './chartGauge';
import Pipeline from '../../interface/pipeline';
import { get, isNum } from '../../utils/commonUtil';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';
import { ExtendParam } from '../../temp.interface';
import { ChartCore } from '../../chart-core';
import { validateRect } from '../../utils/drawUtil';

export class ChartGaugeComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.gauge.valueOf();
  public transformChart(chart: ChartCore) {
    const rect = chart.mainRender.getRect();
    if (!validateRect(rect)) {
      return;
    }
    chart.dataContainer.getPipelines().forEach((pipeline: any) => {
      if (pipeline instanceof ChartGauge) {
        pipeline?.setRect?.(rect);

        const center = pipeline.centerParam;
        pipeline.setCenterX(center[0]);
        pipeline.setCenterY(center[1]);
      }
    });
  }
  public createChart = (optionManager, seriesItem, eventHandler, extendParam: ExtendParam) => {
    const data = seriesItem.data?.[0] ? seriesItem.data[0] : {};
    const center = get(seriesItem, 'center', ['50%', '50%']);
    // 兜底值对齐 v2 be3ff283（80%/100% -> 85%/100%）。master 上 系列.radius 恒由
    // ChartGauge.defaultSerie 提供（合并优先级更高），这个兜底实际不触发，
    // 但保持两处一致，避免默认值打架。
    const radiuses = get(seriesItem, 'radius', ['85%', '100%']);
    const gauge = new ChartGauge(data.name, data.value, eventHandler, extendParam.chart);
    const array: Array<Pipeline> = [gauge];

    gauge.setCenterParam(center);
    gauge.setOptionManager(optionManager);
    gauge.setName(seriesItem.name);
    gauge.setTitle(data.name);
    // 主色取调色板第一色（对齐 v2 8d1ebbe7：替代写死的默认绿 #78BD6D）
    gauge.setColor(optionManager.getColorByIndex(0));
    if (isNum(data.value)) {
      gauge.setValue(data.value);
      array.push(gauge);
    }
    if (seriesItem.background) {
      gauge.setBgColor(seriesItem.background);
    }
    if (seriesItem.detail?.formatter) {
      // let newValue = seriesItem.detail.formatter(data.value);
      // if (isNum(newValue)) {
      //   gauge.setValue(newValue);
      // }
      gauge.setFormatter(seriesItem.detail.formatter);
    }
    if (seriesItem.detail) {
      gauge.setDetail(seriesItem.detail);
    }
    if (isNum(seriesItem.startAngle)) {
      gauge.setStartAngle(seriesItem.startAngle);
    }
    if (isNum(seriesItem.endAngle)) {
      gauge.setEndAngle(seriesItem.endAngle);
    }
    if (isNum(seriesItem.min)) {
      gauge.setMin(seriesItem.min);
    }
    if (isNum(seriesItem.max)) {
      gauge.setMax(seriesItem.max);
    }
    // 扇形
    if (radiuses instanceof Array) {
      if (radiuses.length > 1) {
        gauge.setRadiusInner(radiuses[0]);
        gauge.setRadiusOuter(radiuses[1]);
      } else {
        gauge.setRadiusOuter(radiuses[0]);
      }
    } else {
      gauge.setRadiusOuter(radiuses);
    }
    // 刻度线
    drawScaleline(seriesItem, gauge, optionManager);
    // 指标名
    if (seriesItem.title?.show === false) {
      gauge.setTitleDisplay(false);
    }
    if (seriesItem.title?.fontSize) {
      gauge.setTitleFontSize(seriesItem.title.fontSize);
    }
    if (seriesItem.title?.color) {
      gauge.setTitleColor(seriesItem.title.color);
    }
    // 值详情
    if (seriesItem.detail?.show === false) {
      gauge.setDetailDisplay(false);
    }
    if (seriesItem.detail?.unit) {
      gauge.setUnit(seriesItem.detail.unit);
    }
    return array;
  };
}
/**
 *
 * @param 系列 数据项
 * @param gauge  仪表盘对象
 * @param optionManager  配置管理器
 */
function drawScaleline(seriesItem: any, gauge: ChartGauge, optionManager: any) {
  if (seriesItem.axisLine?.lineStyle?.color) {
    const color = seriesItem.axisLine.lineStyle.color instanceof Array
      ? seriesItem.axisLine.lineStyle.color
      : [seriesItem.axisLine.lineStyle.color];
    gauge.setColors(color);
  } else {
    gauge.setColors([optionManager.getColorByIndex(0)]);
  }
  if (seriesItem.axisLine?.width) {
    gauge.setLineWidth(seriesItem.axisLine.width);
  }
  if (seriesItem.axisLine?.gapWidth) {
    gauge.setLineGap(seriesItem.axisLine.gapWidth);
  }
  if (seriesItem.axisLine?.show === false) {
    gauge.setLineDisplay(false);
  }
  // 刻度值
  if (seriesItem.axisLabel) {
    gauge.setAxisLabel(seriesItem.axisLabel);
  }
  if (seriesItem.thresholds) {
    gauge.setThresholds(seriesItem.thresholds);
  }
}

