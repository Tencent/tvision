import { get, merge } from 'lodash-es';

const FONT_FAMILY = 'Roboto,San Francisco,Helvetica Neue,Helvetica,Arial,PingFangSC-Light,Hiragina Sans GB,WenQuanYi Micro Hei,microsoft yahei ui,microsoft yahei,sans-serif';

export function addDefaultOption(props, isDoubleYAxis) {
  // 处理unit两种形式。1：单位数组，2：yAxis 对象{type: 'short', label: val}
  let yAxisUnits = new Array<any>();
  const unitArray = get(props, 'unit');
  if (unitArray && IsArray(unitArray)) {
    yAxisUnits = unitArray.map(val => ({
      type: 'short',
      label: val,
    }));
  } else {
    yAxisUnits = get(props, 'unit.yAxis');
    yAxisUnits = yAxisUnits instanceof Array ? yAxisUnits : [];
  }
  // tooltip 标题格式化函数，用于时间序列等场景（如把秒级时间戳格式化为可读时间）。
  // 这里直接从 props 读取而不是取 params[0].titleFormatter，
  // 是为了让组件内置的默认 formatter 不依赖核心包的透传行为，任何 tooltip 通路下都生效。
  const titleFormatter = get(props, 'tooltip.titleFormatter');
  const tableBegin = `<table style='${FONT_FAMILY}'><tbody>`;
  const tableEnd = '</tbody></table>';
  const defaultOption = {
    grid: { left: 10, right: 10, bottom: 10, top: 20, containLabel: true },
    tooltip: {
      // tooltip默认展示
      show: true,
      trigger: 'axis',
      formatter(params) {
        if (!(params instanceof Array) || params[0] === null || typeof params[0] === 'undefined') {
          return;
        }
        const head = `${tableBegin}<tr><td colspan='2'><span style='color:#BBB;'>${titleFormatter ? titleFormatter(params[0].axisValueLabel) : params[0].axisValueLabel}</span></td></tr>`;
        let content = '';
        params.forEach((item, index) => {
          if (!item) {
            return;
          }
          const seriesName = get(item, 'seriesName', '');
          // tslint:disable-next-line:max-line-length
          content = `${content}<tr><td ><span style="display:inline-block;margin-right:10px;border-radius:10px;width:10px;height:10px;background-color:${item.color}"></span><span style='color:#BBB;'>${seriesName}</span></td><td ><span style='padding-left:1em;'> ${getFormatterValue(item.value, yAxisUnits, isDoubleYAxis ? index : 0, true)}<span></td></tr>`;
        });
        return content && (head + content + tableEnd);
      },
    },
    yAxis: {
      axisLabel: {
        formatter(value) {
          return getFormatterValue(value, yAxisUnits, 0);
        },
      },
    },
    theme: 'default',
  };
  // const yAxisArray = [
  //   {
  //     axisLabel: { formatter(value) { return getFormatterValue(value, yAxisUnits, 0); } },
  //   },
  // ];
  // props = merge({}, isDoubleYAxis ? { ...defaultOption, ...{ yAxis: yAxisArray } } : defaultOption, props);
  const {
    // 标题参数
    title,
    // paddings参数
    grid,
    // 图例参数
    legend,
    // x轴参数
    xAxis,
    // y轴参数
    yAxis,
    dataZoom,
    // tooltip参数
    tooltip,
    // 颜色数组
    color,
    series,
    // 为了兼容tea-chart参数，就是series
    dataSource,
    // 主题参数
    theme,
    onEvent,
    pointSelectedAnimation,
    chartRef,
    // markline参数
    markLine,
    markArea,
    interaction,
    stat,
    animation,
    large,
    // 颜色映射（对齐 v2 05b0d561 feat: 折线图颜色映射）
    visualMap,
    height,
    width,
  } = merge({}, defaultOption, props);
  const option = {
    title: title || '',
    legend: legend || {},
    xAxis: xAxis || {},
    yAxis: yAxis || {},
    dataZoom: dataZoom || {},
    tooltip,
    color,
    series: dataSource || series,
    grid,
    theme,
    pointSelectedAnimation, // 折线选中状态
    onEvent, // 事件配置
    chartRef,
    markLine,
    markArea,
    interaction,
    stat,
    // 动画默认关闭（对齐 v2 b03acd79 feat: 默认关闭动画）
    animation: animation || false,
    large,
    // 颜色映射（对齐 v2 05b0d561 feat: 折线图颜色映射）
    visualMap,
    height,
    width,
  };
  return option;
}

