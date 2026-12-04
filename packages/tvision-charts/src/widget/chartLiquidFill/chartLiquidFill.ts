import {
  VALUE_BIG_FONT_SIZE,
} from 'tvision-token';
import { FONTGRAY_4, NEUTRAL_1 } from 'tvision-token/esm/light/base';
import { isPercent, isNum, get, assign, quicklyForEach, clone, getColorGradation, hex2Rgba } from '../../utils/commonUtil';
import Pipeline from '../../interface/pipeline';
import { HorizontalAlign, LIQUID_DEFAULT_COLOR, VerticalAlign } from '../../utils/constant';
import { cancelFrame, requestFrame } from '../../utils/trigger';
import PrimitivePoint from '../../interface/PrimitivePoint';
import defaultsManager from '../../option/defaults';
import { OptionManager } from '../../option/optionManager';
import MultiRotateTextRender, { filterMultiRotateTextRenderProps, normalUserParam } from '../../render/multiRotateTextRender';
import { clipDrawByPath } from '../../utils/drawUtil';

/** 波浪样式 */
interface WaveItemStyle {
  color: string;
  opacity: number;
}

/** 波浪配置 */
interface WaveData {
  direction: 'left' | 'right';
  value: number;
  itemStyle: {
    normal: WaveItemStyle;
  };
}

/**
 * 水波图表
 *
 * @export
 * @class ChartLiquidFill
 * @extends {Pipeline}
 */
export class ChartLiquidFill extends Pipeline {
  static readonly type = 'liquidFill';
  /** 数据系列的默认配置 */
  static readonly defaultSerie = {
    radius: '30%',
    center: ['50%', '50%'],
    outline: {
      show: true,
      borderDistance: 10,
      itemStyle: {
        opacity: 1,
        borderWidth: 4,
        shadowBlur: 0,
        borderColor: 'auto',
      },
    },
    direction: 'right',
    itemStyle: {
      normal: {
        color: 'auto',
        opacity: 1,
      },
    },
    waveAnimation: true,
    label: {
      formatters: {
        normal(param) {
          const value = isNum(param[0]) ? param[0] : param[0].value;
          return [
            // param 克隆自option.series[0].data
            {
              text: `${value * 100}%`,
              font: `${VALUE_BIG_FONT_SIZE}px/${VALUE_BIG_FONT_SIZE}px`,
              color: FONTGRAY_4, // FIXME: correct it
              // color: VALUE_BIG_COLOR,
            },
          ];
        },
      },
    },
  };
  static readonly customs = {
    tooltip: {
      axisPointer: {
        show: false,
      },
    },
  };

  public value;
  public radius;
  public height;
  public width;
  public needAnimation = true;
  public waveTimer: any = null;
  public offset: any = 0;
  public lastTime: any = new Date();
  public formatters;
  public serie;
  public visible = true;
  public labelPosition;
  public beginTime = new Date();
  public waveDatas: WaveData[] = [];
  private centerX;
  private centerY;
  private itemStyle;
  private direction;
  private optionManager;

  /**
   * Creates an instance of ChartLiquidFill.
   * @param {*} seriesItem
   * @memberof ChartLiquidFill
   */
  public constructor(seriesItem) {
    super();
    this.serie = seriesItem;
  }

  /**
   * 初始化波浪
   *
   * @param {*} seriesItem
   * @returns
   * @memberof ChartLiquidFill
   */
  public initWaves(seriesItem) {
    if (!seriesItem || !seriesItem.data) {
      return;
    }
    const { data } = seriesItem;
    this.waveDatas = [];
    let dataItems: any = [];
    if (!(data instanceof Array)) {
      dataItems = [data];
    } else {
      dataItems = data;
    }
    dataItems.forEach((obj) => {
      if (isNum(obj)) {
        const target: any = this.getWaveData();
        target.value = parseFloat(obj);
        this.waveDatas.push(target);
      } else if (isPercent(obj)) {
        const target: any = this.getWaveData();
        target.value = parseFloat(obj) / 100;
        this.waveDatas.push(target);
      } else if (isNum(obj.value)) {
        const target: any = this.getWaveData();
        target.value = parseFloat(obj) / 100;
        const result = assign(target, obj);
        result.value = parseFloat(obj.value);
        this.waveDatas.push(result);
      } else if (isPercent(obj.value)) {
        const target: any = this.getWaveData();
        target.value = parseFloat(obj) / 100;
        const result = assign(target, obj);
        result.value = parseFloat(obj.value) / 100;
        this.waveDatas.push(result);
      }
    });
  }

