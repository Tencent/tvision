import { getDomLeftTopInPage } from '../../utils/getDomLeftTopInPage';
import { ChartCore } from '../../chart-core';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import Rect from '../../interface/Rect';
import { OptionManager } from '../../option/optionManager';
import { assign, compare, convertToNum, get, getByPath, isFun, quicklyFindInArray } from '../../utils/commonUtil';
import { addEventListenerWrapper, isInRect, setDomVisible, validateRect } from '../../utils/drawUtil';
import { common } from '../../utils/styleUtil';
import { safelyCall } from '../../utils/try-catch';
// 对齐 v2 1060ee2f（tooltip 边界自适应 + 箭头）
import {
  ARROW_EDGE_PADDING,
  DEFAULT_ARROW_BORDER_COLOR,
  DEFAULT_ARROW_COLOR,
  TOOLTIP_EDGE_MARGIN,
  calcArrowOffset,
  clampTooltipLeft,
  extractColorFromBorder,
  getViewportBounds,
  resolveArrowConfig,
} from './tooltipPosition';
import { ArrowDirection, createTooltipArrow, positionArrow } from './tooltipArrow';

/** tooltip show 的时候需要传递的数据格式 */
export interface TooltipData {
  items: GraphTooltipFormatterParam[];
  selectedPoints?: Object[];
  title: string;
}

export default class Tooltip {
  // 字体
  public font;
  public coordinateRect; // 坐标轴区域
  public coordinateRegionRect; // 坐标轴区域,报错label的位置；
  public tooltipObject; // 传入的tooltip配置
  public x; // 鼠标基于图表容器的x位置
  public y; // 鼠标基于图表容器的y位置
  public enterable;
  public sortType; // 排序类型
  public chart: ChartCore;
  public datas = []; // 缓存点数据用于enterableTooltip展示
  public renderCustomClear?: () => void;
  private timer;
  private renderResult?: {
    offset?: { x: number; y: number },
    onUnmount: () => void;
  };
  public constructor(chart: ChartCore) {
    this.chart = chart;
    this.font = common.BIG_FONT;
  }

  public show(x, y, dataItems: TooltipData[], offset, range, optionManager: OptionManager, extendParam = undefined) {
    safelyCall({ callback: () => {
      this.renderCustomClear?.();
    } });
    this.renderCustomClear = undefined;
    this.clearTimer();
    this.x = x;
    this.y = y;
    const { container: chartDom, tipContainer }  = this.chart;
    const tooltipObject = optionManager?.getTooltip() || { show: true };
    if (tooltipObject.enterable) {
      this.enterable = tooltipObject.enterable;
    }
    this.hide();
    const data = this.getDataItem(dataItems);
    if (this.enterable || !dataItems || !chartDom || !data?.items) {
      return;
    }

    this.sortType = tooltipObject.sortType || undefined;
    const render = getByPath(tooltipObject, ['render']);
    const show = getByPath(tooltipObject, ['show'], true);

    if (!show) {
      return;
    }

    let cbParams = data;
    if (isFun(render)) {
      this.renderFromCustom({
        data,
        dataItems,
        optionManager,
        tipContainer,
        render,
      });
    } else {
      cbParams = this.renderTipFromString({
        dataItems,
        tipContainer,
        extendParam,
        tipConfig: tooltipObject,
      });
    }
    this.setTooltipPosition({
      tooltipObject,
      tipContainer,
      x, y, cbParams,
      chartDom,
      offset,
      offsetX: this.renderResult?.offset?.x,
      offsetY: this.renderResult?.offset?.y,
    });
  }

  private renderFromCustom(param: {
    data: any;
    dataItems: any[];
    optionManager: OptionManager;
    tipContainer: HTMLElement;
    render: (p: any) => any;
  }) {
    const { data, tipContainer, render } = param;
    safelyCall({
      callback: () => {
        this.renderResult = render({
          container: tipContainer,
          data,
        });
        this.renderCustomClear =  this.renderResult?.onUnmount;
      },
      errorCallback: err => console.error(err),
    });
    setDomVisible(tipContainer, true);
  }

