/* eslint-disable no-param-reassign */
import EventHandler from '../../event/EventHandler';
import Pipeline from '../../interface/pipeline';
import RotateTextRender from '../../render/rotateTextRender';
import { getWordcloudDefaultTheme } from '../../theme';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { isInRect, isIntersect } from '../../utils/drawUtil';
import { Point } from '@antv/layout';
import Animation from '../../animation/animation';
import { uuid } from '../../utils/commonUtil';
import { ElementUI } from '../../interface/elementUI';
import defaultsManager from '../../option/defaults';

interface WordcloudConfig{
  /**
   * 是否需要开启自适应
   * @default false
   * 开启后，为了避免部分内容不能显示问题将会根据数据自动计算字体大小
   */
  openAdaptive?: boolean
  /**
   * 螺距，螺距越大，螺线越稀疏
   * @default 1
   */
  spiralDistance?: number
  /**
   * 字体大小范围
   */
  sizeRange?: [number, number]
  /**
   * 步长，步长越长，螺线上的位置点分布越稀疏
   * @default 0.1
   */
  radianStep?: number
  /**
   * 起始点与极坐标中心的距离
   * @default 0
   */
  initialDistance?: number
  /**
   * 是否需要每次从中心重新计算位置，开启后计算速度将变慢，谨慎使用
   * @default false
   */
  calculateFromCenter?: boolean
  /**
   * 是否开启单色词云
   * @default false
   */
  openSingleColor?: boolean
}

interface Word {
  id: string
  name: string
  value: number
  x: number
  y: number
  width: number
  height: number
  fontSize?: number
  color?: string
}

interface DefaultTheme{
  sizeRange: [number, number]
  spiralDistance: number
  radianStep: number
  initialDistance: number
  animationTime: number
}

export default class ChartWordcloud extends Pipeline implements ElementUI {
  static readonly type = 'wordcloud';
  /** 数据系列的默认配置 */
  static readonly defaultSerie = {};
  /* 定制化，重写公共组件配置 */
  static readonly customs = {};
  // 显示的数值系列.data
  public data;
  public eventHandler: EventHandler;
  public config: WordcloudConfig;
  public getPosition: Function;
  public defaultTheme: DefaultTheme;
  private calculatedWords: Array<Word>;
  private radian: number;
  private hoverWord: Word;
  private animation: Animation;
  private calculateTime: number;
  private drawPercent: number = 1;
  private canvasScale: number = 1;
  private needCalcScale: boolean;

  public constructor(optionManager, seriesItem, eventHandler) {
    super();
    this.color = optionManager.getFromOption('color', []);
    this.defaultTheme = getWordcloudDefaultTheme();
    this.config = {
      openAdaptive: seriesItem?.openAdaptive,
      sizeRange: seriesItem?.sizeRange || this.defaultTheme.sizeRange,
      spiralDistance: seriesItem?.spiralDistance || this.defaultTheme.spiralDistance,
      radianStep: seriesItem?.radianStep || this.defaultTheme.radianStep,
      initialDistance: seriesItem?.initialDistance || this.defaultTheme.initialDistance,
      calculateFromCenter: seriesItem?.calculateFromCenter,
      openSingleColor: seriesItem?.openSingleColor,
    };
    this.eventHandler = eventHandler;
    // 根据value进行排序
    this.data = seriesItem?.data?.sort((a, b) => +b.value - +a.value);
    this.drawPercent = 1;
    this.canvasScale = 1;
    this.needCalcScale = true;
  }
  public draw(ctx) {
    this.getPosition = this.archimedeanSpiral();
    this.resetData();
    this.handleOverflowWords();
    this.drawWords(ctx);
  }
  private resetData() {
    this.calculatedWords = [];
    this.radian = 0;
  }
  /**
   * 阿基米德螺线，用于初始化位置函数，调用后返回一个获取坐标位置的函数
   * @param step 步长（弧度）
   * @param spiralDistance 螺距
   * @param initialDistance 起始点距中心的距离
   */
  // eslint-disable-next-line max-len
  private archimedeanSpiral(step = this.config?.radianStep, spiralDistance = this.config?.spiralDistance, initialDistance = this.config?.initialDistance) {
    const scale = this.width / this.height; // 根据画布长宽比例进行对应缩放
    // t为当前弧度值
    return function (t) {
      // eslint-disable-next-line max-len
      return [scale * (initialDistance + spiralDistance * (t *= step)) * Math.cos(t), (initialDistance + spiralDistance * t) * Math.sin(t)];
    };
  }
  private drawWords(ctx) {
    if (!this.data?.length) return;
    const [minSize, maxSize] = this.config?.sizeRange;
    const maxValue = this.data[0]?.value;
    const minValue = this.data[this.data.length - 1]?.value;
    const colors = this.config?.openSingleColor ? this.color?.slice(0, 1) : this.color;
    // 排序
    this.data.forEach((word: Word, index) => {
      const id = word?.id || uuid();
      // 绘制文本
      const textRender = new RotateTextRender(word.name);
      // 根据数据比例计算fontSize
      // eslint-disable-next-line max-len
      const fontSize = (word?.fontSize || (maxSize - ((maxValue - word.value) * (maxSize - minSize)) / (maxValue - minValue)));
      const color = word?.color || colors[index % colors?.length];
      textRender.setFont(`${this.hoverWord?.id === id ? 'bold' : 'normal'} ${(fontSize * this.canvasScale) * this.drawPercent}px ${DEFAULT_FONT_FAMILY}`);
      textRender.setColor(color);
      if (!this.hoverWord) {
        const { width, height } = textRender.getSize();
        word.width = width;
        word.height = height;
        word.id = id;
        word.color = color;
      }
      this.getWordPosition(word);
      // 设置位置坐标信息并绘制
      textRender.setPosition(word.x, word.y);
      textRender.draw(ctx);
    });
  }
  /**
   * 检测重叠并寻找合适位置放置单词
   * @param word 单词实例
   */
  private getWordPosition(word: Word) {
    // 居中
    const centerX = this.width / 2 - (word.width / 2);
    const centerY = this.height / 2 - (word.height / 2);
    // 从0可以从中心重新计算
    let radian = this.config?.calculateFromCenter ? 0 : this.radian + 1;
    const position = this.getPosition(radian);
    let x = centerX + position[0];
    let y = centerY + position[1];
    // 判断是否与已有的数据重叠，没有则放置，有则下一个位置
    while (this.judgeOverlapping(word, x, y)) {
      radian += 1;
      const positionTemp = this.getPosition(radian);
      x = centerX + positionTemp[0];
      y = centerY + positionTemp[1];
    };

    word.x = x;
    word.y = y;
    this.radian = radian;
    this.calculatedWords.push(word);
  }

