import { ChartCore } from './chart-core';
import type { RadarManager } from './widget/chartRadar/radarManager';
import type SwimLaneManager from './widget/swimLane/swimLaneManager';

export interface ExtendParam {
  chart: ChartCore;
  radarManager: RadarManager;
  swimLaneManager: SwimLaneManager;
  parentDom: HTMLElement;
  seriesIndex?: number;
  index?: number;
}