  private buildHtmlAndSortItems(tooltipObject: any, dataItems: TooltipData[], extendParam: any) {
    let html;
    this.sortType = tooltipObject.sortType || undefined;
    let cbParams; // formatter 和 position 回调函数返回的参数
    // 列名定制（对齐 v2 40d8e887：tooltip.columns 定制排序表格的表头文案）
    const columns = getByPath(tooltipObject, ['columns']);
    let nameHeader = null;
    let valueHeader = null;
    if (columns) {
      columns.forEach((column) => {
        if (column.key === 'value') {
          valueHeader = column.header;
        } else if (column.key === 'name') {
          nameHeader = column.header;
        }
      });
    }
    if (dataItems instanceof Array) {
      for (let i = 0; i < dataItems.length && dataItems.length > 0; i++) {
        const data = dataItems[i];
        if (!data) {
          continue;
        }
        if ((this.sortType && this.sortType === 'ascend') || this.sortType === 'descend') {
          data.items = data.items.sort(compare('value', this.sortType));
        }
        cbParams = [...data.items];
        if (tooltipObject.sortable === true) {
          // sortable: true 强制使用内置排序表格（对齐 v2 26ef39e2「修复tooltip排序没有展示的问题」），
          // 优先级高于主题注入的 formatter，列名定制（v2 40d8e887）在此生效
          html = this.getTooltipContent(data, nameHeader, valueHeader);
        } else if (tooltipObject.show !== false && isFun(tooltipObject?.formatter)) {
          html = tooltipObject.formatter(data.items);
        }
      }
    } else if (extendParam && isFun(extendParam.formatter)) {
      html = extendParam.formatter(dataItems);
    }
    return { html, cbParams };
  }


  /**
 * 隐藏tooltip
 * @returns
 */
  public hide() {
    const { tipContainer }  = this.chart;
    setDomVisible(tipContainer, false);
  }
  /**
 * 创建tooltip内容
 * @param data
 * @returns
 */
  getTooltipContent(data, nameHeader = null, valueHeader = null) {
    let html = `<div style="color: #888888;">
        <div style="
          padding: 10px 15px 0;
          font-size: 14px;"
        >
          ${data.items?.[0]?.axisValueLabel}
        </div>
        <div style="overflow: auto;margin-bottom: 20px;">
          <table
            style="width: 100%;font-family: Roboto,San Francisco,Helvetica Neue,Helvetica,Arial,PingFangSC-Light,Hiragina Sans GB,WenQuanYi Micro Hei,microsoft yahei ui,microsoft yahei,sans-serif;" 
          >
            <thead>
              <tr style="borderBottom: 1px solid #dddddd;">
                <th style="font-size: 12px;color: #888888;text-align: left; padding: 0 15px;">${nameHeader || '名称'}</th>
                <th
                  style="font-size: 12px;color: #888888;text-align: right; padding: 5px 12px;cursor: pointer;min-width: 30px;"
                  id="sortButton"
                >
                  ${valueHeader || '值 '}${this.sortType === 'ascend' ? '<svg style="display: inline-block;width: 16px;height: 16px;vertical-align: sub;" t="1642925360653" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2764" xmlns:xlink="http://www.w3.org/1999/xlink" width="24" height="24"><defs><style type="text/css"></style></defs><path d="M128.770294 638.139885l258.153548 0 0-61.71969L128.770294 576.420195 128.770294 638.139885zM127.746988 446.843024l193.252399 0 0-61.718667L127.746988 385.124358 127.746988 446.843024zM127.746988 254.527974l128.34818 0 0-61.718667L127.746988 192.809307 127.746988 254.527974zM514.248715 829.943282l0-61.718667L127.746988 768.224616l0 61.718667L514.248715 829.943282 514.248715 829.943282zM702.678272 424.330288l183.824679 0L702.678272 195.107653l0-1.27504L577.398987 193.832613l0 1.27504L393.575332 424.330288l183.823656 0 0 407.147954 125.279285 0L702.678272 424.330288 702.678272 424.330288z" p-id="2765" fill="#888888"></path></svg>'
    : '<svg style="display: inline-block;width: 16px;height: 16px;vertical-align: sub;" t="1642507428407" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4101" xmlns:xlink="http://www.w3.org/1999/xlink" width="24" height="24"><defs><style type="text/css"></style></defs><path d="M127.577119 446.162526l258.153548 0 0-61.718667L127.577119 384.443859 127.577119 446.162526zM126.553813 637.458363l193.251376 0 0-61.718667-193.251376 0L126.553813 637.458363zM126.553813 829.773414l128.347157 0L254.900969 768.05577 126.553813 768.05577 126.553813 829.773414zM513.05554 192.638415 126.553813 192.638415l0 61.718667 386.501728 0L513.05554 192.638415zM701.485097 598.252433 701.485097 191.103456 576.205812 191.103456l0 407.148977L392.382157 598.252433l183.823656 229.221612 0 1.276063 125.279285 0 0-1.276063 183.823656-229.221612L701.485097 598.252433z" p-id="4102" fill="#888888"></path></svg>'
}
                </th>
              </tr>
            </thead>
            <tbody>`;
    data.items?.forEach?.((data) => {
      html = `${html}<tr style="font-size: 12px;">
                <td style="padding: 5px 0 0 15px;cursor: default;">
                  <i
                    style="
                      display: inline-block;
                      margin-right: 10px;
                      width: 12px;
                      height: 3px;
                      vertical-align: middle;
                      background-color: ${data.color};"
                  ></i>
                  <span 
                    style="
                      color: #888888;
                      max-width: 300px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;"
                  >
                    ${data.seriesName}
                  </span>
                </td>
                <td style="text-align: left; padding: 5px 15px 0; color: #888888;">
                  ${data.unit ? data.value + data.unit : data.value}
                </td>
              </tr>`;
    });
    html = `${html}</tbody></table></div></div>`;
    return html;
  }