  /**
   * 设置位置
   *
   * @param {*} x
   * @param {*} y
   * @memberof ChartLiquidFill
   */
  public setPosition(x, y) {
    this.setCenterX(x);
    this.setCenterY(y);
  }

  /**
   * 设置半径
   *
   * @param {*} radius
   * @memberof ChartLiquidFill
   */
  public setRadius(radius) {
    if (this.radius != radius) {
      this.radius = radius;
    }
  }

  /**
   * 设置波形样式
   *
   * @param {*} itemStyle
   * @memberof ChartLiquidFill
   */
  public setItemStyle(itemStyle) {
    this.itemStyle = itemStyle;
  }

  /**
   * 获取波形样式
   *
   * @returns
   * @memberof ChartLiquidFill
   */
  public getItemStyle() {
    return this.itemStyle;
  }

  /**
   * 配置管理器引用
   *
   * @param {OptionManager} optionManager
   * @memberof ChartLiquidFill
   */
  public setOptionManager(optionManager: OptionManager) {
    this.optionManager = optionManager;
  }

  /**
   * 获取配置管理器
   *
   * @returns
   * @memberof ChartLiquidFill
   */
  public getOptionManager() {
    return this.optionManager;
  }

  /**
   * 设置波形方向
   *
   * @param {string} [direction='right']
   * @memberof ChartLiquidFill
   */
  public setWaveDirection(direction = 'right') {
    this.direction = direction === 'left' ? 'left' : 'right';
  }

  public getWaveDirection() {
    return this.itemStyle;  // it's correct?
  }

  /**
   * 获取波浪数据默认结构
   *
   * @returns
   * @memberof ChartLiquidFill
   */
  public getWaveData() {
    const data = {
      direction: this.direction,
      itemStyle: clone(this.getItemStyle(), true),
    };
    return data;
  }

