// TODO: 文件待完善

import { SerieOption } from '../common';

interface SankeyData {
  name: string;
}

interface SankeyLinkNode {
  source: string;
  target: string;
  value: number;
}

interface SankeySeries {
  layout?: 'none'; // TODO: fill the type
  emphasis?: { // TODO: fill the type
    focus?: 'adjacency';
  };
  data: SankeyData[];
  links: SankeyLinkNode[];
}

export type SankeySeriesOption = SankeySeries & SerieOption<'sankey'>;