  sortFunc(options) {
    this.sortType = this.sortType === 'descend' ? 'ascend' : 'descend';
    const { x, y, datas: dataItems, offset, range, optionManager } = options;
    this.showEnterableTooltip(x, y, dataItems, offset, range, optionManager);
  }
  /**
   * 显示可以hover的tooltip
   * @param x
   * @param y
   * @param pendingTooltipData
   * @param offset
   * @param range
   * @param optionManager
   * @param type
   * @returns
   */
  public showEnterableTooltip(x, y, pendingTooltipData, offset = 0, range, optionManager: OptionManager, type = '') {
    const { tipContainer } = this.chart;
    this.x = x;
    this.y = y;

    if (this.isNotMapOrTopo(type)) {
      if (validateRect(this.coordinateRect) && isInRect(this.coordinateRect, x, y)) {
        this.datas = pendingTooltipData;
      }  else if (this.getDataItem(pendingTooltipData)?.items) {
        this.datas = pendingTooltipData;
      }
    } else {
      this.datas = pendingTooltipData;
    }

    const dataItems = this.datas;
    const data = this.getDataItem(dataItems);
    safelyCall({ callback: () => {
      this.renderCustomClear?.();
    } });
    this.renderCustomClear = undefined;

    this.hideEnterableTooltip();
    if (!this.sortType) {
      this.sortType = 'descend';
    }
    const tipConfig = optionManager?.getTooltip() || { show: true };
    const show = getByPath(tipConfig, ['show'], true);
    const render = getByPath(tipConfig, ['render']);
    if (!show) {
      return;
    }

    if (isFun(render)) {
      this.renderFromCustom({
        optionManager,
        data,
        dataItems,
        tipContainer,
        render,
      });
    } else {
      this.renderEnterableTooltipFromString({
        x, y,
        offset, range,
        dataItems,
        data,
        optionManager,
        type,
        tipContainer,
        tipConfig,
      });
    }

    this.changeEnterableTooltipPos({
      x, y, optionManager,
      type, tipContainer,
      rangeRect: this.coordinateRegionRect,
      // tooltip 锚定到数据点（竖线）位置，而非鼠标位置（对齐 v2 1060ee2f）
      anchorX: this.getDataPointX(data, x),
      offsetX: this.renderResult?.offset?.x,
      offsetY: this.renderResult?.offset?.y,
    });
  }

  /**
   * 取命中数据点的像素横坐标（即 axisPointer 竖线所在位置）。
   * 同一 x 上多系列共享该坐标；取不到时回落到传入的 fallback（鼠标 x）。
   * 对齐 v2 1060ee2f。
   */
  private getDataPointX(data: any, fallbackX: number): number {
    const pointX = getByPath(data, ['selectedPoints', '0', 'point', 'x']);
    return convertToNum(pointX, fallbackX);
  }

