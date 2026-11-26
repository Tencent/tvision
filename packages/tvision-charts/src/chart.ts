import { ChartCore } from './chart-core';
import { ChartBarComponent } from './widget/chartBar/chartBarComponent';
import { ChartFlameComponent } from './widget/chartFlame/chartFlameComponent';
import { ChartFunnelComponent } from './widget/chartFunnel/chartFunnelComponent';
import { ChartGaugeComponent } from './widget/chartGauge/chartGaugeComponent';
import { ChartHBarComponent } from './widget/chartHBar/chartHBarComponent';
import { ChartHeatMapComponent } from './widget/chartHeatMap/chartHeatMapComponent';
import { ChartLineComponent } from './widget/chartLine/chartLineComponent';
import { ChartLiquidFillComponent } from './widget/chartLiquidFill/chartLiquidFillComponent';
import { ChartMapComponent } from './widget/chartMap/chartMapComponent';
import { ChartPieComponent } from './widget/chartPie/chartPieComponent';
import { ChartRadarComponent } from './widget/chartRadar/chartRadarComponent';
import { ChartSankeyComponent } from './widget/chartSankey/ChartSankeyComponent';
import { ChartScatterComponent } from './widget/chartScatter/chartScatterComponent';
import { ChartTreemapComponent } from './widget/chartTreemap/chartTreemapComponent';
import { ChartWordcloudComponent } from './widget/chartWordcloud/chartWordcloudComponent';
import { ChartWordcloudShapeComponent } from './widget/chartWordcloudShape/chartWordcloudShapeComponent';
import { SwimLaneComponent } from './widget/swimLane/swimLaneComponent';

export default class Chart extends ChartCore {
  constructor(options, theme) {
    super(options, theme);
    this.registerConvertClasses();
    this.buildConvertors();
  }
  public registerConvertClasses() {
    const convertorClassArray = [
      ChartLineComponent,
      ChartScatterComponent,
      ChartBarComponent,
      ChartHeatMapComponent,
      ChartPieComponent,
      ChartGaugeComponent,
      ChartLiquidFillComponent,
      ChartHBarComponent,
      ChartRadarComponent,
      SwimLaneComponent,
      ChartFunnelComponent,
      ChartSankeyComponent,
      ChartMapComponent,
      ChartFlameComponent,
      ChartWordcloudComponent,
      ChartWordcloudShapeComponent,
      ChartTreemapComponent,
    ];

    convertorClassArray.forEach((item) => {
      Chart.use(item);
    });
  }
}
