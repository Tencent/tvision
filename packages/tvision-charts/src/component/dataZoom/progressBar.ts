import { COLOR_SERIE_1, DATAZOOM_HANDLE_COLOR } from 'tvision-token';
import { TOOLTIP_BACKGROUND_COLOR as TOOLTIP_BACKGROUND_COLOR_DARK } from 'tvision-token/esm/dark';
import { Paddings } from '../../interface/paddings';
import { OptionManager } from '../../option/optionManager';
import BasicRenderItem from '../../render/BasicRenderItem';
import { isNil } from '../../utils/commonUtil';
import { getPaddingFromArray, isInRect, roundRectPath } from '../../utils/drawUtil';
import { setCursorById } from '../../utils/styleUtil';

const DEFAULT_BUTTON_BORDER_COLOR = COLOR_SERIE_1;
const DEFAULT_BUTTON_BORDER_WIDTH = 1;
const DEFAULT_BUTTON_WIDTH = 12;
const DEFAULT_BUTTON_HEIGHT = 12;
const DEFAULT_BAR_BACKGROUND_COLOR = COLOR_SERIE_1;
const DEFAULT_BAR_BORDER_COLOR = COLOR_SERIE_1;
const DEFAULT_BAR_OPACITY = 0.15;
const DEFAULT_BAR_BORDER_OPACITY = 0.3;


type ProgressBarValue = [number, number];
interface ProgressBarButtonStyle {
  width?: number;
  height?: number;
  borderWidth?: number;
  borderColor?: string;
  backgroundColor?: string;
}
interface ProgressBarStyle {
  height?: number;
  borderWidth?: number;
  borderColor?: string;
  backgroundColor?: string;
  opacity?: number;
}
interface ProgressBarOptionNew {
  parentDom: HTMLElement;
  optionManager: OptionManager;
  /** 缩略轴区域x轴坐标 */
  x: number;
  /** 缩略轴区域y轴坐标 */
  y: number;
  /** 缩略轴区域宽度 */
  width: number;
  /** 缩略轴区域高度，不传则由内容决定高度 */
  height?: number;
  /** 缩略轴左右端数值 */
  value?: ProgressBarValue;
  /** 缩略轴数值变化回调 */
  onValueChange?: (value: ProgressBarValue) => void;
}