  /**
   * 注入指向数据点的箭头。
   * 箭尖始终对准锚点页面横坐标 anchorPageX；当浮层因边界收敛平移后，
   * 箭头在浮层内部相对偏移以维持指向。自定义 render 模式下不注入。
   * 对齐 v2 1060ee2f。
   */
  private renderArrow(tipContainer: HTMLElement, param: {
    tooltipObject: any;
    anchorPageX: number;
    finalLeft: number;
    direction: ArrowDirection;
    isCustomRender: boolean;
  }) {
    const { tooltipObject, anchorPageX, finalLeft, direction, isCustomRender } = param;
    if (isCustomRender) {
      return;
    }
    const cfg = resolveArrowConfig(tooltipObject);
    if (!cfg.show) {
      return;
    }
    // 箭头颜色默认继承浮层背景/边框色，保证深色主题下与 tooltip 一致
    const styles = tooltipObject?.styles || {};
    const fillColor = cfg.color || styles.backgroundColor || DEFAULT_ARROW_COLOR;
    const borderColor = extractColorFromBorder(styles.border) || DEFAULT_ARROW_BORDER_COLOR;
    const width = tipContainer.clientWidth;
    const offset = calcArrowOffset({
      anchorPageX,
      finalLeft,
      width,
      arrowHalf: cfg.size,
      edgePadding: ARROW_EDGE_PADDING,
    });
    const arrow = createTooltipArrow({ size: cfg.size, color: fillColor, borderColor, direction });
    positionArrow(arrow, offset);
    tipContainer.appendChild(arrow);
  }

  public changeEnterableTooltipPos(param: {
    optionManager: OptionManager;
    tipContainer: HTMLElement;
    type: string;
    x: number;
    y: number;
    anchorX?: number;
    rangeRect: Rect;
    offsetX: number;
    offsetY: number;
  }) {
    const { x, y, tipContainer, type, optionManager, rangeRect, offsetX, offsetY } = param;
    // 定位锚点：优先用数据点（竖线）横坐标，缺省回落到鼠标 x（对齐 v2 1060ee2f）
    const anchorX = convertToNum(param.anchorX, x);
    const tooltipObject = optionManager?.getTooltip() || {};
    const isCustomRender = isFun(getByPath(tooltipObject, ['render']));
    const offsetPos = {
      x: convertToNum(offsetX, 0),
      y: convertToNum(offsetY, 0),
    };

    if (this.isNotMapOrTopo(type)) {
      if (validateRect(rangeRect) && isInRect(rangeRect, x, y)) {
        const chartPositionX = this.getBoundingClientLeft(optionManager);
        // eslint-disable-next-line max-len
        const chartPositionY = this.getBoundingClientTop(optionManager) + rangeRect.height + rangeRect.y;
        // FIXME
        // 解决遮挡，将 tooltip 放到 body 上，计算位置需要加上图表本身的x、y
        const width = tipContainer.clientWidth;
        const anchorPageX = anchorX + chartPositionX + offsetPos.x;
        const idealLeft = anchorPageX - width / 2;
        const viewport = getViewportBounds();
        // 水平边界收敛：靠近视口边缘时向内平移，保证内容完整可见（对齐 v2 1060ee2f）
        const finalLeft = clampTooltipLeft({
          idealLeft,
          width,
          viewportLeft: viewport.left,
          viewportRight: viewport.right,
          margin: TOOLTIP_EDGE_MARGIN,
        });
        const newY = chartPositionY + offsetPos.y;
        tipContainer.style.left = `${finalLeft}px`;
        tipContainer.style.top = `${newY}px`;
        this.renderArrow(tipContainer, {
          tooltipObject,
          anchorPageX,
          finalLeft,
          direction: 'up',
          isCustomRender,
        });
      }
    } else {
      tipContainer.style.left = `${this.getBoundingClientLeft(optionManager) + x + offsetPos.x}px`;
      tipContainer.style.top = `${this.getBoundingClientTop(optionManager) + y + offsetPos.y}px`;
    }
  }

