import { LegendItem } from './legendItem';
import { LegendOption, LegendTextStyle } from '../../export/legend';
import { assign } from '../../utils/commonUtil';
import { ChartTypeEnum, DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { getTextWidth, getFontHeight, drawText, getTextSize, drawArc, drawRect } from '../../utils/drawUtil';
import { FontProperty } from '../../utils/FontProperty';
import { getLegendItemOption } from '../../theme';
import Pipeline from '../../interface/pipeline';
/** 从legend option提取的用于绘制legend item的配置名 */
type LegendItemOptionKeys = 'icon' | 'iconWidth' | 'iconHeight' | 'iconTextGap' | 'inactiveColor' | 'inactiveTextColor';
/** 从legend option提取的用于绘制legend item的配置 */
type LegendItemOption = Pick<Required<LegendOption>, LegendItemOptionKeys> & {
  textStyle: LegendTextStyle
};

/** 图例图标绘制策略 */
const drawStrategy: {
  [key in LegendItemOption['icon']]: (
    ctx: CanvasRenderingContext2D,
    rect: any,
    option: LegendItemOption,
    color: string
  ) => void;
} = {
  rect: (ctx, rect, option, color) => {
    const strokeColor = ''; // 不需要上色
    // 绘制矩形
    drawRect(
      ctx,
      rect.x,
      rect.y + (rect.height - option.iconHeight) / 2,
      option.iconWidth,
      option.iconHeight,
      strokeColor,
      color,
    );
  },
  square: (ctx, rect, option, color) => {
    const strokeColor = ''; // 不需要上色
    // 绘制矩形
    drawRect(
      ctx,
      rect.x,
      rect.y + (rect.height - option.iconHeight) / 2,
      option.iconWidth,
      option.iconHeight,
      strokeColor,
      color,
    );
  },
  round: (ctx, rect, option, color) => {
    const strokeColor = ''; // 不需要上色
    const radius = option.iconWidth / 2;
    // 绘制圆
    drawArc(
      ctx,
      rect.x + radius,
      rect.y + rect.height / 2,
      radius,
      strokeColor,
      color,
    );
  },
};

/**
 * 默认的图例类型
 */
export class TvisionLegendItem extends LegendItem {
  private option: LegendItemOption = {
    icon: 'rect',
    // icon宽度画
    iconWidth: 10,
    // icon高度
    iconHeight: 3,
    iconTextGap: 8,
    inactiveColor: '#dcdcdc',
    inactiveTextColor: '',
    // 文本配置
    textStyle: {
      // 文本颜色
      color: '#000',
      fontVariant: '',
      fontStyle: '',
      fontWeight: 'normal',
      // 字体大小
      fontSize: '12px',
      // 字体
      fontFamily: DEFAULT_FONT_FAMILY,
    },
  };
  public size?: {
    width: number;
    height: number;
    labelWidth: number;
  };
  // x坐标
  public x: number;
  // y坐标
  public y: number;
  // 宽度
  public width: number;
  // 高度
  public height: number;

  public setOption(option: LegendOption) {
    this.option = assign(this.option, {
      ...getLegendItemOption(option.icon), // 不同的icon有不同的默认值，取自token值
    }, option);
    const font = new FontProperty();
    font.setMap(this.option.textStyle);
    this.setFont(font.toString());
    this.setFontColor(this.option.textStyle.color);
    this.setGrayColor(this.option.inactiveColor);
    if (this.option.icon === 'round' || this.option.icon === 'square') { // 圆形、方形取width值作为高度
      this.option.iconHeight = this.option.iconWidth;
    }
  }
  /**
 * 计算位置
 * @returns
 */
  public calculateSize() {
    const labelWidth = getTextWidth(this.showName, this.font);
    const labelHeight = getFontHeight(this.font);
    const height = Math.max(labelHeight, this.option.iconHeight);
    const width = labelWidth + this.option.iconWidth + this.option.iconTextGap;
    this.width = width;
    this.height = height;
    return { width, height, labelWidth };
  }
  /**
 * 获取尺寸
 * @returns
 */
  public getSize = () => {
    if (!this.size) {
      this.size = this.calculateSize();
    }
    return this.size;
  };
  /**
   * 获取icon
   * @returns
   */
  public getIcon = (pipeline: Pipeline): string => {
    if (pipeline.getSeriesType() === ChartTypeEnum.line) {
      return 'rect';
    } if (pipeline.getSeriesType() === ChartTypeEnum.pie) {
      return 'round';
    } if (pipeline.getSeriesType() === ChartTypeEnum.scatter) {
      return 'round';
    }
    return 'square';
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw = (ctx) => {
    const rect = this.getRect();
    const text = this.getShowName();
    const fontColor = this.option.textStyle.color;
    const textSize = getTextSize(text, this.font);
    const itemColor = this.isDisable() ? this.getGrayColor() : this.color;

    drawStrategy[this.option.icon](ctx, rect, this.option, itemColor);

    if (rect.width > textSize.width) {
      const x = rect.x + this.option.iconWidth + this.option.iconTextGap;
      const y = rect.y  + rect.height / 2;
      drawText(
        ctx, text, x, y,
        this.isDisable() ? this.option.inactiveTextColor || this.getGrayColor() : fontColor,
        this.font,
        'start', 'middle',
      );
    }
  };
}
