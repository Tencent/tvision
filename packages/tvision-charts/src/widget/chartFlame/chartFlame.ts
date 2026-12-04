/* eslint-disable no-param-reassign */
import { OptionManager } from '../../option/optionManager';
import EventHandler from '../../event/EventHandler';
import Pipeline from '../../interface/pipeline';
import RotateTextRender from '../../render/rotateTextRender';
import { ellipsisText, getTextSize } from '../../utils/drawUtil';
import { calculateColor, calculateRectHeight } from './utils';
import Animation from '../../animation/animation';
import { getDefaultFlameTheme } from '../../theme';
import {  DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { hex2Rgba } from '../../utils/commonUtil';
import { Grid } from '../../export/grid';
import { ElementUI } from '../../interface/elementUI';
import defaultsManager from '../../option/defaults';
import { BackgroundStyle, Description, FlameItemStyle, FlameRectData, Hue } from '../../export/series/flame';

interface Point{
  x: number
  y: number
}

export interface FlameRectItem extends  FlameRectData{
  /**
   * 当前矩形id
   */
  id: string
  /**
   * 当前矩形计算出的开始位置X
   */
  startX: number
  /**
   * 当前矩形计算出的开始位置Y
   */
  startY: number
  /**
   * data中定义的填充色
   */
  fillColor?: string
  /**
   * data中定义的字体颜色
   */
  labelColor?: string
  /**
   * children数据
   */
  children: Array<FlameRectItem>
  /**
   * 父级id
   */
  parentId: string
  /**
   * 父级value值
   */
  parentValue?: number
  /**
   * 当前矩形计算出的所占宽度
   */
  width?: number
  /**
   * 实际计算得出的填充色
   */
  actFillColor?: string
  /**
   * 实际计算得出的字体颜色
   */
  actLabelColor?: string
}

export default class ChartFlame extends Pipeline implements ElementUI {
  static readonly type = 'flame';
  /** 数据系列的默认配置 */
  static readonly defaultSerie = {
    label: {
      show: true,
      fontSize: 12,
      color: '',
    },
  };
  /* 定制化，重写公共组件配置 */
  static readonly customs = {
    color: [],
  };
  // 显示的数值系列.data
  public data;
  public optionManager: OptionManager;
  public eventHandler: EventHandler;
  // 边距
  public grid: Grid;
  // 高度
  public rectHeight: number;
  public rectPadding: number;
  public background: BackgroundStyle;
  public itemStyle: FlameItemStyle;
  // 色调
  public hue: Hue;
  public currentFlame: FlameRectItem;
  private parentIds: Array<string>;
  private childIds: Array<string>;
  public parentMap: Record<string, Array<string>>;
  private animation: Animation;
  private drawPercent: number = 1;
  private calculateTime: number;
  public theme;
  private resetRender: RotateTextRender;
  private isDark: boolean;
  private labelConfig;
  private descriptions: Array<Description>;
  // reset 文案配置。注意：master 把该配置扁平化挂在实例上（v2 是 this.flameConfig.reset），
  // 而 MR!350 新增了公开方法 reset()，同名会冲突且会让 dispatchAction 的
  // `pipeLine.reset?.()` 调到对象而抛 TypeError，故此处把「配置」改名为 resetConfig，
  // 把 reset 这个名字留给方法，保持与 v2 一致的对外契约。
  private resetConfig: Description;
  // 当前被高亮的 rect 集合（对齐 v2 MR!349 feat(flame): 新增highlight功能）
  private highlightRects: Set<FlameRectItem> = new Set();
  // 本次 currentFlame 是否由点击 reset 文案产生（对齐 v2 MR!350）：
  // 为 true 时不画选中描边，避免点 reset 回到 root 后 root 仍带描边
  private isClickReset: boolean;

  public constructor(optionManager, seriesItem, eventHandler) {
    super();
    this.color = optionManager.getFromOption('color', []);
    this.theme = getDefaultFlameTheme();
    this.optionManager = optionManager;
    this.eventHandler = eventHandler;
    this.data = seriesItem?.data;
    this.grid = optionManager.getFromOption('grid', {});
    this.background = seriesItem?.backgroundStyle;
    this.itemStyle = seriesItem?.itemStyle;
    this.rectPadding = this.itemStyle?.padding || this.theme.rectPadding;
    this.hue = seriesItem?.hue;
    this.labelConfig = seriesItem?.label;
    this.descriptions = seriesItem?.descriptions;
    this.resetConfig = seriesItem?.reset;
  }
  public draw(ctx) {
    const { top, bottom, left, right } = this.grid;
    this.isDark = this.optionManager.isDarkTheme();
    this.theme = getDefaultFlameTheme(this.isDark);
    // 根据火焰图高度以及方块大小计算实际需要绘制的方块高度
    const flameHeight =  this.height - (this.resetConfig?.show ? this.theme?.textSize : 0) - (top + bottom);
    const actRectHeight = this.itemStyle?.height ?? this.theme.rectHeight;
    const params = {
      rectHeight: actRectHeight,
      rectPadding: this.rectPadding,
      minHeight: this.itemStyle?.minHeight || 1,
    };
    this.rectHeight = calculateRectHeight(this?.data, flameHeight, params);
    // this.drawBackground(ctx);

    this.resetData();
    this.convertData(ctx);
    // 描述文本
    if (this.descriptions?.length) {
      this.descriptions?.forEach((des, i) => {
        if (!des.text || !des.show) return;
        // 绘制文本
        const textRender = new RotateTextRender(des?.text);
        // 默认位置 左上角
        const transformX = des?.transformX?.(this.width, this.height) ?? left;
        const transformY = des?.transformY?.(this.width, this.height) ?? (this.theme?.textPadding * i + top);
        textRender.setPosition(transformX, transformY);
        textRender.setColor(des?.color || this.theme.color);
        textRender.setFont(`${des?.fontSize || this.theme?.textSize}px ${DEFAULT_FONT_FAMILY}`);
        textRender.draw(ctx);
      });
    }
    // 重置，当存在currentFlame且非root时展示reset
    if (this.resetConfig?.show && (this.currentFlame && this.currentFlame?.id !== this.data?.id)) {
      // 绘制文本
      const text = this.resetConfig?.text || 'Reset';
      const textRender = new RotateTextRender(text);
      const font = `${this.resetConfig?.fontSize || this.theme?.textSize}px ${DEFAULT_FONT_FAMILY}`;
      // 默认位置 右上角
      // eslint-disable-next-line max-len
      const transformX = this.resetConfig?.transformX?.(this.width, this.height) ?? (this.width - getTextSize(text, font)?.width - right);
      const transformY = this.resetConfig?.transformY?.(this.width, this.height) ?? top;
      textRender.setPosition(transformX, transformY);
      textRender.setColor(this.resetConfig?.color || this.theme.color);
      textRender.setFont(font);
      textRender.draw(ctx);
      this.resetRender = textRender;
    }
  }
  /**
   * 绘制背景
   */
  public drawBackground(ctx) {
    if (!this.background?.show) return;
    // 渐变背景色
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, this.background?.startColor || this.theme.startColor);
    gradient.addColorStop(1, this.background?.stopColor || this.theme.stopColor);

    // Set the fill style and draw a rectangle
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }
  /**
   * 数据重置，宽度重置
   */
  private resetData() {
    const rest = (child) => {
      child.width = 0;
      child?.children?.forEach((child) => {
        // 递归处理children
        rest(child);
      });
    };
    this.data.width = 0;
    this.data?.children?.forEach((child) => {
      // 递归处理children
      rest(child);
    });
  }
  /**
   * 处理数据，计算宽度
   */
  private convertData(ctx) {
    const {  bottom, left, right }  = this.grid;
    const rootWidth = this.width - (left + right);
    this.data.width = rootWidth;
    this.data.startX = left;
    this.data.startY = this.height - bottom - this.rectHeight;
    // 绘制root，currentFlame存在且不为root时，rect disable
    this.drawRectItem(ctx, this.data, !!this.currentFlame && (this.currentFlame?.id !== this.data?.id));
    // 处理children
    this.data?.children?.forEach((child, i) => {
      // 递归处理children
      this.handleChild(ctx, this.data, child, i);
    });
  }
  private handleChild(ctx, parent: FlameRectItem, rect: FlameRectItem, index: number) {
    let disable = false;
    const padding = this.rectPadding;
    let width = 0;
    // 计算当前偏差X值，children width + padding
    let diffX = (parent?.children?.filter(d => d.width).reduce((a, b) => a + b.width, 0)) + index * padding;
    const isCurrentFlame = this.currentFlame?.id === rect?.id;
    if (!this.currentFlame) {
      // 不存在高亮，则原样绘制
      width = ((rect.value / (parent.value || 1)) * (parent.width - (parent?.children?.length - 1) * padding)) || 0;
    } else {
      // 存在高亮则分情况绘制
      switch (true) {
        case this.parentIds?.includes(rect?.id):
          // 绘制parent
          // 当前rect为父级时，disable
          disable = true;
          width = parent?.width;
          diffX = 0;
          break;
        case isCurrentFlame:
          // 当前rect
          width = parent?.width;
          diffX = 0;
          break;
        case this.childIds?.includes(rect?.id):
          // 绘制child
          width = ((rect.value / (parent.value || 1)) * (parent.width - (parent?.children?.length - 1) * padding)) || 0;
          this.childIds.push(...(rect?.children?.map(d => d.id) || []));
          break;
        default:
          width = 0;
      }
    }

    // 宽度为0则不需要绘制
    if (!width) return;

    const startY = parent.startY - this.rectHeight - padding;
    const startX = parent.startX + diffX;
    rect.width = width;
    rect.startY = startY;
    rect.startX = startX;
    rect.parentValue = parent.value;
    this.drawRectItem(ctx, rect, disable);

    // 处理children
    rect?.children?.forEach((child, i) => {
      // 递归处理children
      this.handleChild(ctx, rect, child, i);
    });
  }
  /**
   * 绘制单条rect
   * _disable：v2 自 MR!350 起注释掉 globalAlpha 淡化（淡化语义由高亮分支的 hex2Rgba 承担，
   * 否则会叠加二次变淡），disable 淡化随 v2 一并弃用。参数保留以兼容调用方与 v2 签名，
   * 前缀 _ 表示有意不使用（通过 eslint no-unused-vars 的 /^_.+/u 白名单）。
   */
  private drawRectItem(ctx, rect: FlameRectItem, _disable = false) {
    ctx.beginPath();
    // 火焰图格子的颜色是随机的暖色调，方便区分各个调用信息。
    const { fillColor, labelColor } = calculateColor(rect, this.color, this.hue, this.itemStyle, this.isDark);
    const actFillColor = rect?.fillColor || this.itemStyle?.calcFillColor?.(rect) || fillColor;
    rect.actFillColor = actFillColor;
    // 当前点击选中的 rect（点 reset 回到 root 的情况不算，避免 root 带描边）
    const isCurrentFlame = this.currentFlame?.id === rect?.id && !this.isClickReset;
    // 高亮语义（对齐 v2 MR!350，相比 MR!349 做了反转）：
    // 命中的 rect 保持原色，未命中的 rect 半透明淡出，突出搜索结果；
    // 描边只给「当前选中」的 rect，并按主题取黑/白。
    if (this.highlightRects.size > 0 && !this.highlightRects.has(rect)) {
      // 0.3 而非 0.5：未命中项淡出得更彻底，高亮结果更突出（对齐 v2 MR!351 高亮时调低透明度）
      ctx.fillStyle = hex2Rgba(actFillColor, 0.3);
    } else {
      ctx.fillStyle = actFillColor;
      if (isCurrentFlame) {
        ctx.strokeStyle = this.isDark ? '#fff' : '#000';
      }
    }
    // 淡出改用 hex2Rgba 表达，不再用 globalAlpha（对齐 v2 MR!350），
    // 否则会与上面的半透明填充叠加导致二次变淡
    ctx.fillRect(rect.startX, rect.startY, rect.width * this.drawPercent, this.rectHeight);
    // 绘制选中描边
    if (isCurrentFlame) {
      ctx.strokeRect(rect.startX, rect.startY, rect.width * this.drawPercent, this.rectHeight);
    }
    ctx.closePath();
    if (!this.labelConfig?.show || this.rectHeight < this.theme.minRectTextShow) {
      return;
    }
    const actLabelColor = hex2Rgba((this.labelConfig?.color || labelColor || this.theme.color), 0.6);
    rect.actLabelColor = actLabelColor;
    // 绘制文本
    const text = this.labelConfig?.formatter?.(rect) || rect.name;
    const font = `${this.labelConfig?.fontSize || this.theme?.textSize}px ${DEFAULT_FONT_FAMILY}`;
    const textRender = new RotateTextRender(ellipsisText(text, font, rect.width));
    textRender.setPosition(rect.startX, rect.startY + this.rectHeight / 2, '', 'middle');
    textRender.setColor(actLabelColor);
    textRender.setFont(font);
    textRender.draw(ctx);
  }
  /**
   * 判断当前鼠标位置所处的矩形区域
   */
  public calculateRectInPoint(point: Point, isClick = false) {
    let rect: FlameRectItem = null;
    // 判断是否为reset：回到 root，并标记本次是 reset 触发（对齐 v2 MR!350）
    if (isClick && this.judgePointInReset(point)) {
      return { rect: this.data, tooltipInfo: this.buildTooltipInfo(this.data), isClickReset: true };
    }

    const judgeRect = (item) => {
      if (rect) return;
      if (this.judgePointInRect(point, item)) {
        rect = item;
        return ;
      }
      item?.children?.forEach((child) => {
        judgeRect(child);
      });
    };
    judgeRect(this.data);
    // 显式补 isClickReset:false，保证两个 return 分支的类型一致，
    // 调用方才能安全解构（v2 只在 reset 分支返回该字段）
    return { rect, tooltipInfo: this.buildTooltipInfo(rect), isClickReset: false };
  }
  private judgePointInReset(point: Point) {
    if (!this.resetRender) return false;
    // eslint-disable-next-line max-len
    if (point?.x >= this.resetRender.x && point?.y >= this.resetRender.y && point?.x <= this.resetRender.x + this.resetRender?.size?.width && point?.y <= this.resetRender.y + this.resetRender?.size?.height) {
      return true;
    }
    return false;
  }
  private judgePointInRect(point: Point, rect: FlameRectItem) {
    if (!rect) return false;
    // eslint-disable-next-line max-len
    if (point?.x >= rect.startX && point?.y >= rect.startY && point?.x <= rect.startX + rect.width && point?.y <= rect.startY + this.rectHeight) {
      return true;
    }
    return false;
  }
  public buildTooltipInfo(rect: FlameRectItem) {
    if (!rect) return null;
    const result = {
      ...rect,
      seriesType: 'flame',
      percent: +((rect.parentValue ?  rect.value / rect.parentValue : 1) * 100).toFixed(2),
    };
    return result;
  }
  /**
   * 点击矩形，将当前数据以及子数据宽度重新计算
   */
  public refreshRect(rect: FlameRectItem, isClickReset = false) {
    this.currentFlame = rect;
    this.isClickReset = isClickReset;
    const parentIds = [rect.parentId];

    // 获取当前currentFlame所有父级id，直到root
    let parentId = rect.parentId;
    while (parentId) {
      // 根据当前id找到父级id
      parentId = this.parentMap[parentId]?.[0];
      if (parentId) {
        parentIds.push(parentId);
      }
    }
    this.parentIds = parentIds;
    this.childIds = rect.children?.map(d => d.id) || [];
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'curFlame', source: this });
  }
  // 展示动画效果
  public beginAnimation(animationFlag: boolean) {
    if (!animationFlag) return;
    if (!this.isAnimation()) {
      return;
    }
    if (this.animation) {
      this.animation.cancel();
      this.animation = null;
    }

    const allTime = this.theme.animationTime;
    this.animation = new Animation(allTime, (timeFloat) => {
      if (this.calculateTime > allTime) {
        return;
      }
      let percent = timeFloat / allTime;
      if (timeFloat > allTime) {
        percent = 1;
      }
      this.drawPercent = percent;
      this.calculateTime = timeFloat;
      if (this.eventHandler) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
      }
    });
    if (!this.animation.hasRun()) {
      this.animation.run();
    }
  }

  /**
   * 高亮匹配 names 的所有 rect
   * 兼容 master 通用 highlight action：当参数非数组时视为 no-op（master 会对未匹配 pipeline 传入 (false, false) 布尔签名）
   * 对齐 v2 MR!349
   */
  public highlight(names?: string[] | any): void {
    if (!Array.isArray(names)) {
      return;
    }
    this.handleHighlight(names);
  }

  private handleHighlight(names: string[] = []) {
    this.highlightRects.clear();
    const findRectsByName = (item: FlameRectItem) => {
      if (!item) return;
      // 模糊匹配：rect 名字「包含」任一关键字即命中（对齐 v2 MR!350 的模糊搜索高亮）
      if (names.find(name => item.name?.includes(name))) {
        this.highlightRects.add(item);
      }
      item.children?.forEach(child => findRectsByName(child));
    };
    findRectsByName(this.data);
    // 触发重绘（对齐 master 属性变更事件机制）
    this.eventHandler?.dispatchPropertyChangeEvent({ type: 'highlight', source: this });
  }

  /**
   * 取消所有高亮
   * 由 master dispatchActionHandler 的 case 'downplay' 无可选链调用（pipelines.forEach(p => p.downplay())），必须实现
   */
  public downplay() {
    if (this.highlightRects.size === 0) return;
    this.highlightRects.clear();
    this.eventHandler?.dispatchPropertyChangeEvent({ type: 'downplay', source: this });
  }

  /**
   * 按 name 递归查找首个匹配的 rect（用于 dispatchAction 判断当前 flame 是否包含该 name）
   * 模糊匹配，与 handleHighlight 保持一致（对齐 v2 MR!350）
   */
  public findOneRectByName(name: string): FlameRectItem | undefined {
    const findRect = (item: FlameRectItem): FlameRectItem | undefined => {
      if (!item) return undefined;
      if (item.name?.includes(name)) return item;
      if (item.children) {
        for (const child of item.children) {
          const result = findRect(child);
          if (result) return result;
        }
      }
      return undefined;
    };
    return findRect(this.data);
  }

  /**
   * 重置：清空当前选中的 flame 与高亮，回到初始全量视图（对齐 v2 MR!350）
   * 由 dispatchAction({ type: 'reset' }) 驱动
   */
  public reset() {
    this.currentFlame = null;
    this.isClickReset = false;
    this.highlightRects.clear();
    this.eventHandler?.dispatchPropertyChangeEvent({ type: 'reset', source: this });
  }
}

defaultsManager.register(ChartFlame);