export function addMapOption(props) {
  const defaultOption = {
    grid: { left: 10, right: 10, bottom: 10, top: 10, containLabel: true },
    tooltip: {
      show: true,
      formatter: (items) => {
        let content = `${items[0].name}<br />`;
        items.forEach((item) => {
          content = content  + item.value;
        });
        return content;
      },
    },
    legend: {
      show: false,
    },
    // visualMap: {
    //   min: 800,
    //   max: 50000,
    //   text: ['High', 'Low'],
    //   realtime: false,
    //   calculable: true,
    //   inRange: {
    //       color: ['lightskyblue', 'yellow', 'orangered']
    //   }
    // },
    theme: 'default',
  };

  const {
    // paddings参数
    grid,
    // tooltip参数
    tooltip,
    series,
    // 同series
    dataSource,
    // 主题参数
    theme,
    // 实例引用，暴露给react用户
    chartRef,
    link,
    node,
    visualMap,
    // 图例参数
    legend,
    showSouthChinaSea,
    hooks,
    // 是否隐藏滚动条
    hideScroll,
    // 地图组件独有的
    geo,
    // 拓扑 hover 联动配置
    hoverToggle,
  } = merge({}, defaultOption, props);

  const option = {
    // 图例参数
    legend,
    // tooltip参数
    tooltip,
    series: dataSource || series,
    // padding参数
    grid,
    // 主题参数
    theme,
    visualMap,
    showSouthChinaSea,
    //  chart实例引用
    chartRef,
    link,
    node,
    hooks,
    hideScroll,
    geo,
    hoverToggle,
  };
  return option;
}
export function addHeatMapOption(props) {
  // 处理unit两种形式。1：单位数组，2：yAxis 对象{type: 'short', label: val}
  let yAxisUnits = new Array<any>();
  const unitArray = get(props, 'unit');
  if (unitArray && IsArray(unitArray)) {
    yAxisUnits = unitArray.map(val => ({
      type: 'short',
      label: val,
    }));
  } else {
    yAxisUnits = get(props, 'unit.yAxis');
    yAxisUnits = yAxisUnits instanceof Array ? yAxisUnits : [];
  }
  const defaultOption = {
    grid: { left: 0, right: 0, bottom: 0, top: 10, containLabel: true },
    tooltip: {
      // 默认展示tooltip
      show: true,
      formatter: {
        hover(params) {
          let content = `${params[0].axisValueLabel}<br />`;
          params.forEach((item) => {
            content = `${content}<span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:${item.color}"></span>${item.seriesName}: ${Math.round(item.value / 10000) / 100}<br />`;
          });
          return content;
        },
      },
    },
    yAxis: {
      axisLabel: {
        formatter(value) {
          return getFormatterValue(value, yAxisUnits, 0);
        },
      },
    },
    theme: 'default',
  };
  // const yAxisArray = [
  //   {
  //     axisLabel: { formatter(value) { return getFormatterValue(value, yAxisUnits, 0); } },
  //   },
  // ];
  // props = merge({}, isDoubleYAxis ? { ...defaultOption, ...{ yAxis: yAxisArray } } : defaultOption, props);
  const defaultBucketsPaddings = { paddingTop: 1, paddingBottom: 1, paddingRight: 1, paddingLeft: 1 };
  const {
    // title参数
    title,
    // padding参数
    grid,
    // x轴参数
    xAxis,
    // y轴参数
    yAxis,
    dataZoom,
    // tooltip参数
    tooltip,
    // 颜色数组
    color,
    series,
    dataSource,
    // 主题参数
    theme,
    onEvent,
    pointSelectedAnimation,
    // chart实例引用
    chartRef,
    bucketsPaddings,
    // 热力图x方向bucket参数
    xBuckets,
    // 热力图y轴方向bucket参数
    yBuckets,
    // bucket圆角参数
    bucketsRadius,
  } = merge({}, defaultOption, props);
  const option = {
    title: title || '',
    legend: { show: false },
    xAxis: xAxis || {},
    yAxis: yAxis || {},
    bucketsPaddings: bucketsPaddings || defaultBucketsPaddings,
    dataZoom: dataZoom || {},
    tooltip,
    color,
    series: dataSource || series,
    grid,
    theme,
    pointSelectedAnimation, // 折线选中状态
    onEvent, // 事件配置
    chartRef,
    xBuckets,
    yBuckets,
    bucketsRadius,
  };
  return option;
}

