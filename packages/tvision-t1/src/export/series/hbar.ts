/**
 * 磁盘分区Series配置
 */

import { SerieOption } from '../common';

interface HbarSeries {
  names: string[];
  maxData: number[];
}

export type HbarSeriesOption = HbarSeries & SerieOption<'HBar'>; // FIXME: 这里能不能改成小写
