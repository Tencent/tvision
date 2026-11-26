import React from 'react';
import BarDemo from './bar-demo';
import { LineDemo } from './line-demo';
import { FlameDemo } from './flame-demo';
import { FunnelDemo } from './Funnel-demo';
import { GaugeDemo } from './gauge-demo';
import { HBarDemo } from './hbar-demo';
import { HeatmapDemo } from './heatmap-demo';
import { PieDemo } from './pie-demo';
import { SankeyDemo } from './sankey-demo';
import { StatDemo } from './stat-demo';
import { StatSubtitleDemo } from './stat-subtitle-demo';
import { TopoDemo } from './topo-demo';
import { TreeMapDemo } from './treemap-demo';
import { LiquidDemo } from './liquid-fill-demo';
import { RadarDemo } from './radar-demo';
import { WordcloudDemo } from './wordcloud';
import { TooltipTitleFormatterDemo } from './tooltip-title-formatter-demo';


export default function Page() {
  return (<div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  }}>
    <BarDemo />
    <LineDemo />
    <FlameDemo />
    <FunnelDemo />
    <GaugeDemo />
    <HBarDemo />
    <HeatmapDemo />
    <PieDemo />
    <SankeyDemo />
    <StatDemo />
    <StatSubtitleDemo />
    <TopoDemo />
    <TreeMapDemo />
    <LiquidDemo />
    <RadarDemo />
    <WordcloudDemo />
    <TooltipTitleFormatterDemo />
  </div>);
}
