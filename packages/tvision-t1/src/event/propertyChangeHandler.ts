import Pipeline from '../interface/pipeline';
import { Legend } from '../component/legend/Legend';
import TopoLink from '../widget/chartTopo/TopoLink';
import { type ChartCore } from '../chart-core';
import { handleStack } from '../utils/stackLineAndBar';
import { ChartTypeEnum } from '../utils/constant';

export default class PropertyChangeHandler {
  public chart: ChartCore;
  public constructor(chart) {
    this.chart = chart;
  }
  public handle(param) {
    if (param.source instanceof Pipeline) {
      const pipeline = param.source;
      if (param.type === 'zIndex') {
        this.chart.dataContainer.dirtyAll();
      }
      if (param.type === 'color' && this.chart.legend) {
        const color = pipeline.getColor();
        const name = pipeline.getName();
        this.chart.legend.updateColor(name, color);
        this.chart.legend.refresh();
      }
      const pipelines = this.chart.dataContainer.getPipelines();
      const lineBarTypes = [
        ChartTypeEnum.line,
        ChartTypeEnum.bar,
      ];
      if (param.type === 'visible' && lineBarTypes.includes(pipeline.getSeriesType())) {
        const stackId = pipeline.getStack();
        const stack: any = [];
        if (stackId) {
          pipelines.forEach((item) => {
            if (lineBarTypes.includes(item.getSeriesType())
            && item.getStack() === stackId && item.isVisible()) {
              stack.push(item);
            }
          });
          handleStack(stack);
        }
        this.chart.handleXAxisChange();
      }
      if (param.type === 'location') {
        if (param.source) {
          const element = param.source;
          this.chart.dataContainer.dirty(element);
          const bundleLinks = element.getBundleLinks();
          bundleLinks.forEach((id) => {
            const els = this.chart.dataContainer.getPipelineById(id);
            if (els instanceof TopoLink) {
              // fix me 需要优化
              if (els.fromNode === element || els.toNode === element) {
                this.chart.dataContainer.dirty(els);
              }
            }
          });
        }
      } else if (param.type === 'destroy') {
        const id = param.source?.id;
        const els = this.chart.dataContainer.getPipelineById(id);
        this.chart.dataContainer.moveElement([els]);
      } else {
        if (param.source) {
          this.chart.dataContainer.dirty(param.source);
        }
      }
    } else if (param.source instanceof Legend && param.type === 'visible') {
      const legend = param.source;
      legend.refresh();
      // this.chart.calculateLayout();
      // this.chart.transformChartLine();
      this.chart.transformChart();
      // FIXME 这里可以优化为局部刷新
    }
  }
}
