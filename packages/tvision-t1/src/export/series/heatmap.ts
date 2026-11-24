/**
 * 热力图 Series
 */

import { SerieOption } from '../common';

interface HeatMapSeries {
  data: number[];
}

export type HeatMapSeriesOption = HeatMapSeries & SerieOption<'heatMap'>;