  /**
   * 获取tooltip的左上角x值
   * @param optionManager
   * @returns
   */
  public getBoundingClientLeft(optionManager) {
    const { container: chartDom, tipContainer }  = this.chart;
    const tooltipObject = optionManager?.getTooltip() || { show: true };
    if (document.body.contains(tipContainer)) {
      return chartDom.getBoundingClientRect().left + document.documentElement.scrollLeft;
    }
    if (tooltipObject.enterable) {
      return 0;
    }
    return chartDom.getBoundingClientRect().left + document.documentElement.scrollLeft;
  }
  /**
 * 获取tooltip左上角的y值
 * @param optionManager
 * @returns
 */
  public getBoundingClientTop(optionManager) {
    const { container: chartDom, tipContainer }  = this.chart;
    const tooltipObject = optionManager?.getTooltip() || { show: true };
    if (document.body.contains(tipContainer)) {
      return chartDom.getBoundingClientRect().top + document.documentElement.scrollTop;
    }
    if (tooltipObject.enterable) {
      return 0;
    }
    return chartDom.getBoundingClientRect().top + document.documentElement.scrollTop;
  }
  /**
 * 隐藏可以hover的tooltip
 * @returns
 */
  public hideEnterableTooltip() {
    const { tipContainer }  = this.chart;
    setDomVisible(tipContainer, false);
  }
  /**
   * 判断是否在hover
   * @returns
   */
  public handleHover() {
    const { tipContainer }  = this.chart;
    if (!tipContainer) {
      return;
    }
    const isHover = isInRect(
      {
        x: tipContainer.style.left,
        y: tipContainer.style.top,
        width: tipContainer.clientWidth,
        height: tipContainer.clientHeight,
      },
      this.x,
      this.y,
    );
    return isHover;
  }
  /**
   * 处理tooltip的数据
   * @param data
   * @returns
   */
  public handleData(data) {
    const map = {} as any;
    const unknown: any = [];
    if (data?.items) {
      data.items.forEach((item) => {
        if (item) {
          const type = item.seriesType;
          if (type) {
            map[type] = map[type] || [];
            const array = map[type];
            array.push(item);
          } else {
            unknown.push(item);
          }
        }
      });
      map.line = map.line || [];
      unknown.forEach((u) => {
        if (u) {
          map.line.push(u);
        }
      });
    }
    return map;
  }
  destroy() {
    safelyCall({ callback: () => {
      this.renderCustomClear?.();
    } });
    this.renderCustomClear = undefined;
    this.clearTimer();
  }
  clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
  mouseLeave() {
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.hide();
      this.hideEnterableTooltip();
    }, 300);
  }
  private renderTipFromString(param: {
    dataItems: any[];
    tipConfig: any;
    extendParam: any;
    tipContainer: HTMLElement;
  }) {
    const { extendParam, tipConfig: tooltipObject, dataItems, tipContainer } = param;
    const { html, cbParams } = this.buildHtmlAndSortItems(tooltipObject, dataItems, extendParam);
    if (!html) {
      this.hide();
      return;
    }
    tipContainer.innerHTML = '';
    const innerLayer = createInnerLayer(
      tooltipObject,
      true,
    );
    tipContainer.appendChild(innerLayer);
    innerLayer.innerHTML = html;


    setDomVisible(tipContainer, true);
    return cbParams;
  }
  private setTooltipPosition(param: {
    tooltipObject: any;
    tipContainer: HTMLElement;
    x: number; y: number;
    cbParams: any;
    offset: number;
    chartDom: HTMLElement;
    offsetX: number;
    offsetY: number;
  }) {
    const { tipContainer, cbParams,
      x, y, offset,
      chartDom, tooltipObject,
      offsetX, offsetY,
    }  = param;
    const offsetPos = {
      x: convertToNum(offsetX, 0),
      y: convertToNum(offsetY, 0),
    };
    const { left: chartPositionX, top: chartPositionY } = getDomLeftTopInPage(chartDom);
    const offsetNum = offset && typeof offset === 'number' ? offset : 0;
    // 解决遮挡，将 tooltip 放到 body 上，计算位置需要加上图表本身的x、y
    let newX = x + offsetNum + chartPositionX;
    let newY = y + offsetNum + chartPositionY;

    // 60 是tooltip离鼠标滑动点的偏移量
    if (x > chartDom.clientWidth / 2 || chartDom.clientWidth  - x < tipContainer.clientWidth + 60) {
      newX = x - tipContainer.clientWidth - offsetNum + chartPositionX;
    }
    if (y > chartDom.clientHeight / 2) {
      newY = y - tipContainer.clientHeight - offsetNum + chartPositionY;
    }
    newX = newX + offsetPos.x;
    newY = newY + offsetPos.y;
    // 纵向是否上翻（浮层展示在鼠标上方），决定箭头方向（对齐 v2 1060ee2f）
    const flippedUp = y > chartDom.clientHeight / 2;

    // 先解析出理想位置（含 position 覆盖），再统一做边界收敛（对齐 v2 1060ee2f）
    let resolvedLeft = newX;
    let resolvedTop = newY;
    let position: any = [];
    if (tooltipObject.position) {
      if (typeof tooltipObject.position === 'function') {
        // 回调函数
        position = tooltipObject.position({
          point: [x, y], // 鼠标坐标
          params: cbParams, // 返回参数，和formatter相同
          tooltip: tipContainer, // tipContainer dom
          chartDom, // chart dom
          coordinateRect: this.coordinateRegionRect, // 坐标轴区域(包含文字)
        }) || [];
      } else if (typeof tooltipObject.position === 'object' && !!tooltipObject.position.length) {
        position = [...tooltipObject.position];
      }
      if (!!position[0] || position[0] === 0) {
        if (typeof position[0] === 'number') {
          resolvedLeft = position[0] + chartPositionX + offsetPos.x;
        } else if (typeof position[0] === 'string' && position[0].indexOf('%') > 0) {
          resolvedLeft = (Number(position[0].replace('%', '')) / 100) * chartDom.getBoundingClientRect().width
            + chartPositionX + offsetPos.x;
        }
      }
      if (!!position[1] || position[1] === 0) {
        if (typeof position[1] === 'number') {
          resolvedTop = position[1] + chartPositionY + offsetPos.y;
        } else if (typeof position[1] === 'string' && position[1].indexOf('%') > 0) {
          resolvedTop = (Number(position[1].replace('%', '')) / 100) * chartDom.getBoundingClientRect().height
            + chartPositionY + offsetPos.y;
        }
      }
    }

    // 水平边界收敛：即使显式配置了 position，也保证不被视口裁剪（对齐 v2 1060ee2f）
    const width = tipContainer.clientWidth;
    const viewport = getViewportBounds();
    const finalLeft = clampTooltipLeft({
      idealLeft: resolvedLeft,
      width,
      viewportLeft: viewport.left,
      viewportRight: viewport.right,
      margin: TOOLTIP_EDGE_MARGIN,
    });
    tipContainer.style.left = `${finalLeft}px`;
    tipContainer.style.top = `${resolvedTop}px`;

    const isCustomRender = isFun(getByPath(tooltipObject, ['render']));
    this.renderArrow(tipContainer, {
      tooltipObject,
      anchorPageX: x + chartPositionX,
      finalLeft,
      direction: flippedUp ? 'down' : 'up',
      isCustomRender,
    });
  }
  private getDataItem(dataItems: any[]) {
    return quicklyFindInArray(dataItems, (ele) => {
      const items = ele?.items;
      if (items instanceof Array) {
        if (items.length > 0) {
          return ele;
        }
      }

      if (items) {
        return ele;
      }
    });
  }

  private isNotMapOrTopo(type: string) {
    return type !== 'topo' && type !== 'map';
  }

  private renderEnterableTooltipFromString(param: {
    x: number; y: number;
    dataItems: any[];
    offset: number;
    range: any;
    data: any;
    optionManager: OptionManager;
    type: string;
    tipContainer: HTMLElement;
    tipConfig: {
      show?: boolean;
      sortable?: boolean;
      formatter: (...params: any[]) => string | undefined;
      titleFormatter?: (axisValueLabel: string) => string;
      // 列名定制（对齐 v2 40d8e887）
      columns?: Array<{
        key: 'name' | 'value';
        header: string;
      }>;
      styles: Record<string, string | number | undefined>;
      maxHeight?: string;
      maxWidth?: string;
    }
  }) {
    const {
      x, y,
      dataItems, data,
      optionManager, type,
      tipContainer, offset,
      range,
      tipConfig: tooltipObject,
    } = param;
    let html;
    const formatter = getByPath(tooltipObject, ['formatter']);
    // tooltip.titleFormatter：用于格式化 tooltip 标题（如时间序列场景把秒级时间戳格式化为日期）。
    // 它不直接在这里参与拼装，而是透传给 formatter 收到的每个 item，由 formatter
    // （默认走 theme 的 getDefaultTCloudFormatter）在构建 tip header 时决定是否调用。
    const titleFormatter = getByPath(tooltipObject, ['titleFormatter']);
    // 列名定制（对齐 v2 40d8e887：tooltip.columns 定制排序表格的表头文案）
    const columns = getByPath(tooltipObject, ['columns']);
    let nameHeader = null;
    let valueHeader = null;
    if (columns) {
      columns.forEach((column) => {
        if (column.key === 'value') {
          valueHeader = column.header;
        } else if (column.key === 'name') {
          nameHeader = column.header;
        }
      });
    }
    if (this.isNotMapOrTopo(type)) {
      quicklyFindInArray(this.datas, (data)  => {
        if (!data || get(data, 'items.length') < 1) {
          return;
        }
        data.items = data.items.sort(compare('value', this.sortType));
      });
      if (tooltipObject.sortable === false && tooltipObject.show !== false) {
        html = formatter?.(this.datas);
      } else if (tooltipObject.sortable === true) {
        // sortable: true 强制使用内置排序表格（对齐 v2 26ef39e2「修复tooltip排序没有展示的问题」，
        // 优先级高于主题注入的 formatter），列名定制（v2 40d8e887）在此生效
        html = this.getTooltipContent(data, nameHeader, valueHeader);
      } else {
        html = isFun(formatter)
          ? formatter((data?.items || []).map(item => ({ ...item, titleFormatter })))
          : this.getTooltipContent(data, nameHeader, valueHeader);
      }
    } else {
      html = isFun(formatter) ? formatter(this.datas?.[0]?.items || {}) : this.getTooltipContent([...this.datas]);
      if (dataItems.length === 0) {
        return;
      }
    }

    if (!html) {
      this.hideEnterableTooltip();
      return;
    }

    tipContainer.innerHTML = '';
    const innerLayer = createInnerLayer(
      tooltipObject,
      true,
    );
    tipContainer.appendChild(innerLayer);
    innerLayer.innerHTML = html;


    setDomVisible(tipContainer, true);
    const sortButton = document.getElementById('sortButton');
    if (sortButton) {
      addEventListenerWrapper(sortButton, 'click', () => this.sortFunc({ x, y, datas: dataItems, offset, range, optionManager }));
    }
  }
}
/**
 * 设置css样式
 * @param dom
 * @param objMap
 */