export default class ProgressBar extends BasicRenderItem {
  name = 'progressBar';
  public buttonStyle: ProgressBarButtonStyle = {
    width: DEFAULT_BUTTON_WIDTH,
    height: DEFAULT_BUTTON_HEIGHT,
    borderWidth: DEFAULT_BUTTON_BORDER_WIDTH,
    borderColor: DEFAULT_BUTTON_BORDER_COLOR,
  };
  public progressStyle: ProgressBarStyle = {
    height: 8,
    backgroundColor: DEFAULT_BAR_BACKGROUND_COLOR,
    opacity: DEFAULT_BAR_OPACITY,
  };
  paddings: Paddings = {
    paddingTop: 8,
    paddingBottom: 2,
    paddingLeft: 0,
    paddingRight: 0,
  };
  public leftBtnValue = 0;
  public rightBtnValue = 1;
  /** 缩略轴矩形区域起点x */
  public x: number;
  /** 缩略轴矩形区域起点y */
  public y: number;
  /** 缩略轴矩形区域宽度 */
  public width: number;
  /** 缩略轴矩形区域高度 */
  public height: number;
  public lastPost: any;
  // 选中的左或右边的按钮
  public selectedBtn;
  // value改变后的回调
  public onValueChange;
  // 是否需要重新绘制
  // public needRefreshFlag = true;
  public refreshCallback;
  public option = null;
  // 类目轴的数据
  public xAxisData;
  public optionManager: OptionManager;
  // 不可见
  public inVisible;
  // 边界
  // public boundRect;
  public parentDom;
  public dataZoomOptions;
  public constructor(options: ProgressBarOptionNew) {
    super();
    const {
      parentDom,
      optionManager,
      x,
      y,
      width,
      height,
      value,
      onValueChange,
    } = options;
    this.parentDom = parentDom;
    this.option = null;
    this.optionManager = optionManager;

    this.dataZoomOptions = this.optionManager.getFromOption(['dataZoom', 1]);

    const {
      buttonStyle = {},
      progressStyle = {},
      padding,
      // FIXME: 下面几个是兼容旧配置，是否要保留兼容?
      btnStrokeColor,
      strokeColor,
      fillColor,
      height: userHeight, // NOTE: 原配置是定义整体datazoom的高度
      fillOpacity,
    } = this.dataZoomOptions || {};
    this.buttonStyle = Object.assign(this.buttonStyle, buttonStyle);
    this.progressStyle = Object.assign(this.progressStyle, progressStyle);
    if (!isNil(padding)) {
      this.paddings = getPaddingFromArray(padding);
    }
    if (!isNil(btnStrokeColor)) {
      this.buttonStyle.borderColor = btnStrokeColor;
    }
    if (!isNil(strokeColor)) {
      this.progressStyle.borderColor = strokeColor;
    }
    if (!isNil(fillColor)) {
      this.progressStyle.backgroundColor = fillColor;
    }
    if (!isNil(fillOpacity)) {
      this.progressStyle.opacity = fillOpacity;
    }
    if (!isNil(userHeight) || !isNil(height)) {
      const maxHeight = parseInt(userHeight || height || 0, 10);
      this.buttonStyle.width = Math.min(maxHeight, DEFAULT_BUTTON_WIDTH);
      this.buttonStyle.height = maxHeight;
      // this.progressHeight = progressHeight; // old
      // this.progressPadding = this.height * 0.1;
      this.progressStyle.height = maxHeight * 0.8; // 旧height配置则强制为旧的比例逻辑
    }

    this.width = width || 0;
    this.height = Math.max(this.buttonStyle.height + this.buttonStyle.borderWidth * 2, this.progressStyle.height)
      + this.paddings.paddingTop + this.paddings.paddingBottom;
    this.x = x || 0;
    this.y = y || 0;

    this.leftBtnValue = value[0] || 0;
    this.rightBtnValue = value[1] || 1;
    this.lastPost = null;
    this.onValueChange = function (value: ProgressBarValue) {
      onValueChange(value);
    };
    this.mousedownListener = this.mousedownListener.bind(this);
    this.mousemoveListener = this.mousemoveListener.bind(this);
    this.mouseupListener = this.mouseupListener.bind(this);
    this.mouseleaveListener = this.mouseleaveListener.bind(this);

    this.inVisible = false;
  }

  public applySize() {
    if (this.isVisible()) {
      const region = this.getRegion();
      return {
        width: region.width,
        height: region.height,
      };
    }
    return { width: 0, height: 0 };
  }

  // public beforeDraw(ctx) {
  //   const boundRect = this.getRect();
  //   if (validateRect(boundRect) && ctx) {
  //     ctx.save();
  //     ctx.clearRect(boundRect.x, boundRect.y, boundRect.width, boundRect.height);
  //     ctx.restore();
  //   }
  // }

  /**
   *x和y是否在左侧按钮的范围内
   * @param x
   * @param y
   * @returns
   */
  private isInLeftBtn(x, y) {
    const leftX = this.x + this.paddings.paddingLeft + this.leftBtnValue * this.getProgressLength();
    const leftY = this.y + (this.height - this.getBtnHeight()) / 2;
    const result = isInRect({
      x: leftX,
      y: leftY,
      width: this.getBtnWidth(),
      height: this.getBtnHeight(),
    }, x, y);
    return result;
  }

