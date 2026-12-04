import { Convertor } from '../../interface/convertor';
import { get, isNum, assign, formatLabel, set } from '../../utils/commonUtil';
import ChartPieGroup from './chartPieGroup';
import { ChartPie } from './chartPie';
import Pipeline from '../../interface/pipeline';
import { OptionManager } from '../../option/optionManager';
import ClickEventControl from '../../event/ClickEventControl';
import ClickHandler from './ClickHandler';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import { ChartCore } from '../../chart-core';
import { validateRect } from '../../utils/drawUtil';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';

export class ChartPieComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.pie.valueOf();
  public transformChart(chart: ChartCore) {
    const rect = chart.mainRender.getRect();
    if (!validateRect(rect)) {
      return;
    }
    chart.dataContainer.getPipelines().forEach((pipeline: any) => {
      if (pipeline instanceof ChartPieGroup) {
        pipeline?.setRect?.(rect);
        const center = pipeline.centerParam;
        pipeline.setCenterX(center[0]);
        pipeline.setCenterY(center[1]);
        pipeline.buildLabels();
      }
    });
  }
  public createChart = (optionManager: OptionManager, seriesItem, eventHandler, extendParam) => {
    ClickEventControl.registerHandler('pie', new ClickHandler());
    TooltipControl.registerHandler('pie', new TooltipHandler());
    let lastIndex = get(extendParam, 'lastIndex', 0);
    const pieGroup = new ChartPieGroup(eventHandler, extendParam.chart);
    const center = get(seriesItem, 'center', ['50%', '50%']);
    const radiuses = get(seriesItem, 'radius', ['0%', '100%']);
    // 动画默认关闭（对齐 v2 6d3c936d feat: 默认关闭动画效果）
    const animation = get(seriesItem, 'animation', false);
    const labelLayout = get(seriesItem, 'label.layout');
    const labelLine = get(seriesItem, 'labelLine');
    const showLabel = get(seriesItem, 'label.show', true);
    const itemStyle = get(seriesItem, 'itemStyle');
    const roseType = get(seriesItem, 'roseType');
    const scaleSize = get(seriesItem, 'scaleSize', null);
    const autoMerge = get(seriesItem, 'autoMerge', false);

    const array: Array<Pipeline> = [pieGroup];
    pieGroup.setCenterParam(center);
    pieGroup.setOptionManager(optionManager);
    pieGroup.setLabelLayout(labelLayout);
    pieGroup.setLabelShow(showLabel);
    pieGroup.setItemStyle(itemStyle);
    pieGroup.setRoseType(roseType);
    const oldLabelLineStyle = pieGroup.getLabelLine();
    const newLabelLineStyle = assign(oldLabelLineStyle, labelLine);
    if (!showLabel) {
      // NOTE: 如果不展示标签，则强制不展示标签连线
      set(newLabelLineStyle, 'normal.show', false);
    }
    pieGroup.setLabelLineStyle(newLabelLineStyle);
    if (radiuses instanceof Array) {
      if (radiuses.length > 1) {
        pieGroup.setRadiusInner(radiuses[0]);
        pieGroup.setRadiusOuter(radiuses[1]);
      } else {
        pieGroup.setRadiusOuter(radiuses[0]);
      }
    } else {
      pieGroup.setRadiusOuter(radiuses);
    }
    let data = [...(seriesItem.data || [])]; // 重新赋值，保留用户原始数据
    const children: Array<ChartPie> = [];
    let dataIndex = 0;
    // 需要合并处理的占比标准，限制在(0, 50)区间内，否则没有意义
    // 历史背景：v2.0 (0848ba26) 的写法是 `if (autoMerge && data.length)`。master 分包重构
    // （Convertor→Component 改写）时丢了 `&& data.length` 守卫：空数据 + autoMerge 时
    // mergePieData 的 `for (let i = length - 1; i; i--)` 在 length=0 下 i=-1 为真值，
    // `copiedData[-1].value` 必抛 `Cannot read properties of undefined (reading 'value')`。
    // 这里按 v2 恢复守卫，空数据直接走下方的占位饼分支（这正是 pie-dark demo 的场景）。
    if (autoMerge && data.length) {
      const mergeItemName = get(seriesItem, 'mergeItemName', '其他'); // 合并项目的标题文字
      let autoMergePercent = get(seriesItem, 'autoMergePercent', 1); // 自动合并占比阈值
      autoMergePercent = autoMergePercent > 0 && autoMergePercent < 50 ? autoMergePercent : 1;
      data = mergePieData(data, autoMergePercent, mergeItemName);
    }

    data.forEach((item) => {
      if (isNum(item.value)) {
        const pieItem = new ChartPie(item.name, item.value, item);
        pieItem.setSeriesName(seriesItem.name);
        pieItem.setSeriesIndex(extendParam.seriesIndex);
        pieItem.setOptionManager(optionManager);
        pieItem.setDataIndex(dataIndex);
        pieItem.setScaleSize(scaleSize);
        pieItem.setColor(optionManager.getColorByIndex(lastIndex));
        pieItem.setSelected(item.selected, true);
        pieItem.setAnimation(animation);
        children.push(pieItem);
        array.push(pieItem);
      }
      dataIndex += 1;
      lastIndex += 1;
    });
    // 如果没有数据，展示一个灰色的样式
    if (data.length === 0) {
      const pieItem = new ChartPie('', -1, {});
      pieItem.setSeriesName('');
      pieItem.setSeriesIndex(extendParam.seriesIndex);
      pieItem.setOptionManager(optionManager);
      pieItem.setDataIndex(0);
      pieItem.setScaleSize(scaleSize);
      // 占位饼取主题/用户配置的 noDataColor，缺省浅灰 #DCDCDC。
      // 历史背景：这里原本是 `getTheme() === 'dark' ? '#2C2C2C' : '#DCDCDC'` 硬编码
      // （v2 0848ba26 引入），只能覆盖 'dark' 一个主题名，cloud.dark / tvision.dark /
      // cloud3.dark 都拿不到深色占位色。v2 9cdf05c9 改成读 option.noDataColor，
      // 由各主题自行声明，这里同步该改法。
      pieItem.setColor(optionManager.getOption()?.noDataColor || '#DCDCDC');
      pieItem.setAnimation(false);
      children.push(pieItem);
      array.push(pieItem);
      pieGroup.enabled = false;
    }
    pieGroup.addChildren(children);
    const labelParam = getLabelParam(seriesItem);
    pieGroup.setLabelPosition(labelParam.position);
    pieGroup.setLabelFontSize(labelParam.fontSize);
    const formatters = getLabelFormatters(seriesItem);
    if (formatters) {
      pieGroup.setHoverFormatter(get(formatters, 'hover'));
      pieGroup.setNormalFormatter(getLabelNewFormatters(seriesItem) || get(formatters, 'normal'));
    }
    pieGroup.setSeriesType('pie');
    pieGroup.setSeriesName(seriesItem.name);
    return array;
  };
}

