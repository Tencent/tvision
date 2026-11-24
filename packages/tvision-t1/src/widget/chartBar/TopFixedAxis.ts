/**
 * 通过一个固定的父节点的div，支持坐标轴在有滚动条的情况下，保持在上面展示
 */
import { getCtx, setCanvasSize } from '../../utils/drawUtil';
import HorizontalValueAxis from '../../coordinate/horizontalValueAxis';
import { get, removeDom } from '../../utils/commonUtil';
import { Dependency } from '../../utils/dependency';


export class TopFixedAxis {
  // canvas元素
  public topFixedCanvas;
  // 轴的区域
  public axisRect;
  public extendParam;
  // 容器
  private container;
  private highPercent = 1;
  private lowPercent = 0;
  private dependency = new Dependency();
  private containerDomId: string;
  setHightPercent(percent) {
    this.highPercent = percent;
  }
  getHightPercent() {
    return this.highPercent;
  }
  setLowPercent(percent) {
    this.lowPercent = percent;
  }
  getLowPercent() {
    return this.lowPercent;
  }

  public constructor(containerDomId) {
    this.containerDomId = containerDomId;
  }
  /**
   * 设置div容器
   * @param extendParam
   */
  public addTopFixedDiv(extendParam) {
    const domContainer = document.getElementById(this.containerDomId);
    this.container = domContainer;
    if (domContainer) {
      this.dependency.effect('TopFixedAxis_addTopFixedDiv', () =>  {
        domContainer.innerHTML = '';
        const topFixedCanvas = createCanvas(extendParam);
        setCanvasSize(
          topFixedCanvas,
          domContainer.getBoundingClientRect().width,
          domContainer.getBoundingClientRect().height,
        );
        this.topFixedCanvas = topFixedCanvas;
        domContainer.appendChild(topFixedCanvas);
        return () => {
          removeDom(topFixedCanvas, domContainer);
          this.container = null;
        };
      }, [domContainer]);
    } else {
      const { bottomCanvas } = extendParam;
      this.topFixedCanvas = bottomCanvas;
    }
    const { coordinate } = extendParam;
    this.axisRect = coordinate.getCoordinateRect();
    this.extendParam = extendParam;
  }
  /**
 * 获取canvas的context
 * @returns
 */
  public getTopFixedCanvasCtx() {
    return getCtx(this.topFixedCanvas);
  }
  /**
 * 绘制轴线
 */
  public drawAxis() {
    const axis: HorizontalValueAxis = new HorizontalValueAxis();
    // 坐标轴在div中上居中展示
    const start = {
      x: this.axisRect.x,
      y: this.container ? this.container.getBoundingClientRect().height / 2 + 12 : 0,
    };
    axis.setAxisParam({
      ...this.extendParam.xAxis,
      position: '',
    });
    let maxValue = -1;
    const series = get(this.extendParam, 'options.series') || [];
    let seriesData = [];
    // 目前只支持的一种堆叠的方式
    series.forEach((bar) => {
      if (bar.stack) {
        if (seriesData.length === 0) {
          seriesData = [...bar.data];
        } else {
          seriesData = bar.data.map((v, i) => (v || 0) + (seriesData[i] || 0));
        }
      } else {
        const max = Math.max(...bar.data);
        if (max > maxValue) {
          maxValue = max;
        }
      }
    });
    seriesData.forEach((data) => {
      const max = Math.max(data);
      if (max > maxValue) {
        maxValue = max;
      }
    });
    axis.setStart(start);
    axis.setCenter({ x: 100, y: 100 });
    axis.setValueRange({ max: maxValue === -1 ? 100 : maxValue, min: 0, validate: false });
    axis.setOrigin(start);
    axis.setHighPercent(this.getHightPercent());
    axis.setLowPercent(this.getLowPercent());
    axis.setLength(this.axisRect.width);
    axis.setAxisLength(this.axisRect.width);
    axis.calculate();
    axis.draw(this.getTopFixedCanvasCtx());
  }
  destroy() {
    this.dependency.clear();
  }
}
/**
 * 黄建canvas
 * @param extendParam
 * @returns
 */
function createCanvas(extendParam) {
  const canvas = document.createElement('canvas');
  canvas.style.width = `${extendParam.parentDom.getBoundingClientRect().width}px`;
  return canvas;
}