  /**
   * x和y是否在右侧按钮的范围内ß
   * @param x
   * @param y
   * @returns
   */
  private isInRightBtn(x, y) {
    const rightX = this.x + this.paddings.paddingLeft
      + this.rightBtnValue * this.getProgressLength() + this.getBtnWidth();
    const rightY = this.y + (this.height - this.getBtnHeight()) / 2;

    return isInRect({
      x: rightX,
      y: rightY,
      width: this.getBtnWidth(),
      height: this.getBtnHeight(),
    }, x, y);
  }

  /**
   * x y是否在轨道区域内
   * @param x
   * @param y
   * @returns
   */
  private isInProgress(x, y) {
    const px = this.x + this.paddings.paddingLeft
      + this.getBtnWidth() + this.getProgressLength() * this.leftBtnValue;
    const py = this.y
      + (this.height - this.progressStyle.height) / 2;
    const width = (this.rightBtnValue - this.leftBtnValue) * this.getProgressLength();
    const height = this.progressStyle.height;
    return isInRect({ x: px, y: py, width, height }, x, y);
  }

  public getProgressLength() {
    return this.width - 2 * this.getBtnWidth() - this.paddings.paddingRight - this.paddings.paddingLeft;
  }

  public setCursorStyle(dom, x, y) {
    if (isInRect(this.getRectExtend(), x, y)) {
      if (this.isInLeftBtn(x, y) || this.isInProgress(x, y) || this.isInRightBtn(x, y)) {
        setCursorById(dom, 'ew-resize');
      } else {
        setCursorById(dom, 'default');
      }
    }
  }

  public mousemoveListener(e) {
    if (this.inVisible) {
      return;
    }
    const event = window.event || e;
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    this.setCursorStyle(this.parentDom, x, y);

    if (this.lastPost && this.selectedBtn) {
      const offsetX = x - this.lastPost.x;
      if (offsetX !== 0) {
        let value = offsetX / this.getProgressLength();
        if (this.selectedBtn === 'left') {
          // 移动左侧按钮
          this.setLeftBtnValue(this.leftBtnValue + value);
        } else if (this.selectedBtn === 'right') {
          // 移动右侧按钮
          this.setRightBtnValue(this.rightBtnValue + value);
        } else if (this.selectedBtn === 'progress') {
          // 需要同时移动左右按钮
          if (value < 0) {
            value = this.leftBtnValue + value >= 0 ? value : -this.leftBtnValue;
          } else {
            value = this.rightBtnValue + value >= 1 ? 1 - this.rightBtnValue : value;
          }
          this.setLeftBtnValue(this.leftBtnValue + value);
          this.setRightBtnValue(this.rightBtnValue + value);
        }
        if (this.validate()) {
          this.lastPost = { x, y };
        }
        this.onValueChange([this.leftBtnValue, this.rightBtnValue]);
      }
    }
  }

  // public needRefresh() {
  //   return this.needRefreshFlag;
  // }

  public mouseleaveListener() {
    this.lastPost = null;
    this.selectedBtn = null;
  }

  public mousedownListener(e) {
    const event = window.event || e;
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    this.lastPost = { x, y };
    if (this.isInLeftBtn(x, y)) {
      // 选中的是左侧按钮
      this.selectedBtn = 'left';
    } else if (this.isInRightBtn(x, y)) {
      // 选中的是右侧按钮
      this.selectedBtn = 'right';
    } else if (this.isInProgress(x, y)) {
      this.selectedBtn = 'progress';
    } else {
      this.selectedBtn = null;
      this.lastPost = null;
    }
  }

  public mouseupListener() {
    this.lastPost = null;
    this.selectedBtn = null;
  }

  public getBtnWidth() {
    return this.buttonStyle.width + this.buttonStyle.borderWidth * 2;
  }

  public getBtnHeight() {
    return this.buttonStyle.height + this.buttonStyle.borderWidth * 2;
  }

  public setBtnHeight(height) {
    this.buttonStyle.height = height;
    this.setNeedRecalculate(true);
  }

  public onNeedRefresh(callback) {
    this.refreshCallback = callback;
  }

  public fireDirty() {
    this.dirtyItself();
  }