// 暂未使用
export function addDefaultPieOption(props) {
  const tableBegin = `<table style='${FONT_FAMILY}'><tbody>`;
  const tableEnd = '</tbody></table>';
  const firstFontFamily = 'PingFangSC-Regular';
  const secondFontFamily = 'PingFangSC-Semibold';
  const { precision } = props;
  const unit = props.unit || '';

  const defaultOption: any = {
    grid: { left: 10, right: 10, bottom: 10, top: 10, containLabel: true },
    theme: 'default',
    tooltip: {
      show: true,
      trigger: 'axis',
      formatter(params) {
        const pieTr: any[] = [];
        pieTr.push(tableBegin);
        params.forEach((param) => {
          const value = `${precision && param.value ? param.value.toFixed(precision) : param.value}${unit}`;
          pieTr.push(`<tr><td colspan='2'><span style='color:#BBB;'>${get(param, 'seriesName', '')}</span></td></tr>` + '<tr><td>' + `<span style="display:inline-block;margin-right:10px;border-radius:10px;width:10px;height:10px;background-color:${param.color};"></span>` + `<span style='color:'#BBB';font-family:${firstFontFamily};'>${param.name}</span></td><td  ><span style='padding-left:1em;color:'#BBB';font-family:${secondFontFamily};'>${value}(${param.percent}%)</span></td></tr>`);
        });
        pieTr.push(tableEnd);
        return pieTr.join('');
      },
    },
  };
  const normalUnit = get(props, 'unit');
  let yAxisUnits;
  if (normalUnit && IsArray(normalUnit)) {
    yAxisUnits = normalUnit.map(val => ({
      type: 'short',
      label: val,
    }));
  } else {
    yAxisUnits = get(props, 'unit.yAxis');
    yAxisUnits = yAxisUnits instanceof Array ? yAxisUnits : [];
  }
  const seriesArray = [
    {
      avoidLabelOverlap: false,
      type: 'pie',
      radius: ['50%', '70%'],
      label: {
        formatters: {
          hover(param) {
            // 鼠标hover到饼图上使用，需要用户配置formatters.hover, formatters.hover优先级比formatter高
            return [
              {
                text: param.name, textStyle: {
                  fontSize: '14px',
                  fontFamily: FONT_FAMILY,
                  fontWeight: '800',
                },
                color: param.color,
              },
              // 换行并插入一个空行
              { text: '\n \n', font: '20px' },
              {
                text: `${param.percent}%`, textStyle: {
                  fontSize: '20px',
                  fontFamily: FONT_FAMILY,
                  fontWeight: '400',
                },
                color: 'black',
              },
            ];
          },
          normal(param) {
            return [
              {
                text: `${param.seriesName}\n` || '总数\n',
                textStyle: {
                  fontSize: '14px',
                  fontFamily: FONT_FAMILY,
                  fontWeight: '800',
                },
                color: 'grey',
              },
              { text: '\n \n', font: '20px' },
              {
                text: getFormatterValue(param.total, yAxisUnits, 0, false), textStyle: {
                  fontSize: '20px',
                  fontFamily: FONT_FAMILY,
                  fontWeight: '400',
                },
                color: 'black',
              },
            ];
          },
        },
      },
    },
  ];
  const {
    // title参数
    title,
    // padding参数
    grid,
    // 图例参数
    legend,
    // tooltip参数
    tooltip,
    // 颜色数组
    color,
    series,
    // 同series
    dataSource,
    // 主题参数
    theme,
    label,
    chartRef,
  } = merge({}, { ...defaultOption, ...{ dataSource: seriesArray } }, props);
  const option = {
    title: title || '',
    legend: legend || {},
    tooltip,
    color,
    series: dataSource || series,
    grid,
    theme,
    label,
    chartRef,
  };
  return option;
}

