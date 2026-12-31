import { get, getColorGradation, getMin, isNum } from '../../utils/commonUtil';
import { drawSectorExt, getTextSize, roundRectPath, drawText } from '../../utils/drawUtil';
import Animation from '../../animation/animation';
import Pipeline from '../../interface/pipeline';
import ChartPieGroup from './chartPieGroup';
import { ElementUI } from '../../interface/elementUI';
import { TWO_PI } from '../../utils/constant';
import { OptionManager } from '../../option/optionManager';
import defaultsManager from '../../option/defaults';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultLightTooltipFormatter, getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import { PieSeries } from '../../export/series/pie';
import { LABEL_COLOR, LABEL_FONT_SIZE, LABEL_LINEHEIGHT, LABEL_LINE_COLOR, TOOLTIP_TEXT_MARGIN } from 'tvision-token';

const extendsLength = 1;
export class ChartPie extends Pipeline implements ElementUI {
  static readonly type = 'pie';
  static readonly defaultSerie: Omit<PieSeries, 'type'> = {
    //  半径
    radius: ['60%'],
    // label配置
    label: {
      // 是否可见
      show: false,
      // label布局在内部或外部
      layout: 'outer',
      formatters: {
        normal(param) {
          return [
            {
              text: `${param.percent}%`,
              font: `${LABEL_FONT_SIZE}px/${LABEL_LINEHEIGHT}px`,
              color: LABEL_COLOR,
            },
          ];
        },
      },
    },
    // label的连线
    labelLine: {
      normal: {
        // 是否可见
        show: true,
        // 线的样式
        lineStyle: {
          color: LABEL_LINE_COLOR,
        },
      },
    },
    scaleSize: 5,
  };
  static readonly customs = {
    legend: {
      // 图例的形状
      icon: 'round',
    },
    // toolti的配置
    tooltip: {
      formatter(params) {
        const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'pie') || [];
        const [param] = legalSeries;
        let header = '';
        let list = [];
        if (get(param, 'merged')) {
          header = get(param, 'name', '');
          list = param.merged.map((data) => {
            const value = `${data.value}${data.percent ? ` (${data.percent}%)` : ''}`;
            return [
              getDefaultTooltipMarker({
                seriesType: 'pie',
                color: data.color,
              }),
              data.name,
              `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
            ];
          });
        } else {
          const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`;
          list.push([
            param.marker,
            param.name,
            `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
          ]);
        }
        return getDefaultLightTooltipFormatter({
          header,
          list,
        });
      },
    },
  };
  public value;
  // legend的名字
  public name;
  // serie的名字
  public seriesName;
  // serie的索引
  public seriesIndex;
  // dataindex
  public dataIndex;
  // 数据
  public data;
  /** 数据在所有可见数据中总和的占比 */
  public percent: number;
  // 角度
  public angle;
  // 开始角度
  public startAngle;
  // 是否可见
  public invisible: boolean;
  // 是否将要隐藏
  public willInvisible: boolean;
  // 当前渲染的角度
  public runningAngle;
  // 颜色
  public color;
  public extendsLength;
  public pieEventHandler;
  // 是否开启动画
  public enableAnimation;
  // 外半径
  public radiusOuter;
  // 半径的动画
  public radiusAnimation;
  // 角度的动画
  public angleAnimation;
  // 父节点
  public parent: ChartPieGroup;
  public scaleSize: number | null;
  /** 被合并处理的数据集合 */
  public mergedData;
  public hover: boolean;
  public selected = false;
  public optionManager: OptionManager;
  public constructor(name, value, data) {
    super();
    this.setName(name);
    this.setValue(value);
    this.setData(data);
    this.setMergedData(data?.merged);
    this.invisible = false;
    this.willInvisible = false;
    this.runningAngle = 0;
    this.color = '#000';
    this.extendsLength = 0;
    this.radiusOuter = 0;
    this.enableAnimation = true;
    this.hover = false;
    this.scaleSize = null;
    this.percent = 0;
  }

  public ignoreCanvasSizeChange(): boolean {
    return true;
  }
  public setOptionManager(optionManager: OptionManager) {
    this.optionManager = optionManager;
  }
  public getOptionManager() {
    return this.optionManager;
  }
  /**
   * 设置名称
   * @param name
   */
  public setName(name) {
    this.name = name;
  }
  /**
   * 获取名称
   * @returns
   */
  public getName() {
    return this.name;
  }
  /**
   * 设置data
   * @param data
   */
  public setData(data) {
    this.data = data;
  }
  /**
   * 获取data
   * @returns
   */
  public getData() {
    return this.data;
  }
  public setPercent(percent) {
    this.percent = percent;
  }
  public getPercent() {
    return this.percent;
  }
  public setMergedData(data) {
    this.mergedData = data || null;
  }
  public getMergedData() {
    return this.mergedData;
  }
  /** 根据当前扇区颜色，来设置每个已合并数据的颜色 */
  public setMergedDataColor(color: string) {
    if (!this.data || !this.mergedData) return;
    const isDark = this.optionManager.isDarkTheme();
    const { length } = this.mergedData;
    this.mergedData.forEach((data, index) => {
      // eslint-disable-next-line no-param-reassign
      data.color = getColorGradation(
        color,
        (length - 1 - index) / (length - 1),
        isDark,
      );
    });
  }
  /**
   * 设置父节点
   * @param parent
   */
  public setParent(parent) {
    this.parent = parent;
  }
  /**
   * 高亮
   * @param isHide
   */
  public highlight(isHide) {
    this.setVisible(!isHide, false);
  }
  /**
   * 获取父节点
   * @returns
   */
  public getParent() {
    return this.parent;
  }
  /**
   * 设置serie的索引
   * @param seriesIndex
   */
  public setSeriesIndex(seriesIndex) {
    this.seriesIndex = seriesIndex;
  }
  /**
   * 获取serie的索引
   * @returns
   */
  public getSeriesIndex() {
    return this.seriesIndex;
  }
  /**
   * 获取serie的名称
   * @returns
   */
  public getSeriesName() {
    return this.seriesName;
  }
  public getScaleSize(): number | null {
    return this.scaleSize;
  }
  public setScaleSize(scaleSize: number | null) {
    this.scaleSize = scaleSize;
  }
  public setSeriesName(seriesName) {
    this.seriesName = seriesName;
  }
  public setValue(value) {
    if (!isNum(value)) {
      throw 'value is can\'t convert to number!';
    }
    this.value = parseFloat(value);
  }
  public getValue() {
    return this.value;
  }
  /**
   * 设置data的索引
   * @param index
   */
  public setDataIndex(index) {
    this.dataIndex = index;
  }
  /**
   * 获取data的索引
   * @returns
   */
  public getDataIndex() {
    return this.dataIndex;
  }
  public isInSector(x, y) {
    const r = Math.sqrt(x * x + y * y);
    if (r == 0) {
      return true;
    }
    const cos = x / r;
    let angle = Math.acos(cos);
    if (y < 0) {
      angle = TWO_PI - angle;
    }
    // 让角度落在0-2π，单
    const startAngle = this.normalAngle(this.startAngle);
    const endAngle = startAngle + this.angle;
    // 因为startAngle限定在0-2π，又因为angle有可能是负数，需要多次判断
    if (
      this.isInRange(startAngle, endAngle, angle - TWO_PI)
      || this.isInRange(startAngle, endAngle, angle)
      || this.isInRange(startAngle, endAngle, angle + TWO_PI)
    ) {
      return true;
    }
    return false;
  }
  /**
   * 是否在范围内
   * @param startAngle
   * @param endAngle
   * @param angle
   * @returns
   */
  public isInRange(startAngle, endAngle, angle) {
    return startAngle <= angle && angle <= endAngle;
  }
  /**
   * 规范化角度
   * @param angle
   * @returns
   */
  public normalAngle(angle) {
    let newAngle = angle;
    if (angle > Math.PI * 2) {
      newAngle = angle - Math.PI * 2;
    } else if (angle < 0) {
      newAngle = angle + Math.PI * 2;
    }
    return newAngle;
  }
  /**
   * 设置开始角度
   * @param angle
   */
  public setStartAngle(angle) {
    this.startAngle = angle;
  }
  /**
   * 获取开始角度
   * @returns
   */
  public getStartAngle() {
    return this.startAngle;
  }
  /**
   * 设置角度
   * @param angle
   * @param startAnimation
   */
  public setAngle(angle, startAnimation = true) {
    if (this.angle != angle) {
      this.angle = angle;
      if (startAnimation) {
        this.beginAngleAnimation();
      }
    }
  }
  /**
   * 获取角度
   * @returns
   */
  public getAngle() {
    return this.angle;
  }
  /**
   * 设置可见性
   * @param flag
   * @param notFire
   */
  public setVisible(flag: boolean, notFire) {
    if (flag !== this.invisible) return;
    if (flag === true) {
      this.invisible = false;
      this.willInvisible = false;
    } else {
      this.willInvisible = true;
      this.invisible = true;
      this.setAngle(0, true);
      this.runningAngle = 0;
    }
    if (!notFire) {
      // 发消息让ChartPieGroup重新计算角度
      this.pieEventHandler.dispatchPropertyChangeEvent({ type: 'needCalculateAngle', source: this });
    }
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return !this.invisible;
  }
  // 判断是否将要隐藏
  public isWillInvisible() {
    return this.isVisible() && this.willInvisible;
  }
  /**
   * 获取用来绘制的角度
   * @returns
   */
  public getAngleForDraw() {
    return this.runningAngle;
  }
  /**
   * 设置颜色
   * @param color
   */
  public setColor(color) {
    this.color = color;
    this.setMergedDataColor(color);
  }
  /**
   * 获取颜色
   * @returns
   */
  public getColor() {
    return this.color;
  }
  public setPieEventHandler(eventHandler) {
    this.pieEventHandler = eventHandler;
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    if (this.parent instanceof ChartPieGroup) {
      return this.parent.getRect();
    }
  }
  /**
 * 把百分比转成像素
 * @param all
 * @param percent
 * @returns
 */
  public convert(all, percent) {
    if (typeof percent === 'number') {
      return percent;
    }
    if (typeof percent === 'string') {
      return (all * parseFloat(percent)) / 100;
    }
    return percent;
  }
  /**
 * 绘制图例
 * @param ctx
 * @param legendItem
 */
  public drawLegend(ctx, legendItem) {
    const color = legendItem.getColor();
    const font = legendItem.getFont();
    const rect = legendItem.getRect();
    const text = legendItem.getName();
    const textSize = getTextSize(text, font);
    const colorPaddingLR = 5;
    const colorPaddingTB = 2;
    const colorWidth = rect.width - textSize.width - 2 * colorPaddingLR;
    if (colorWidth > 0) {
      ctx.save();
      roundRectPath(
        ctx,
        rect.x + colorPaddingLR,
        rect.y + colorPaddingTB,
        colorWidth,
        rect.height - 2 * colorPaddingTB,
        2,
      );
      ctx.fillStyle = legendItem.isDisable() ? '#ccc' : color;
      ctx.fill();
      ctx.restore();
    }
    if (rect.width > textSize.width) {
      const x = rect.x + rect.width - textSize.width;
      drawText(ctx, text, x, rect.y, legendItem.isDisable() ? '#ccc' : '#000', font);
    }
  }

  /**
   * 获取当前绘制的角度
   * @returns
   */
  public getNowAngle() {
    let { angle } = this;
    if (this.isAnimation()) {
      angle = this.getAngleForDraw();
    }
    return angle;
  }

  /**
   * 获取当前的外圆半径
   * @returns radiusOuter:number
   */
  public getNowRadiusOuter() {
    const all = Math.min(this.parent.rect.width, this.parent.rect.height) / 2;
    const radiusOuter = this.convert(all, this.parent.radiusOuter);
    if (['radius', 'area'].includes(this.parent.roseType)) {
      // 如果是玫瑰图类型的话，则需要按照value和最大值的比例来计算外圆的半径
      const radiusInner = this.convert(all, this.parent.radiusInner);
      const s = radiusInner ? radiusOuter - radiusInner : radiusOuter;
      return (radiusInner || 0) + (s * this.value) / this.parent.maxValue;
    }
    return radiusOuter;
  }
  /**
 * 绘制方法
 * @param ctx
 * @param x
 * @param y
 * @param radiusInner
 * @param radiusOuter
 * @param parent
 * @param borderWidth
 * @param borderColor
 * @param borderRadius
 */
  public draw(ctx, x, y, radiusInner, radiusOuter, parent, borderWidth = 0, borderColor = '', borderRadius = 0) {
    if (parent instanceof ChartPieGroup) {
      const angle = this.getNowAngle();
      const radius = radiusOuter + this.extendsLength + (this.isSelected() ? this.getSelectedExtendLength() : 0);
      drawSectorExt(
        ctx,
        x,
        y,
        [radiusInner, radius],
        this.startAngle,
        this.startAngle + angle,
        this.color,
        false,
        borderWidth,
        borderColor,
        borderRadius,
      );
    }
  }
  /**
   * 创建动画
   * @returns
   */
  public beginAngleAnimation() {
    if (!this.isAnimation()) {
      return;
    }
    // 角度从0变化到angle的动画
    if (this.angleAnimation) {
      this.angleAnimation.cancel();
      this.angleAnimation = null;
    }
    if (!this.enableAnimation) {
      this.runningAngle = this.angle;
      return;
    }
    const allTime = 500;
    const offset = this.angle - this.runningAngle;
    const begin = this.runningAngle;
    this.angleAnimation = new Animation(allTime, (timeFloat) => {
      const percent = timeFloat / allTime;
      const delta = percent * offset;
      this.runningAngle = begin + delta;
      if (timeFloat >= allTime) {
        this.runningAngle = this.angle;
      }
      this.pieEventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
    }, {}, () => {
      this.willInvisible && (this.invisible = true);
      this.willInvisible = false;
    });
    if (!this.angleAnimation.hasRun()) {
      this.angleAnimation.run();
    }
  }
  /**
   * 从父节点获取半径
   * @returns
   */
  public getRadiusFromParent() {
    if (this.parent instanceof ChartPieGroup) {
      const { rect } = this.parent;
      const all = getMin(rect.width, rect.height) / 2;
      const radius = this.convert(all, this.parent.radiusOuter);
      return radius;
    }
    return 0;
  }
  /**
   * 获取半径动画扩展的尺寸
   * @returns
   */
  public getAnimationExtendLength() {
    if (this.getScaleSize())  return this.getScaleSize();
    const maxRadius = this.getRadiusFromParent() * 0.015;
    const eLength = maxRadius == 0 || !isNum(maxRadius) ? extendsLength : maxRadius;
    return eLength;
  }

  public getSelectedExtendLength() {
    if (this.getScaleSize())  return this.getScaleSize();
    const maxRadius = this.getRadiusFromParent() * 0.015;
    const eLength = maxRadius == 0 || !isNum(maxRadius) ? extendsLength : maxRadius;
    return eLength;
  }

  public setHover(flag: boolean) {
    this.hover = flag;
  }

  public setSelected(flag, notFire = false) {
    if (this.selected !== flag) {
      this.selected = flag;
      if (!notFire) {
        this.pieEventHandler.dispatchPropertyChangeEvent({ type: 'selected', source: this });
      }
    }
  }

  public isSelected() {
    return this.selected;
  }

  /**
 * 处理鼠标mouseenter事件
 * @returns
 */
  public onEnter() {
    // 鼠标进入扇形区域的动画
    if (this.radiusAnimation) {
      this.radiusAnimation.cancel();
      this.radiusAnimation = null;
    }
    if (!this.enableAnimation) {
      return;
    }

    const eLength = this.getAnimationExtendLength();
    const allTime = 2000;
    this.radiusAnimation = new Animation(allTime, (timeFloat) => {
      const percent = timeFloat / allTime;
      this.extendsLength += percent * eLength;
      if (this.extendsLength > eLength) {
        this.extendsLength = eLength;
      }
      if (this.pieEventHandler) {
        this.pieEventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
      }
    });
    this.setHover(true);
    if (!this.radiusAnimation.hasRun()) {
      this.radiusAnimation.run();
    }
  }
  /**
   * 处理鼠标mouseleave
   * @returns
   */
  public onLeave() {
    // 鼠标离开扇形区域的动画
    if (this.radiusAnimation) {
      this.radiusAnimation.cancel();
      this.radiusAnimation = null;
    }
    if (!this.enableAnimation) {
      return;
    }
    const allTime = 2000;
    const eLength = this.getAnimationExtendLength();
    this.radiusAnimation = new Animation(allTime, (timeFloat) => {
      const percent = timeFloat / allTime;
      this.extendsLength -= percent * eLength;
      if (this.extendsLength < 0) {
        this.extendsLength = 0;
      }
      if (this.pieEventHandler) {
        this.pieEventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
      }
    });
    this.setHover(false);
    if (!this.radiusAnimation.hasRun()) {
      this.radiusAnimation.run();
    }
  }
  /**
   * 销毁方法
   */
  public destroy() {
    if (this.radiusAnimation) {
      this.radiusAnimation.cancel();
      this.radiusAnimation = null;
    }
    if (this.angleAnimation) {
      this.angleAnimation.cancel();
      this.angleAnimation = null;
    }
  }
  /**
   * 处理tooltip信息
   * @returns
   */
  public buildTooltipInfo() {
    const percent = Math.round(this.getPercent() * 10000) / 100;
    const result: GraphTooltipFormatterParam = {
      seriesType: 'pie',
      seriesIndex: this.getSeriesIndex(),
      seriesName: this.getSeriesName(),
      name: this.getName(),
      dataIndex: this.getDataIndex(),
      value: this.getValue(),
      color: this.getColor(),
      percent,
      marker: getDefaultTooltipMarker({
        seriesType: 'pie',
        color: this.getColor(),
      }),
      data: this.data,
    };
    if (this.data.merged) {
      const total = this.data.value;
      // @ts-ignore
      result.merged = this.data.merged.map(item => ({
        ...item,
        percent: total === 0 ? 0 : Math.round(item.value / total * percent * 100) / 100,
      }));
    }
    return result;
  }
}

defaultsManager.register(ChartPie);