  public validate() {
    if (
      this.leftBtnValue <= 1
      && this.leftBtnValue >= 0
      && this.rightBtnValue >= this.leftBtnValue
      && this.rightBtnValue <= 1
    ) {
      return true;
    }
    return false;
  }

  public normalizeValue() {
    if (this.leftBtnValue < 0) {
      this.leftBtnValue = 0;
    } else if (this.leftBtnValue > 1) {
      this.leftBtnValue = 1;
    } else if (typeof this.leftBtnValue !== 'number') {
      this.leftBtnValue = 0;
    }

    if (this.rightBtnValue < this.leftBtnValue) {
      this.rightBtnValue = this.leftBtnValue;
    } else if (this.rightBtnValue > 1) {
      this.rightBtnValue = 1;
    } else if (typeof this.rightBtnValue !== 'number') {
      this.rightBtnValue = this.leftBtnValue;
    }
  }

  public setLeftBtnValue(value) {
    let val = value;
    if (val < 0) {
      val = 0;
    } else if (val > this.rightBtnValue) {
      val = this.rightBtnValue;
    } else if (val > 1) {
      val = 1;
    }
    this.leftBtnValue = val;
    this.fireDirty();
  }

  public getLeftBtnValue() {
    return this.leftBtnValue;
  }

  public setRightBtnValue(value) {
    let val = value;
    if (val < 0) {
      val = 0;
    } else if (val < this.leftBtnValue) {
      val = this.leftBtnValue;
    } else if (val > 1) {
      val = 1;
    }
    this.rightBtnValue = val;
    this.fireDirty();
  }

  public getRightBtnValue() {
    return this.rightBtnValue;
  }

  /** 获取矩形区域（稍微扩大点） */
  public getRectExtend() {
    return {
      x: this.x - 10,
      y: this.y - 10,
      width: this.width + 20,
      height: this.height + 20,
    };
  }