  /**
   * 绘制外部圆圈
   *
   * @private
   * @param {CanvasRenderingContext2D} ctx
   * @param {PrimitivePoint} center
   * @param {*} radius
   * @memberof ChartLiquidFill
   */
  private drawOuterCircle(ctx: CanvasRenderingContext2D, center: PrimitivePoint, radius) {
    const outLine = get(this.serie, 'outline');
    const show = get(outLine, 'show');
    const borderDistance = get(outLine, 'borderDistance');

    if (!show) {
      return;
    }

    const itemStyle = get(outLine, 'itemStyle');
    const opacity = get(itemStyle, 'opacity');
    const seriesBorderColor = get(itemStyle, 'borderColor');
    const borderColor = seriesBorderColor === 'auto'
      ? this.getOptionManager().getColorByIndex(0)
      : seriesBorderColor;
    const borderWidth = get(itemStyle, 'borderWidth');
    const shadowColor = get(itemStyle, 'shadowColor');
    const shadowBlur = get(itemStyle, 'shadowBlur');
    const shadowOffsetX = get(itemStyle, 'shadowOffsetX');
    const shadowOffsetY = get(itemStyle, 'shadowOffsetY');

    // 圆
    ctx.save();
    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = LIQUID_DEFAULT_COLOR;
    ctx.arc(center.x, center.y, radius + borderDistance, 0, Math.PI * 2);
    ctx.closePath();

    if (borderColor) {
      ctx.strokeStyle = hex2Rgba(borderColor, opacity);
    }
    if (borderWidth) {
      ctx.lineWidth = borderWidth;
    }
    if (shadowColor) {
      ctx.shadowColor = shadowColor;
    }
    if (shadowBlur) {
      ctx.shadowBlur = shadowBlur;
    }
    if (shadowOffsetX) {
      ctx.shadowOffsetX = shadowOffsetX;
    }
    if (shadowOffsetY) {
      ctx.shadowOffsetY = shadowOffsetY;
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 绘制
   *
   * @param {*} ctx
   * @returns
   * @memberof ChartLiquidFill
   */
  public draw(ctx) {
    let x = 0;
    let centerY = 0;
    let radius = 0;

    // 圆心x坐标
    const size = Math.min(this.width, this.height);
    if (isPercent(this.centerX)) {
      x = this.convert(this.width, this.centerX);
    } else if (isNum(this.centerX)) {
      x = this.validate(this.centerX);
    } else {
      return;
    }

    // 圆心y坐标
    if (isPercent(this.centerY)) {
      centerY = this.convert(this.height, this.centerY);
    } else if (isNum(this.centerY)) {
      centerY = this.validate(this.centerY);
    } else {
      return;
    }

    // 半径
    if (isPercent(this.radius)) {
      radius = this.convert(size, this.radius);
    } else if (isNum(this.radius)) {
      radius = this.validate(this.radius) / 2;
    } else {
      return;
    }

    // 经过秒数
    const secondOffset = (this.lastTime.getTime() - this.beginTime.getTime()) / 1000;
    const waves: any = [];
    for (let i = 0; i < this.waveDatas.length; i++) {
      const waveData = this.waveDatas[i];
      let per = waveData.value;

      if (per > 1) {
        per = 1;
      } else if (per < 0) {
        per = 0;
      }
      per = 1 - per;

      // 最大振幅
      const maxAmplitude = radius / 8;

      // 离50%越近，振幅越大。二次方程 y = -4x*x+4x
      const amplitude = maxAmplitude * 4 * per * (1 - per);

      const y = centerY - radius + per * 2 * radius;
      let wave;
      const speed = 0.5 + (i * 0.5) / this.waveDatas.length;
      const direction = get(waveData, 'direction', 'right');
      let offset = secondOffset * speed * Math.PI * 2;
      if (direction === 'left') {
        offset = -offset;
      }
      if (this.needAnimation) {
        wave = this.buildWavePath(x - radius, y, amplitude, 2 * radius, 3 / 2, offset, waveData);
      } else {
        const points: any = [];
        points.push({ x: x - radius, y });
        points.push({ x: x + radius, y });
        points.push({ x: x + radius, y: 0 });
        points.push({ x: x - radius, y: 0 });
        wave = { points, userData: waveData };
      }
      waves.push(wave);
    }


    clipDrawByPath(
      ctx,
      () => {
        // 渲染不透明的波纹填充
        // 由于用户可能设置半透明的波纹填充，导致label遮罩布尔运算出现非预期的半透明，
        // 因此单独渲染不透明的波纹，用于实现文本标签与波纹重叠/非重叠部分渲染不同的颜色
        const OVERLAPPED_LABEL_COLOR = NEUTRAL_1; // 暂时写死为白色
        quicklyForEach(waves, (wave) => {
          const { points } = wave;

          ctx.save();
          ctx.beginPath();
          if (points.length > 1) {
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
              const point = points[i];
              ctx.lineTo(point.x, point.y);
            }
          }
          ctx.closePath();
          ctx.fillStyle = OVERLAPPED_LABEL_COLOR;
          ctx.fill();

          ctx.restore();
        });

        // 绘制与波纹相交部分的 label

        ctx.globalCompositeOperation = 'destination-in';
        this.drawLabel(ctx);

        // 绘制波纹
        // 波纹垫在下面，从底部开始绘制
        ctx.globalCompositeOperation = 'destination-over';
        // 由于合成顺序反向，waves也要反过来
        quicklyForEach(waves.slice().reverse(), (wave, index, waves) => {
          const style = get(wave, 'userData.itemStyle.normal');
          let opacity = get(style, 'opacity');
          const borderColor = get(style, 'borderColor');
          const borderWidth = get(style, 'borderWidth');
          const shadowColor = get(style, 'shadowColor', 'rgba(0,0,0,0.4)');
          const shadowBlur = get(style, 'shadowBlur');
          const shadowOffsetX = get(style, 'shadowOffsetX');
          const shadowOffsetY = get(style, 'shadowOffsetY');
          if (opacity > 1) {
            opacity = 1;
          } else if (opacity < 0) {
            opacity = 0;
          }
          const { points } = wave;

          ctx.save();
          ctx.beginPath();
          if (points.length > 1) {
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
              const point = points[i];
              ctx.lineTo(point.x, point.y);
            }
          }
          ctx.closePath();
          if (borderColor) {
            ctx.strokeStyle = borderColor;
          }
          if (borderWidth) {
            ctx.lineWidth = borderWidth;
          }
          if (shadowColor) {
            ctx.shadowColor = shadowColor;
          }
          if (shadowBlur) {
            ctx.shadowBlur = shadowBlur;
          }
          if (shadowOffsetX) {
            ctx.shadowOffsetX = shadowOffsetX;
          }
          if (shadowOffsetY) {
            ctx.shadowOffsetY = shadowOffsetY;
          }

          if (opacity) {
            ctx.globalAlpha = opacity;
          }

          const seriesItemColor = get(wave, ['userData', 'itemStyle', 'normal', 'color'], LIQUID_DEFAULT_COLOR);
          // console.log(seriesItemColor, opacity);
          if (seriesItemColor === 'auto') {
            const isDark = this.getOptionManager().isDarkTheme();
            ctx.fillStyle = getColorGradation(
              this.getOptionManager().getColorByIndex(0),
              isDark
                ? (waves.length - index) / waves.length
                : (index + 1) / waves.length, // 按序号作为百分比取色
              isDark,
            );
          } else {
            ctx.fillStyle = seriesItemColor;
          }
          // ctx.fillStyle = seriesItemColor === 'auto'
          //   ? this.getOptionManager().getColorByIndex(0)
          //   : seriesItemColor;
          ctx.fill();
          if (borderColor) {
            ctx.stroke();
          }
          ctx.restore();
        });
      },
      (ctx) => {
        ctx.beginPath();
        ctx.arc(x, centerY, radius, 0, Math.PI * 2);
        ctx.closePath();
      },
    );

    // 绘制外框
    this.drawOuterCircle(ctx, { x, y: centerY }, radius);

    const originalCompositeOperation = ctx.globalCompositeOperation;
    ctx.save();
    // 暗色主题不需要对相交部分做裁剪，全部用标签色
    if (this.getOptionManager().isDarkTheme()) {
      this.drawLabel(ctx);
      ctx.globalCompositeOperation = originalCompositeOperation; // 重置合成操作
    } else {
      // 绘制与波纹不相交的 label
      ctx.globalCompositeOperation = 'xor'; // 裁剪与波纹相交的部分
      this.drawLabel(ctx);
      ctx.globalCompositeOperation = originalCompositeOperation; // 重置合成操作
    }
    ctx.restore();
  }