  /**
   * 判断单词实例与已有单词数组是否存在位置重叠
   * @param word 单词实例
   * @param x 需要计算的x坐标
   * @param y 需要计算的y坐标
   */
  private judgeOverlapping(word: Word, x: number, y: number) {
    if (!this.calculatedWords?.length) return false;
    let isOverlapping = false;
    this.calculatedWords.forEach((toRect) => {
      if (isOverlapping) return;
      if (isIntersect({ ...word, x, y }, toRect)) {
        isOverlapping = true;
      }
    });
    return isOverlapping;
  }
  /**
   * 判断是否有单词溢出，计算scale
   */
  private handleOverflowWords() {
    // 只计算一次
    if (!this.needCalcScale || !this.config?.openAdaptive) return;
    let scale = 1;
    const [minSize, maxSize] = this.config?.sizeRange;
    const tempWords = [...this.data];
    const judgeOverflow = (w) => {
      if (!w?.width) return false;
      return w.x < 0 || w.y < 0 || (w.x + w.width) > this.width || (w.y + w.height) > this.height;
    };
    const calculateWords = () => {
      this.resetData();
      let isOverflow = false;
      tempWords.forEach((word, index) => {
        if (isOverflow) return;
        const textRender = new RotateTextRender(word.name);
        const fontSize = (word?.fontSize || (maxSize - (index * (maxSize - minSize) / (this.data.length - 1)))) * scale;
        textRender.setFont(`${fontSize}px ${DEFAULT_FONT_FAMILY}`);
        const { width, height } = textRender.getSize();
        word.width = width;
        word.height = height;
        this.getWordPosition(word);
        if (judgeOverflow(word)) {
          isOverflow = true;
        }
      });
    };
    calculateWords();
    while (scale > 0.15 && tempWords.some(w => judgeOverflow(w))) {
      scale -= 0.1;
      calculateWords();
    }
    this.canvasScale = scale;
    this.needCalcScale = false;
    this.resetData();
  }
  /**
   * 判断当前鼠标位置所处的文字区域
   * @param point 坐标位置
   */
  public calculateWordInPoint(point: Point) {
    let word: Word = null;
    if (this.calculatedWords?.length) {
      this.calculatedWords.forEach((cur) => {
        if (isInRect(cur, point.x, point.y, true)) {
          word = cur;
        }
      });
    }
    if (this.hoverWord?.name !== word?.name) {
      this.hoverWord = word;
      this.eventHandler.dispatchPropertyChangeEvent({
        type: 'hoverWord',
        source: this,
      });
    }
    return word ? {
      word,
      tooltipInfo: {
        ...word,
        seriesType: 'wordcloud',
      },
    } : {};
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

    const allTime = this.defaultTheme.animationTime;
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
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
    });
    if (!this.animation.hasRun()) {
      this.animation.run();
    }
  }
}

defaultsManager.register(ChartWordcloud);