export function addBasicPieOption(props) {
  const seriesArray = [
    {
      type: 'pie',
      radius: '70%',
    },
  ];
  const {
    // title参数
    title,
    // padding参数
    grid,
    // 图例参数
    legend,
    // tooltip参数
    tooltip,
    // 颜色数组
    color,
    series,
    // 同series
    dataSource,
    theme,
    onEvent,
    chartRef,
    // 动画配置透传（对齐 v2 b03acd79 feat: 默认关闭动画）
    animation,
  } = merge({}, { ...{ dataSource: seriesArray } }, props);
  const option = {
    title: title || '',
    legend: legend || {},
    tooltip,
    color,
    series: dataSource || series,
    grid,
    theme,
    onEvent,
    chartRef,
    animation: animation || false,
  };
  return option;
}

/**
 * 雷达图额外参数
 * @param props
 * @returns
 */
export function addBasicRadarOption(props) {
  const { title, grid, legend, tooltip, color, series, dataSource, theme, radar } = props;

  const option = {
    title: title || '',
    grid: grid || { left: 10, right: 10, bottom: 40, top: 10, containLabel: true },
    legend: legend || {},
    tooltip,
    color,
    series: dataSource || series,
    theme: theme || 'default',
    radar,
  };
  return option;
}

/**
 * 仪表盘额外参数
 * @param props
 * @returns
 */
export function addBasicGaugeOption(props) {
  const { legend, series, dataSource, chartRef } = props;

  const option = {
    legend: legend || { show: false },
    series: dataSource || series,
    chartRef,
  };
  return option;
}

/**
 * 火焰图额外参数
 * @param props
 * @returns
 */
export function addBasicFlameOption(props) {
  const defaultOption: any = {
    grid: { top: 10 },
    legend: { show: false },
    dataSource: [
      {
        type: 'flame',
        label: { show: true },
        reset: { show: true },
      },
    ],
  };
  const {
    grid,
    legend,
    series,
    dataSource,
    chartRef,
    ...rest
  } = merge({}, defaultOption, props);

  const option = {
    ...rest,
    legend,
    series: dataSource || series,
    chartRef,
  };
  return option;
}

/**
 * 词云额外参数
 * @param props
 * @returns
 */
export function addBasicWordcloudOption(props) {
  const defaultOption: any = {
    legend: { show: false },
  };
  const {
    legend,
    series,
    dataSource,
    chartRef,
    ...rest
  } = merge({}, defaultOption, props);

  const option = {
    ...rest,
    legend,
    series: dataSource || series,
    chartRef,
  };
  return option;
}

// export function addDefaultTreeMapOption(props) {
//   const defaultOption: any = {

//   }
//   const {
//     legend,
//     series,
//     dataSource,
//     chartRef,
//     ...rest
//   } = merge({}, defaultOption, props);
//   const option = {
//     ...rest,
//     legend,
//     series: dataSource || series,
//     chartRef,
//   };
//   return option;
// }

/**
 * 生成唯一的uuid
 */
