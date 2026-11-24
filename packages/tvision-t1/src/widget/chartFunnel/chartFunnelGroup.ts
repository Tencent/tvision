/* eslint-disable prefer-const */
import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { ChartFunnel } from './chartFunnel';
import { convertPercent, convertToNum, isNum, isPercent, percentToFloat } from '../../utils/commonUtil';
import { createWorldMatrix, pointMultiplyMatrix } from '../../utils/matrixUtil';
import EventHandler from '../../event/EventHandler';
import Animation from '../../animation/animation';

export default class ChartFunnelGroup extends Pipeline implements ElementUI {
  // 子元素
  children;
  // 事件处理器
  eventHandler;
  // 事件处理器
  funnelEventHandler;
  // 宽度
  width;
  // 高度
  height;
  // 图的数据
  series;
  // 动画
  animation;
  constructor(eventHandler, series) {
    super();
    this.children = [];
    this.eventHandler = eventHandler;
    this.series = series;
    this.funnelEventHandler = new EventHandler();
    // 注册属性变化监听
    this.funnelEventHandler.registerListener('propertyChange', this.onFunnelPropertyChangeListener, this);
  }
  /**
   * 设置高度
   * @param height
   * @param notFire
   */
  setHeight(height, notFire = false) {
    const h = parseFloat(height);
    if (h !== this.height) {
      this.height = h;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'height', source: this });
      }
    }
  }
  /**
   * 处理属性便哈
   * @param param
   */
  onFunnelPropertyChangeListener(param) {
    if (param.source instanceof ChartFunnelGroup || param.source instanceof ChartFunnel) {
      if (param.source instanceof ChartFunnel && param.type === 'needCalculatePos') {
        // this.calculateItemPos();
        this.dirtyItself();
      }
    }
  }
  /**
   * 设置宽度
   * @param width
   * @param notFire
   */
  setWidth(width, notFire = false) {
    const w = convertToNum(width, undefined);
    if (w !== this.width) {
      this.width = w;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'width', source: this });
      }
    }
  }
  /**
   * 添加子元素
   * @param array
   */
  addChildren(array: Array<ChartFunnel>) {
    array.forEach((funnelItem) => {
      this.children.push(funnelItem);
      funnelItem.setParent(this);
      funnelItem.setFunnelEventHandler(this.funnelEventHandler);
    });

    // this.calculateItemPos();
    this.dirtyItself();
  }
  /**
   * 移除子元素
   * @param array
   */
  removes(array: Array<ChartFunnel>) {
    if (array) {
      while (array.length > 0) {
        const funnelItem = array.pop();
        if (funnelItem) {
          const index = this.children.indexOf(funnelItem);
          if (index >= 0) {
            this.children.splice(index, 1);
          }
          funnelItem.destroy();
        }
      }
      // this.calculateItemPos();
      this.dirtyItself();
    }
  }
  /**
   * 销毁方法
   */
  destroy() {
    this.children.forEach((funnelItem) => {
      if (funnelItem?.destroy) {
        funnelItem.destroy();
      }
    });
  }
  /**
   * 把尺寸转成浮点型
   * @param size
   * @param width
   * @returns
   */
  convertSizeToFloat(size, width) {
    let newSize = size;
    if (!isPercent(newSize)) {
      newSize = size / width;
    } else {
      newSize = percentToFloat(size);
    }
    // 兼容边界值
    return newSize;
  }
  /**
   * getPointPercent
   * @param value
   * @param domain
   * @param range
   * @returns
   */
  getPointPercent(value, domain, range) {
    const [min, max] = domain;
    const [minSize, maxSize] = range;
    if (value <= min) {
      return minSize;
    }
    if (value >= max) {
      return maxSize;
    }

    return (value - min) * (maxSize - minSize) / (max - min) + minSize;
  }
  /**
   * 计算子元素的位置
   */
  calculateItemPos() {
    let {
      minSize = 0,
      maxSize = '100%',
      width = '100%',
      min = 0,
      max,
      gap = 0,
      left = '0%',
      top = 50,
      bottom = 50,
    } = this.series;
    gap = gap >= 0 ? gap : 0;
    const visibleChildren = [];
    let curY = -1;
    // 计算位置偏移量的实际像素值
    top = convertPercent(this.height, top);
    bottom = convertPercent(this.height, bottom);
    left = convertPercent(this.width, left);
    const totalHeight = this.height - top - bottom;

    // 实际画布的宽度
    const realWidth = convertPercent(this.width, width || '100%');

    // minSize 和 maxSize 可能是容器宽度百分比，也可能是像素值
    // 计算 minSize 和 maxSize 的百分比数
    minSize = this.convertSizeToFloat(minSize, realWidth);
    maxSize = this.convertSizeToFloat(maxSize, realWidth);

    let lastVisibleChild = null;

    // 如果没有设置 max 值，需要为其设置。由于 visibleChildren 已是排序后的，故：
    // 取第一个合法值为 max 值
    this.children.forEach((child) => {
      if (child.isVisible()) {
        const data = child.getData();
        if (isNum(data.value)) {
          if (max === undefined || max === null) {
            max = data.value;
          }
          // 计算转化率
          // 取最后一个可见项目来计算当前项目的转化率
          // 如果还没有可见项目，转化率为 1
          child.setPercent(lastVisibleChild ? data.value / lastVisibleChild.getData().value : 1);
        }
        child.setConversionShown(!!lastVisibleChild);
        visibleChildren.push(child);
        lastVisibleChild = child;
      } else {
        // reset
        child.setFinalPointsCoordinates([]);
        child.setParent(0);
        child.setConversionShown(false);
      }
    });
    const len = visibleChildren.length;
    // 起始位置
    const source = { x: 0.5, y: 0, width: 1, height: len };

    // 需要映射的位置，以 0.5 映射，保证居中
    const target = {
      x: left + realWidth / 2,
      y: top,
      width: maxSize * this.width,
      height: totalHeight,
    };

    // 转换矩阵
    const matrix = createWorldMatrix(source, target, false);

    // 取固定宽度居中后的起始点和终点的坐标值
    const getFixedSizePoints = (size, y) => {
      const p = pointMultiplyMatrix({ x: 0.5, y }, matrix);
      const p1 = {
        x: p.x - size / 2,
        y: p.y,
      };
      const p2 = {
        x: p.x + size / 2,
        y: p.y,
      };
      return [p1, p2];
    };
    /**
     * getPointCoordinate
     * @param value
     * @param y
     * @returns
     */
    const getPointCoordinate = (value, y) => {
      let p1;
      let p2;
      let pointPercent = this.getPointPercent(value, [min, max], [minSize, maxSize]);
      pointPercent = this.getValueBetweenMinAndMax(pointPercent, minSize, maxSize);
      // 根据项的比例，计算点的位置，再通过矩阵映射为实际的坐标
      p1 = pointMultiplyMatrix({ x: (1 - pointPercent) / 2, y }, matrix);
      p2 = pointMultiplyMatrix({ x: (1 + pointPercent) / 2, y }, matrix);

      return [p1, p2];
    };
    visibleChildren.forEach((child, index) => {
      const data = child.getData();
      if (isNum(data.value)) {
        curY += 1;
        let points = [];

        const nextData = visibleChildren[index + 1]?.getData();

        let [p1, p2] = getPointCoordinate(data.value, curY);
        let [p4, p3] = getPointCoordinate(nextData?.value || min, curY + 1);
        // 除第一项外，每个块的点都往下移 gap 值的 1/2
        if (index !== 0) {
          p1.y += gap / 2;
          p2.y += gap / 2;
        }
        p3.y -= gap / 2;
        p4.y -= gap / 2;

        // 当该块的 size 为 0 时不画，但是由于 tooltip 的实现机制是 hover 上块时才会出现
        // 故画一个透明的小块，同时把文字设置为该块的颜色
        if ((p1.x === p2.x && p3.x === p4.x) || (minSize === 0 && maxSize === 0)) {
          [p1, p2] = getFixedSizePoints(this.width * 0.2, curY);
          [p4, p3] = getFixedSizePoints(this.width * 0.2, curY + 1);
          child.setTextColor(child.getColor());
          child.setOpacity(0);
        } else {
          if (index !== 0) {
            p3.x = Math.min(p3.x, p2.x);
            p4.x = Math.max(p4.x, p1.x);
          }
          child.setOpacity(1);
        }
        points = points.concat([p1, p2, p3, p4]);

        child.setFinalPointsCoordinates(points);
        if (!child.getCurrentPointsCoordinates()) {
          child.setCurrentPointsCoordinates(points);
        }
      }
    });
    this.beginAnimation();
  }
  /**
   * 开始动画
   * @returns
   */
  beginAnimation() {
    if (!this.isAnimation()) {
      return;
    }
    if (this.animation) {
      this.animation.cancel();
      this.animation = null;
    }

    const allTime = 300;
    const offset = [];
    const startPoints = [];
    const visibleChildren = this.children.filter(item => item.isVisible());
    // 计算每个 children 的 4 个点的偏移值
    visibleChildren.forEach((child) => {
      const currentPoints = child.getCurrentPointsCoordinates();
      const finalPoints = child.getFinalPointsCoordinates();
      if (currentPoints) {
        startPoints.push(currentPoints);
      }
      const pointOffset = [];
      finalPoints.forEach((point, index) => {
        pointOffset.push({
          x: point.x - (currentPoints?.[index]?.x || 0),
          y: point.y - (currentPoints?.[index]?.y || 0),
        });
      });
      offset.push(pointOffset);
    });
    this.animation = new Animation(allTime, (timeFloat) => {
      if (timeFloat > allTime) {
        visibleChildren.forEach((child) => {
          child.setCurrentPointsCoordinates(child.getFinalPointsCoordinates());
        });
        return;
      }

      const percent = timeFloat / allTime;
      visibleChildren.forEach((child, index) => {
        const newCurrent = [];
        const curOffset = offset[index];
        if (startPoints[index]) {
          startPoints[index].forEach((point, pointIndex) => {
            newCurrent.push({
              x: point.x + curOffset[pointIndex].x * percent,
              y: point.y + curOffset[pointIndex].y * percent,
            });
          });
        } else {
          curOffset.forEach((item) => {
            newCurrent.push({
              x: item.x * percent,
              y: item.y * percent,
            });
          });

          startPoints[index] = newCurrent;
        }
        child.setCurrentPointsCoordinates(newCurrent);
      });

      this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
    });
    if (!this.animation.hasRun()) {
      this.animation.run();
    }
  }
  /**
   * 绘制方法
   * @param ctx
   */
  draw(ctx) {
    this.calculateItemPos();
    for (let i = 0; i < this.children.length; i++) {
      const funnelItem = this.children[i];
      if (funnelItem.isVisible()) {
        funnelItem.draw(ctx, this);
      }
    }
  }
  /**
   * 取值规范化
   * @param value
   * @param min
   * @param max
   * @returns
   */
  getValueBetweenMinAndMax(value, min, max) {
    if (min > max) {
      const temp = min;
      // eslint-disable-next-line no-param-reassign
      min = max;
      // eslint-disable-next-line no-param-reassign
      max = temp;
    }
    if (value <= min) {
      return min;
    }
    if (value >= max) {
      return max;
    }
    return value;
  }
}