function setStyle(dom: any, objMap) {
  // deprecate
  if (dom) {
    for (const id of Object.keys(objMap)) {
      // eslint-disable-next-line no-param-reassign
      dom.style[id] = objMap[id];
    }
  }
}

/**
 * 创建tooltip的div
 * @param parentDom
 * @returns
 */
// 历史背景：v2 cdf0fe06（feat: 事件监听优化）把 click/mousedown 的 prevent 监听从本函数
// 内部的裸 addEventListener 移出到 chart 的生命周期管理（addEventListenerWrapper 成对
// 注册/注销），使监听可清理且引用可匹配。master 之前的旧实现里，容器内用
// `preventTipContainerEvent.bind(this)` 注册、chart-core 用未绑定引用移除，remove 永不生效。
export function createTooltipContainer(parentDom) {
  // deprecate
  const left = parentDom.style.left;
  const top = parentDom.style.top;
  const div = document.createElement('div');
  setStyle(div, {
    position: 'absolute',
    display: 'none',
    whiteSpace: 'nowrap',
    zIndex: '9999999',
    transition: 'left 0.4s cubic-bezier(0.23, 1, 0.32, 1), top 0.2s cubic-bezier(0.23, 1, 0.32, 1)',
    left,
    top,
  });
  return div;
}
/**
 * 创建tooltip的内层div
 * @param userStyle
 * @returns
 */
function createInnerLayer(tooltipObject, enterable = false) {
  const userStyle = tooltipObject.styles;
  const basic = {
    borderWidth: '0px',
    borderColor: 'rgb(51, 51, 51)',
    borderRadius: '4px',
    display: 'block',
    color: 'black',
    font: '14px/24px "Microsoft YaHei"',
    padding: '5px',
    backgroundColor: 'rgb(255,255,255)',
    border: 'solid 1px #ccc',
    boxShadow: '0px 4px 4px -2px rgba(208,208,208,0.7)',

  };
  const extendStyle = {};
  if (tooltipObject.maxHeight) {
    extendStyle['maxHeight'] = tooltipObject.maxHeight;
    extendStyle['overflow'] = 'auto';
  }
  if (tooltipObject.maxWidth) {
    extendStyle['maxWidth'] = tooltipObject.maxWidth;
    extendStyle['overflow'] = 'auto';
  }
  const result = assign(enterable ? extendStyle : {}, basic, userStyle);
  const innerLayer = document.createElement('div');
  setStyle(innerLayer, result);
  return innerLayer;
}