  /**
   * 构建波形图路径
   *
   * @param {*} x
   * @param {*} y
   * @param {*} amplitude
   * @param {*} length
   * @param {*} cycle
   * @param {*} angleOffset
   * @param {*} userData
   * @returns
   * @memberof ChartLiquidFill
   */
  public buildWavePath(x, y, amplitude, length, cycle, angleOffset, userData) {
    const points: any = [];
    const count = length / cycle;
    const delta = (Math.PI * 2) / count;
    for (let i = 0; i < length; i++) {
      points.push({ x: x + i, y: y + amplitude * Math.sin(i * delta + angleOffset) });
    }
    if (points.length >= 2) {
      const p1 = points[points.length - 1];
      const p2 = points[0];
      points.push({ x: p1.x, y: this.height });
      points.push({ x: p2.x, y: this.height });
      points.push({ x: p2.x, y: p2.y });
    }
    return { points, userData };
  }

  /**
   * 设置可见
   * @param flag
   */
  public setVisible(flag) {
    if (flag != this.visible) {
      this.visible = flag;
    }
  }

  /**
   * 是否可见
   *
   * @returns {boolean}
   * @memberof ChartLiquidFill
   */
  public isVisible() {
    return this.visible;
  }

  /**
   * LABEL位置设置
   *
   * @param {*} labelPosition
   * @memberof ChartLiquidFill
   */
  public setLabelPosition(labelPosition) {
    this.labelPosition = labelPosition;
  }

