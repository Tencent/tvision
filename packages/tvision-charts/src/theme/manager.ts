import { clone } from '../utils/commonUtil';
import { BaseOption } from '../option/base';
import { RecursivePartial } from '../interface/common';
import * as presetThemes from './presets';

/** 定制图表基础配置 */
interface ChartOption extends RecursivePartial<BaseOption> {
  radar?: any;
  markLine?: any;
  visualMap?: any;
  toolbox?: any;
  series?: any;
}

/**
 * 主题配置
 */
export interface ThemeOption extends ChartOption {
  /**
   * 饼图无数据时占位圆环的颜色。
   * 由 chartPie 读取 `option.noDataColor` 消费（对齐 v2 9cdf05c9）。
   */
  noDataColor?: string;
  /**
   * 拓扑图节点相关配置。
   * 由 NetworkManager.createNode 读取 `option.node.textStyle` 设到节点 label 上
   * （对齐 v2 c7425648「topo图dark主题适配」：dark 主题的节点文字色）。
   * `node.style` 为节点主题色与填充色（对齐 v2 3e2170a9「topo 深色模式适配」）。
   */
  node?: {
    textStyle?: {
      color?: string;
      fontSize?: number;
    };
    style?: {
      color?: string;
      fillColor?: string;
    };
  };
  /**
   * 拓扑图链路（edge label）相关配置。
   * 由 NetworkManager 读取 `option.link.textStyle` 设到链路 label 上
   * （对齐 v2 68662598「支持定制label样式」：dark 主题的链路文字色）。
   */
  link?: {
    textStyle?: {
      color?: string;
      fontSize?: number;
    };
  };
  /**
   * 定义不同图表类型的默认series配置。
   * 如：
   * chartSeries: {
   *    bar: {
   *      // ...
   *    }
   * }
   */
  chartSeries?: {
    [chartType: string]: any;
  };
  /**
   * 定义不同图表类型的定制基础配置。
   * 如：
   * customs: {
   *    bar: {
   *      tooltip: {
   *        // ...
   *      },
   *    }
   * }
   */
  customs?: {
    [chartType: string]: ChartOption;
  };
};

/**
 * 主题管理类
 */
class ThemeManager {
  private themeMap = {};
  register(name: string, themeConfig: ThemeOption) {
    if (!name || !themeConfig) {
      return;
    }
    this.themeMap[name.toLowerCase()] = themeConfig;
  }
  getTheme(name: string) {
    if (!name) return null;
    const lowerName = name.toLowerCase();
    return this.themeMap[lowerName] ? clone(this.themeMap[lowerName]) : null;
  }
}

const themeManager = new ThemeManager();
if (typeof window !== 'undefined') {
  // 挂到全局便于调试；非浏览器环境（Node/SSR）下跳过
  // @ts-ignore
  window.themeManager = themeManager;
}

Object.values(presetThemes).forEach((themeConfig) => {
  themeManager.register(themeConfig.name, themeConfig.options);
});

export default themeManager;