export function uuid() {
  const s: any = [];
  const hexDigits = '0123456789abcdef';
  for (let i = 0; i < 36; i++) {
    s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
  }
  s[14] = '4'; // bits 12-15 of the time_hi_and_version field to 0010
  s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1); // bits 6-7 of the clock_seq_hi_and_reserved to 01
  const joinStr = '-';
  s[8] = joinStr;
  s[13] = joinStr;
  s[18] = joinStr;
  s[23] = joinStr;

  const uuid = s.join('');
  return uuid;
}

/**
 * 根据火焰图数据计算层数
 * @param {*} data 火焰图数据
 */
export const calculateFlameMaxLayers = (data) => {
  if (!data) return 0;
  // 为data生成id
  const generateId = ((current) => {
    if (!current) return;
    if (!current.id) {
      // eslint-disable-next-line no-param-reassign
      current.id = uuid();
    }
    current?.children?.forEach((child) => {
      // eslint-disable-next-line no-param-reassign
      child.parentId = current.id;
      generateId(child);
    });
  });
  generateId(data);
  // 计算层数
  let layer = 1;
  const layers: number[] = [];
  const calculated = {
    [data.id]: true,
  };
  const calculateLayer = (c) => {
    const parentId = c?.parentId;
    if (!calculated[parentId])  {
      layer = layer + 1;
      calculated[parentId] = true;
    }
    if (!c.children?.length) {
      calculated[c?.id] = true;
      layers.push(layer);
      return;
    }
    c?.children?.forEach((d, i) => {
      calculateLayer(d);
      // 此层已结束，回归上层计算，layer - 1
      if (i === c?.children.length - 1) {
        layer = layer - 1;
      }
    });
  };
  data?.children?.forEach((c) => {
    layer = 1;
    calculateLayer(c);
  });
  return Math.max(...layers) + 1;
};


export function calculateFlameActHeight(props) {
  const { series, dataSource, height } = props;

  const actSeries = dataSource || series;
  let actualHeight = height;
  if (!actualHeight) {
    const rectHeight = series?.itemStyle?.height || 20;
    const padding = series?.itemStyle?.padding || 1;
    const maxHeight = 7000;
    const layers = calculateFlameMaxLayers(actSeries?.[0]?.data);
    // 计算自适应高度，5为reset padding top的默认值
    actualHeight = Math.min(layers * (rectHeight + padding) + (series?.reset?.show ? 5 : 0), maxHeight);
  }

  return actualHeight;
}

function getFormatterValue(value, unitArray, index, forTooltip = false) {
  if (unitArray.length > index) {
    switch (unitArray[index].type) {
      case 'percent':
        return value + unitArray[index].label;
      case 'short':
        return value + unitArray[index].label;
      case 'data': {
        if (forTooltip) {
          return toThousands(value);
        }
        return formatBytes(value, 0);
      }
    }
    return value;
  }
  return value;
}
function formatBytes(bytes, decimals) {
  if (bytes === 0) {
    return '0k';
  }
  // tslint:disable-next-line:one-variable-per-declaration
  const k = 1024;
  const dm = decimals <= 0 ? 0 : decimals || 2;
  const sizes = ['b', 'k', 'm', 'g', 't', 'p', 'e', 'z', 'y'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const lastValue = parseFloat((bytes / (k ** i)).toFixed(dm));
  const lastSize = sizes[i] === 'b' ? 'k' : sizes[i];
  return lastValue + lastSize;
}
function toThousands(num) {
  const numbers = (num || 0).toString().split('.');
  if (numbers.length === 2) {
    const firstNumber = numbers[0];
    const pointNumber = numbers[1];
    return `${(firstNumber || 0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')}.${pointNumber}`;
  }
  return (num || 0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,');
}

/**
 * 判断参数是否为数组
 */
function IsArray(val) {
  return Array.isArray ? Array.isArray(val) : (() => Object.prototype.toString.call(val) === '[object Array]')();
}
