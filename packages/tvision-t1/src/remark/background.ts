import { getByPath, quicklyFindInArray, quicklyForEach } from '../utils/commonUtil';
import { mergeRect } from '../utils/drawUtil';
import HorizontalCategoryAxis from '../coordinate/horizontalCategoryAxis';
import VerticalCategoryAxis from '../coordinate/verticalCategoryAxis';
import { getIndexFromPos } from '../utils/matrixUtil';
import PickedMark from '../component/pickedMark/pickedMark';
import Animation from '../animation/animation';
import { getDefaultFlameTheme } from '../theme';
import BasicRenderItem from '../render/BasicRenderItem';


export function buildPickedMark({ x, y, matrix, valueAxis, categoryAxis, shadowStyle, clipRect, oldIndex }) {
  const index = oldIndex >= 0 ? oldIndex : getIndexFromPos(x, y, matrix);
  const scaleInfo = valueAxis?.getScaleInfo?.();
  const maxIndex = categoryAxis.getFromAxisParam('data.length', 0) - 1;
  if (scaleInfo?.maxSupport - scaleInfo?.minSupport > 0) {
    const valueRange = { min: scaleInfo?.minSupport, max: scaleInfo?.maxSupport };
    if (index >= 0 && index <= maxIndex) {
      const pickMark = new PickedMark();
      // 设置取值范围
      pickMark.setValueRange(valueRange);
      // 设置是否可见
      pickMark.setVisible(true);
      // 设置阴影样式
      pickMark.setShadowStyle(shadowStyle);
      // 设置索引
      pickMark.setIndex(index);
      //  设置裁剪区域
      pickMark.setClipRect(clipRect);
      pickMark.setMatrix(matrix);
      // 计算位置
      pickMark.calculateLayout();
      return pickMark;
    }
  }
}

export class BackgroundAnimation extends BasicRenderItem {
  // chart的示例
  chart;
  // 动画
  animation: Animation;
  timefloat = 0;
  millisecond = 3000;
  onChangeCallback: Function;
  constructor(chart) {
    super();
    this.chart = chart;
  }
  public onChange(callback) {
    this.onChangeCallback = callback;
  }
  /**
   * 销毁动画对象
   */
  public destroy() {
    this.animation?.cancel?.();
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    const { chart } = this;
    let allRect;
    chart.dataContainer.getPipelines().forEach((pipeline) => {
      const isAnimationflag = pipeline.isAnimation?.();
      if (isAnimationflag) {
        const dRect = pipeline.getAnimationRect?.();
        allRect = mergeRect(dRect, allRect);
      }
    });
    return allRect;
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx: any): void {
    const chart = this.chart;
    let dirtyRect;
    if (ctx) {
      const percent = this.timefloat / this.millisecond;
      chart.dataContainer.getPipelines().forEach((pipeline) => {
        const isAnimationflag = pipeline.isAnimation?.();
        if (isAnimationflag) {
          const dRect = pipeline.drawAnimation?.(ctx, percent);
          const aRect = pipeline.getAnimationRect?.();
          dirtyRect = mergeRect(dirtyRect, dRect);
          dirtyRect = mergeRect(dirtyRect, aRect);
        }
      });
    }

    this.setDirtyRect(dirtyRect);
  }
  public run() {
    const callback =  (timefloat) => {
      const percent = this.timefloat / this.millisecond;
      if (percent > 0.6) {
        this.animation?.resetTime();
      }
      if (timefloat !== this.timefloat) {
        this.timefloat = timefloat;
        this.onChangeCallback?.();
      }
    };

    if (!this.animation) {
      this.animation = new Animation(this.millisecond, callback, undefined, undefined, true);
    }
    this.animation.run();
  }
}


export function buildAndDrawBackground(ctx, chart) {
  chart.dataContainer.getPipelines().forEach((pipeline) => {
    // 判断pipeline是否设置背景图
    const showBackground = pipeline.getProperty('showBackground');
    if (showBackground) {
      const { pointInfoList } = pipeline;
      pointInfoList.forEach((pointInfo, index) => {
        if (showBackground.interval) {
          if (index % 2 !== 0) {
            buildAndDrawPickedMarkForBackground(ctx, chart, pointInfo.point, showBackground);
          }
        } else {
          buildAndDrawPickedMarkForBackground(ctx, chart, pointInfo.point, showBackground);
        }
      });
    }
  });
}