  /**
   * 绘制LABEL
   *
   * @param {*} ctx
   * @returns
   * @memberof ChartLiquidFill
   */
  public drawLabel(ctx) {
    if (!this.isVisible()) {
      return;
    }
    const position = this.labelPosition || 'center';
    const pos = { x: 0, y: 0 };
    if (position === 'center') {
      pos.x = this.convert(this.width, '50%');
      pos.y = this.convert(this.height, '50%');
    }

    const formatter = get(this.formatters, 'normal');
    let userResult = get(this.serie, 'data');
    if (typeof formatter === 'function') {
      userResult = formatter(get(this.serie, 'data'));
    }
    if (userResult) {
      const props = filterMultiRotateTextRenderProps(normalUserParam(userResult));
      const render = new MultiRotateTextRender(props as any);
      render.calculateSize();
      render.setPosition(pos.x, pos.y, HorizontalAlign.CENTER, VerticalAlign.MIDDLE);
      render.draw(ctx);
    }
  }

  /**
   * 设置宽度
   *
   * @param {*} width
   * @memberof ChartLiquidFill
   */
  public setWidth(width) {
    const w = parseFloat(width);
    if (w != this.width) {
      this.width = w;
    }
  }

  /**
   * 设置高度
   *
   * @param {*} height
   * @memberof ChartLiquidFill
   */
  public setHeight(height) {
    const h = parseFloat(height);
    if (h != this.height) {
      this.height = h;
    }
  }

  /**
   * 设置中心点X
   *
   * @param {*} centerX
   * @memberof ChartLiquidFill
   */
  public setCenterX(centerX) {
    if (this.centerX !== centerX) {
      this.centerX = centerX;
    }
  }

  /**
   * 设置中点Y
   * @param centerY
   */
  public setCenterY(centerY) {
    if (this.centerY !== centerY) {
      this.centerY = centerY;
    }
  }

  /**
   * 校验
   *
   * @param {*} something
   * @returns
   * @memberof ChartLiquidFill
   */
  public validate(something) {
    if (something === 'number' || isPercent(something)) {
      return something;
    }
    if (isNum(something)) {
      return parseFloat(something);
    }
  }

  /**
   * 转换
   *
   * @param {*} all
   * @param {*} percent
   * @returns
   * @memberof ChartLiquidFill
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
   * 开始波形动画
   *
   * @memberof ChartLiquidFill
   */
  public startWave() {
    this.initWaves(this.serie);

    const loop = () => {
      if (this.waveTimer) {
        cancelFrame(this.waveTimer);
      }

      this.waveTimer = requestFrame(() => {
        this.offsetAdd();
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
        loop();
      });
    };
    if (this.waveTimer) {
      cancelFrame(this.waveTimer);
      // this.offsetAdd();
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
    } else {
      loop();
    }
  }

  /**
   * offset add
   *
   * @memberof ChartLiquidFill
   */
  public offsetAdd() {
    this.lastTime = new Date();
  }

  /**
   * 设置 formatters
   *
   * @param {*} formatters
   * @memberof ChartLiquidFill
   */
  public setFormatters(formatters) {
    this.formatters = formatters;
  }
}

defaultsManager.register(ChartLiquidFill);
