/* eslint-disable no-param-reassign */
import type { IProgressiveTransformResult, WordCloudShapeOptions } from './word-cloud-shape';
import { ElementUI } from '../../interface/elementUI';
import EventHandler from '../../event/EventHandler';
import Pipeline from '../../interface/pipeline';
import RotateTextRender from '../../render/rotateTextRender';
import { getWordcloudDefaultTheme } from '../../theme';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { Point } from '@antv/layout';
import Animation from '../../animation/animation';
import { uuid } from '../../utils/commonUtil';
import { getWordInfo, transform } from './word-cloud-shape';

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

// 固定，而且共用的绘制参数
const opacityForFillingWord = 0.4;
const defaultFontWeight = 'bold';

enum LayoutStatus {
  unknown = 0,
  uninit = 1,
  layouting = 2,
  finish = 3,
}

export default class ChartWordcloudShape extends Pipeline implements ElementUI {
  // 显示的数值系列.data
  public data;
  public optionManager: any;
  public eventHandler: EventHandler;
  public config: WordCloudShapeOptions;
  public getPosition: Function;
  public defaultTheme: DefaultTheme;
  public sizeRange: [number, number];
  private calcutedWords: Array<Word> | null; // 记录布局信息
  private hoverWord: Word;
  private animation: Animation;
  private calculateTime: number;
  private drawPercent: number = 1;
  private layoutTask: IProgressiveTransformResult; // 计算布局的任务
  private status: LayoutStatus = LayoutStatus.uninit;

  public constructor(optionManager, seriesItem, eventHandler) {
    super();
    this.getConfig(optionManager);
    this.defaultTheme = getWordcloudDefaultTheme();
    this.sizeRange = this.config?.fontSizeRange || this.defaultTheme.sizeRange;
    this.optionManager = optionManager;
    this.eventHandler = eventHandler;
    // 根据value进行排序
    this.data = seriesItem?.data?.sort((a, b) => +b.value - +a.value);
    this.drawPercent = 1;
  }
  public draw(ctx) {
    if (this.status === LayoutStatus.finish && this.calcutedWords?.length > 0) {
      this.drawWords(ctx);
    } else if (this.status !== LayoutStatus.layouting && this.data) {
      this.resetData();
      this.doLayout(ctx);
    }
  }
  private resetData() {
    this.calcutedWords = [];
  }

  private doLayout(ctx): void {
    this.config.size = [this.width, this.height];
    const layoutTask = transform(this.config, this.data);
    this.status = LayoutStatus.layouting;
    if (layoutTask instanceof Array) {
      this.layoutTask = {
        unfinished: () => false,
        output: () => layoutTask,
        progressiveOutput: () => layoutTask,
        progressiveRun: () => {},
        release: () => {},
      };
      this.trainingForResult(ctx);
    } else {
      this.layoutTask = layoutTask;
      this.layoutTask.progressiveRun();
      requestAnimationFrame(this.trainingForResult.bind(this, ctx));
    }
  }

  private drawWords(ctx) {
    if (!this.calcutedWords?.length) return;
    const [minSize, maxSize] = this.sizeRange;
    const maxValue = this.data[0]?.value;
    const minValue = this.data[this.data.length - 1]?.value;
    // 排序
    this.calcutedWords.forEach((word: Word, index) => {
      const id = word?.id || uuid();
      // 绘制文本
      const textRender = new RotateTextRender(word.name);
      // 根据数据比例计算fontSize
      // eslint-disable-next-line max-len
      const fontSize = (word?.fontSize || (maxSize - ((maxValue - word.value) * (maxSize - minSize)) / (maxValue - minValue)));
      const colors = this.config.colorList || this.optionManager.colorArray;
      const color = word?.color || colors[index % colors?.length];
      textRender.setFont(`${this.hoverWord?.id === id ? 'bold' : 'normal'} ${fontSize * this.drawPercent}px ${DEFAULT_FONT_FAMILY}`);
      textRender.textAlign = 'center';
      textRender.textBaseline = 'alphabetic';
      textRender.setColor(color);
      if (!this.hoverWord) {
        const { width, height } = textRender.getSize();
        word.width = width;
        word.height = height;
        word.id = id;
        word.color = color;
      }
      // word已经有位置信息
      // this.getWordPosition(word);
      // 设置位置坐标信息并绘制
      textRender.setPosition(word.x, word.y);
      textRender.draw(ctx);
    });
  }