export function buildPickedMarkForBackground({ chart, pos, shadowStyle = undefined, oldIndex = undefined }) {
  const coordinate = chart.coordinateControl.getCoordinate();
  // 获取裁剪区域
  const clipRect = coordinate.getCoordinateRect();
  const classify = chart.coordinateControl.coordinate.getClassify();
  const xFirstMap = getByPath(coordinate.getSeriesMap(), ['xFirstMap']);
  const pickedMarkArray: Array<PickedMark> = [];
  quicklyForEach(classify.category.horizontal, (xAxisIndex) => {
    // 处理x轴是类目轴的情况
    const horizontalCategoryAxis: HorizontalCategoryAxis = coordinate
      .getHorizontalAxisByIndex(xAxisIndex) as HorizontalCategoryAxis;
    const map = getByPath(xFirstMap, [xAxisIndex], {});
    const keys = Object.keys(map);
    // 已知x轴是类目轴，那么y轴就是value轴，直接获取value的范围
    const pickedMark = quicklyFindInArray(keys, (key) => {
      const verticalValueAxis = coordinate.getVerticalAxisByIndex(key);
      const matrix = coordinate.createTransformMatrix(xAxisIndex, key);
      return buildPickedMark({
        x: pos?.x,
        y: pos?.y,
        matrix,
        valueAxis: verticalValueAxis,
        categoryAxis: horizontalCategoryAxis,
        shadowStyle,
        clipRect,
        oldIndex,
      });
    });
    pickedMarkArray.push(pickedMark);
  });
  const yFirstMap = getByPath(coordinate.getSeriesMap(), 'yFirstMap');
  quicklyForEach(classify.category.vertical, (yAxisIndex) => {
    // 处理y轴是类目轴的情况
    const verticalCategoryAxis: VerticalCategoryAxis = coordinate
      .getVerticalAxisByIndex(yAxisIndex) as VerticalCategoryAxis;
    const map = getByPath(yFirstMap, [yAxisIndex], {});
    const keys = Object.keys(map);
    // 找和yAxisIndex对应的第一个x轴
    const pickedMark = quicklyFindInArray(keys, (key) => {
      const horizontalValueAxis = coordinate.getHorizontalAxisByIndex(key);
      const matrix = coordinate.createTransformMatrix(key, yAxisIndex);
      return buildPickedMark({
        x: pos?.y,
        y: pos?.y,
        valueAxis: horizontalValueAxis,
        categoryAxis: verticalCategoryAxis,
        matrix,
        shadowStyle,
        clipRect,
        oldIndex,
      });
    });
    pickedMarkArray.push(pickedMark);
  });
  return pickedMarkArray;
}

/**
 * 获取渐变背景
 * @param ctx
 * @param chart
 * @returns
 */
export function drawGradientBackground(ctx, chart) {
  const { height, optionManager, width } = chart;
  const series = optionManager.getFromOption('series');
  // 获取背景设置
  const backgroundStyle = series?.[0]?.backgroundStyle;
  if (!backgroundStyle?.show) return;
  // 是否是暗黑主题
  const isDark = optionManager.isDarkTheme();
  // 获取主题
  const theme = getDefaultFlameTheme(isDark);
  // 渐变背景色
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, backgroundStyle?.startColor || theme.startColor);
  gradient.addColorStop(1, backgroundStyle?.stopColor || theme.stopColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function buildAndDrawPickedMarkForBackground(ctx, chart, pos, shadowStyle, oldIndex = undefined) {
  const pickedMarkArray = buildPickedMarkForBackground({ chart, pos, shadowStyle, oldIndex });
  quicklyForEach(pickedMarkArray, (item: PickedMark) => {
    if (item instanceof PickedMark) {
      item.draw(ctx);
    }
  });
}