function getLabelParam(seriesItem) {
  const size = get(seriesItem, 'label.emphasis.textStyle.fontSize', '12');
  const position = get(seriesItem, 'label.normal.position', 'center');
  const fontSize = parseInt(size, 10);
  return { fontSize, position };
}

function getLabelFormatters(series) {
  const formatter = get(series, 'label.formatters');
  return formatter;
}

function getLabelNewFormatters(series) {
  const formatter = get(series, 'label.formatter');
  const color = get(series, 'label.color');
  const fontSize = get(series, 'label.fontSize');
  if (typeof formatter === 'string') {
    return (param) => {
      const res = formatLabel(formatter, {
        $vars: ['name', 'seriesName', 'value', 'percent'],
        ...param,
      });
      return [
        {
          text: res,
          color,
          font: fontSize,
        },
      ];
    };
  }
  return formatter;
}

/**
 * 合并数据到一个扇区
 * @param data 用户数据
 * @param percent 合并占比阈值，小于等于该占比的数据会被合并
 * @param name 合并的集合名称
 * @returns
 */
function mergePieData(data: any[], percent: number, name: string) {
  const copiedData = [...data];
  // 从大到小
  copiedData.sort((a, b) => b.value - a.value);
  const mergedData = {
    name,
    value: 0,
    merged: [] as any[],
  };
  let startIndex = copiedData.length;
  // 合并小于设置占比的数据
  const total = copiedData.reduce((prev, cur) => prev + cur.value, 0);
  for (let i = copiedData.length - 1; i; i--) {
    const item = copiedData[i];
    const itemPercent = item.value / total * 100;
    if (itemPercent > percent) {
      break;
    }
    mergedData.value += item.value;
    mergedData.merged.unshift(item);
    startIndex = i;
  }
  // 需要合并的数据超过1个才处理
  if (mergedData.merged.length > 1) {
    copiedData.splice(startIndex, copiedData.length - startIndex + 1, mergedData);
  }
  return copiedData;
}
