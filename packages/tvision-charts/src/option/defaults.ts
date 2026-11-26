import { RecursivePartial } from '../interface/common';
import { SerieLike } from '../export/common';
import { clone } from '../utils/commonUtil';
import { BaseOption } from './base';

/**
 * 图表类型
 * line 折线图 ｜ bar 柱状图｜ pie 饼图｜ map 地图｜ funnel 漏斗图 ｜ gauge 仪表盘
 * heatMap 热力图 ｜ liquidFill 水球图 ｜ radar 雷达图 ｜ sankey 桑基图
 * flame 火焰图 ｜ wordcloud 词云
 */
type ChartType = string;
/**
 * 某个图表类型对应的系列默认配置
 */
type SeriesDefaults = SerieLike;
/**
 * 某个图表类型关于公共组件对应的定制化默认配置
 */
type CustomDefaults = RecursivePartial<BaseOption>;

/** 是否为可注册的图表类 */
interface RegisterableClass {
  /** 图表类型 */
  readonly type: string;
  /** 默认系列配置 */
  readonly defaultSerie: any;
  /** 当前类型的定制化配置 */
  readonly customs: any;
}

/**
 * 默认配置管理
 */
class DefaultsManager {
  /** 系列默认值管理 */
  private series: {
    [chartType: ChartType]: SeriesDefaults;
  } = {};
  /** 定制化option配置的默认值管理 */
  private customs: {
    /**
     * line 折线图 ｜ bar 柱状图｜ pie 饼图｜ map 地图｜ funnel 漏斗图 ｜ gauge 仪表盘
     * heatMap 热力图 ｜ liquidFill 水球图 ｜ radar 雷达图 ｜ sankey 桑基图
     * flame 火焰图 ｜ wordcloud 词云
     */
    [chartType: ChartType]: CustomDefaults;
  } = {};

  register(ChartCtor: RegisterableClass) {
    const { type, defaultSerie: defaultSeriesItem, customs } = ChartCtor;
    if (!type) return;
    this.setSerieDefaults(type, defaultSeriesItem || {});
    this.setCustomDefaults(type, customs || {});
    // if (process.env.NODE_ENV === 'development') {
    //   console.log('[DefaultsManager]注册默认配置', ChartCtor.type);
    // }
  }

  /** 设置图表类型对应的 系列 默认配置 */
  setSerieDefaults(chartType: ChartType, seriesDefaults: SeriesDefaults) {
    this.series[chartType.toLowerCase()] = seriesDefaults;
  }

  /** 获取图表类型对应的 系列 默认配置 */
  getSerieDefaults(chartType: ChartType) {
    if (!chartType) return {};
    const type = chartType.toLowerCase();
    if (this.series[type]) {
      return clone(this.series[type], true);
    }
    return {};
  }

  /** 设置图表类型对应的定制化配置 */
  setCustomDefaults(chartType: ChartType, customDefaults: CustomDefaults) {
    this.customs[chartType.toLowerCase()] = customDefaults;
  }

  /** 设置图表类型对应的option定制化配置 */
  getCustomDefaults(chartType: ChartType) {
    if (!chartType) return {};
    const type = chartType.toLowerCase();
    if (this.customs[type]) {
      return clone(this.customs[type], true);
    }
    return {};
  }
};

const defaultsManager = new DefaultsManager();

export default defaultsManager;