  /** 获取缩略轴的矩形区域(包括padding) */
  public getRegion() {
    // 矩形区域
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  public repaint() {
    this.fireDirty();
  }
  public setVisible(flag) {
    this.inVisible = !flag;
    if (flag) {
      this.fireDirty();
    }
  }

  public isVisible() {
    return !this.inVisible;
  }

  public draw(ctx) {
    if (this.inVisible) {
      return;
    }

    this.normalizeValue();
    this.drawBackground(ctx);
    this.drawButton(ctx);
  }

  public drawButton(ctx) {
    const progressLength = this.getProgressLength();
    const {
      width: contentWidth,
      height: contentHeight,
      borderColor: buttonBorderColor = DEFAULT_BUTTON_BORDER_COLOR,
      borderWidth: buttonBorderWidth = DEFAULT_BUTTON_BORDER_WIDTH,
      backgroundColor: buttonBackgroundColor,
    } = this.buttonStyle;
    // 深色模式手柄圆心使用 Tooltip 背景色（neutral2-tooltipbg），避免漏出下方轨道
    const resolvedButtonBackgroundColor = buttonBackgroundColor
      || (this.optionManager.isDarkTheme() ? TOOLTIP_BACKGROUND_COLOR_DARK : DATAZOOM_HANDLE_COLOR);
    const buttonWidth = this.getBtnWidth();

    // leftButton
    const leftBtnX = this.x + this.paddings.paddingLeft
      + progressLength * this.leftBtnValue
      + buttonBorderWidth; // 需要算上button边框
    const leftBtnY = this.y + this.paddings.paddingTop;
    ctx.save();
    ctx.beginPath();
    roundRectPath(
      ctx, leftBtnX, leftBtnY,
      contentWidth, contentHeight, contentWidth / 2, buttonBorderWidth,
    );
    ctx.closePath();
    ctx.fillStyle = resolvedButtonBackgroundColor;
    ctx.fill();
    ctx.strokeStyle = buttonBorderColor;
    ctx.stroke();
    ctx.restore();

    // rightButton
    const rightBtnX = this.x + this.paddings.paddingLeft + buttonWidth + progressLength * this.rightBtnValue;
    const rightBtnY = this.y + this.paddings.paddingTop;
    ctx.save();
    ctx.beginPath();
    roundRectPath(
      ctx, rightBtnX, rightBtnY,
      contentWidth, contentHeight, contentWidth / 2, buttonBorderWidth,
    );
    ctx.closePath();
    ctx.fillStyle = resolvedButtonBackgroundColor;
    ctx.fill();
    ctx.strokeStyle = buttonBorderColor;
    ctx.stroke();
    ctx.restore();
  }

  public drawBackground(ctx) {
    /* 节省性能，所以注释掉
    // FIXME
    const seriesData = this.optionManager.getSeriesDataByIndex(0);
    // let indexSize = seriesData.length - 1;
    const range = getValueRange([seriesData]);
    // indexSize = indexSize < 0 ? 0 : indexSize;
    const source = {
      x: 0,
      y: 0,
      width: seriesData.length - 1,
      height: range.max - range.min,
    };
    const target = {
      x: this.x + this.btnWidth,
      y: this.y + this.height - this.progressPadding,
      width: this.getProgressLength(),
      height: this.height - 2 * this.progressPadding,
    };
    const worldMatrix = createWorldMatrix(source, target, true);
    const pStart = pointMultiplyMatrix({ x: 0, y: 0 }, worldMatrix);
    const pEnd = pointMultiplyMatrix({ x: seriesData.length - 1, y: 0 }, worldMatrix);
    const points: any = [];

    if (seriesData && seriesData.length > 0) {
      for (let i = 0; i < seriesData.length; i++) {
        const p = { x: i, y: seriesData[i] };
        const p1 = pointMultiplyMatrix(p, worldMatrix);
        points.push(p1);
      }
      // 开始填充
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);
      for (let i = 0; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.lineTo(pEnd.x, pEnd.y);
      ctx.closePath();
      ctx.fillStyle = '#E7E7E7';
      ctx.globalAlpha = 0.8;
      ctx.fill();
      ctx.restore();
      // 开始描边
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.strokeStyle = '#D6D6D6';
      ctx.stroke();
      ctx.closePath();
      ctx.restore();
    }
    */
    const {
      borderColor,
      backgroundColor,
      opacity = 1,
    } = this.progressStyle;
    const { width: buttonWidth } = this.buttonStyle;

    ctx.save();
    ctx.beginPath();
    ctx.rect(
      this.x + this.paddings.paddingLeft + this.getBtnWidth() / 2, // 两边稍微画长一点，不会有断层
      this.y + this.paddings.paddingTop + (this.buttonStyle.height - this.progressStyle.height) / 2,
      this.getProgressLength() + buttonWidth, // 由于一边画长了按钮宽度一半，长度增加一个按钮的宽度
      this.progressStyle.height,
    );
    ctx.closePath();
    ctx.lineWidth = 1;
    ctx.strokeStyle = borderColor || DEFAULT_BAR_BORDER_COLOR;
    // 用户没有设置边框颜色时，默认边框颜色为当前主题色+固定的透明度
    ctx.globalAlpha = borderColor ? 1 : DEFAULT_BAR_BORDER_OPACITY;
    ctx.stroke();
    ctx.restore();

    // 填充左右按钮之间的轨道区域
    ctx.save();
    ctx.beginPath();
    ctx.rect(
      this.x + this.paddings.paddingLeft + this.getBtnWidth() / 2 + this.getProgressLength() * this.leftBtnValue,
      this.y + this.paddings.paddingTop + (this.buttonStyle.height - this.progressStyle.height) / 2,
      this.getProgressLength() * (this.rightBtnValue - this.leftBtnValue) + buttonWidth,
      this.progressStyle.height,
    );
    ctx.closePath();
    ctx.fillStyle = backgroundColor;
    ctx.globalAlpha = opacity;
    ctx.fill();
    ctx.restore();
  }
}
