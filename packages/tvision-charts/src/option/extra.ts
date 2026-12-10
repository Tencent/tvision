/**
 * 图表非基础配置
 * 用户配置了才会合并
 */

import { MARKLINE_COLOR, MARKLINE_LABEL_COLOR, MARKLINE_WIDTH } from 'tvision-token';
import { DataZoomOption } from '../export/datazoom';
import { MarkLineOption } from '../export/mark-line';
import { ToolboxOption } from '../export/toolbox';


export interface ExtraOption {
  markLine: MarkLineOption;
  // markArea?: MarkAreaOption;
  dataZoom?: DataZoomOption;
  toolbox: ToolboxOption;
  // visualMap: VisualMapOption;
}

export const getDefaultMarkLine = (): MarkLineOption & { bubble: { fontColor: string } } => ({
  bubble: {
    fontColor: MARKLINE_LABEL_COLOR,
  },
  lineStyle: {
    normal: {
      color: MARKLINE_COLOR,
      width: MARKLINE_WIDTH,
      type: 'dashed',
      opacity: 1,
    },
  },
  symbol: 'circle',
});

export const getDefaultDataZoom = () => void 0;

export const getDefaultToolBox = (): ToolboxOption => ({
  feature: {
    dataZoom: {
      title: {
        zoom: '区域缩放(zoom)',
        back: '区域缩放还原(recover)',
      },
    },
  },
});

// const getDefaultVisualMap = () => ({});

export const getExtraOption = (): ExtraOption => ({
  markLine: getDefaultMarkLine(),
  // markArea: {},
  dataZoom: getDefaultDataZoom(),
  toolbox: getDefaultToolBox(),
});

export const EXTRA_OPTION_NAMES = [
  'markLine',
  'dataZoom',
  'toolbox',
  // 'visualMap',
];
