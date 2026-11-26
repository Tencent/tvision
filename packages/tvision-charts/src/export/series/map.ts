/**
 * 地图组件Series配置
 */

import { SerieOption  } from '../common';
interface MapSeries {
  /** 地图的类型，该类型来自注册地图数据的key */
  mapType: string,
  /** 自定义名称映射 */
  nameMap: {
    [key: string]: string;
  }
  /** 没有数据时，显示的默认值. 比如 defaultValue: '-' */
  defaultValue: string;
}


export type MapSeriesOption = MapSeries & SerieOption<'map'>;