  /**
   * 判断当前鼠标位置所处的文字区域
   * @param point 坐标位置
   */
  public calcuteWordInPoint(point: Point) {
    let word: Word = null;
    // if (this.calcutedWords?.length) {
    //   this.calcutedWords.forEach((cur) => {
    //     if (isInRect(cur, point.x, point.y, true)) {
    //       word = cur;
    //     }
    //   });
    // }
    word = getWordInfo(point.x, point.y, this.calcutedWords, 1);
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
        seriesType: 'wordcloudShape',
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

  private getConfig(optionManager) {
    const defaultColorList = optionManager.colorArray;
    const defConfig: WordCloudShapeOptions = {
      dataIndexKey: 'id',
      size: [this.width, this.height],
      fontFamily: {
        field: 'font',
      },
      fontSize: {
        field: 'value',
      },
      text: {
        field: 'name',
      },
      fontWeight: defaultFontWeight,
      fillingFontWeight: defaultFontWeight,
      colorMode: 'ordinal',
      colorField: {
        field: 'name',
      },
      fillingColorField: {
        field: 'name',
      },
      padding: 0.5,
      fillingPadding: 0.5,
      colorList: defaultColorList,
      fillingColorList: defaultColorList,
      shape: '<svg width="18" height="13" viewBox="0 0 18 13" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_6302_590)"><path fill-rule="evenodd" clip-rule="evenodd" d="M14.4 12.3181C14.547 12.3391 14.6972 12.35 14.85 12.35C16.5897 12.35 18 10.9397 18 9.20002C18 7.86187 17.1656 6.71861 15.9887 6.26214C15.9962 6.17575 16 6.08832 16 6C16 4.34315 14.6569 3 13 3C12.6381 3 12.2912 3.06408 11.97 3.18151C11.1224 1.67086 9.50542 0.650024 7.65 0.650024C5.0303 0.650024 2.88592 2.68506 2.71146 5.26051C1.15294 5.65615 0 7.06844 0 8.75002C0 10.7382 1.61177 12.35 3.6 12.35L14.4 12.35V12.3181Z" fill="black"/></g><defs><clipPath id="clip0_6302_590"><rect width="18" height="13" fill="white"/></clipPath></defs></svg>',
      // fillingRatio: 1,
      // ratio: 1,
      fillingRotateList: [0],
      random: false,
      textLayoutTimes: 5,
      fontSizeShrinkFactor: 0.8,
      stepFactor: 2,
      layoutMode: 'ensureMappingEnlarge',
      fontSizeEnlargeFactor: 1.5,
      fillingInitialFontSize: 20,
      // fillingDeltaFontSize: 5,
      // fillingDeltaFontSizeFactor: 0.8,
      fillingInitialOpacity: opacityForFillingWord,
      fillingDeltaOpacity: opacityForFillingWord,
      // fillingXRatioStep: 0.008,
      // fillingYRatioStep: 0.008,
    };
    const config = optionManager.getFromOption('wordcloudShape', {});
    this.config = { ...defConfig, ...config };
  }

  private trainingForResult(ctx) {
    if (this.layoutTask) {
      const output = this.layoutTask.progressiveOutput();
      if (output.length > 0) {
        this.calcutedWords = output;
        // this.drawWords(ctx);
      }
    }
    if (this.layoutTask?.unfinished()) {
      this.layoutTask?.progressiveRun();
      requestAnimationFrame(this.trainingForResult.bind(this, ctx));
    } else {
      this.status = LayoutStatus.finish;
    }
  }
}
