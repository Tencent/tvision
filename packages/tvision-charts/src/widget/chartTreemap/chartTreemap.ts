import defaultsManager from '../../option/defaults';
import { ElementUI } from '../../interface/elementUI';
import Pipeline from '../../interface/pipeline';
import { Grid } from '../../export/grid';
import { DEFAULT_FONT_FAMILY, DEFAULT_FONT_SIZE } from '../../utils/constant';
import RotateTextRender from '../../render/rotateTextRender';
import { getColorByRankInMajor, getContrastTextColor } from '../../utils/colorUtil';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';

export class ChartTreemap extends Pipeline implements ElementUI {
    static readonly type ='treemap';
    static readonly defaultSerie = {};
    static readonly customs = {};
    public data;
    public grid: Grid;
    // 触发属性变更事件
    public eventHandler;
    // 画布的宽度
    public width;
    // 画布的高度
    public height;
    public pipeEventHandler;
    public feature;
    public value;
    // legend的名字
    public name;
    public color;
    public percent;
    // 在同级矩形中的排名，决定颜色的深浅
    private rank = 0;
    private static nameColorMap = new Map<string, string>();

    public constructor(name, value, data) {
      super();
      this.setName(name);
      this.setValue(value);
      this.setData(data);
      // console.log({ name, value, data });
    // this.eventHandler = eventHandler;
    // this.data = series?.data;
    }

    public draw(ctx, parent): void {
      const color = this.resolveColor(parent?.color);

      this.setColor(color);
      this.drawLabeledRect(ctx, getContrastTextColor(color));
    }

    /**
     * 根据同级排名和所属色系计算矩形颜色：数值越大颜色越深
     * @param parentColor 所属分组的颜色，为空时使用默认色系
     */
    public resolveColor(parentColor: string) {
      return getColorByRankInMajor(this.rank, parentColor);
    }

    public setRank(rank: number) {
      this.rank = rank;
    }
    /**
     * 绘制带标签的矩形，矩形位置取自布局数据，填充色取自当前颜色
     * @param {CanvasRenderingContext2D} ctx - Canvas绘图上下文
     * @param {string} [textColor='#fff'] - 文本颜色
     */
    public drawLabeledRect(ctx, textColor = '#fff') {
      const name = this.getName();
      const { x0, x1, y0, y1 } = this.getData();

      // 计算矩形宽度和高度
      const width = x1 - x0;
      const height = y1 - y0;

      ctx.strokeStyle = '#ffffff'; // 白色边框
      ctx.lineWidth = 2; // 边框宽度2像素
      ctx.strokeRect(x0, y0, width, height);

      // 绘制矩形
      ctx.fillStyle = this.color;
      ctx.fillRect(x0, y0, width, height);

      // 设置文本样式
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 计算文本位置（矩形中心）


      const centerTextRender = new RotateTextRender();
      centerTextRender.setText(name);
      centerTextRender.setColor(textColor);
      centerTextRender.setFont(`${DEFAULT_FONT_SIZE}px ${DEFAULT_FONT_FAMILY}`);
      centerTextRender.setMaxWidth(width);
      centerTextRender.calculate();

      const textWidth = centerTextRender.size.width;
      const textHeight = centerTextRender.size.height;


      const centerX = x0 + width / 2 -  textWidth / 2;
      const centerY = y0 + height / 2 - textHeight / 2;

      centerTextRender.setPosition(centerX, centerY);
      centerTextRender.draw(ctx);
    }

    /**
     * 获取hover的数据
     * @param x
     * @param y
     * @param datas
     * @returns
   */
    public getHover = (x, y, datas) => {
      const { x0, x1, y0, y1 } = this.getData();
      const data: any = { items: [] };

      if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
        const info = this.buildTooltipInfo();


        data.items.push(info);
        datas.push(data);
        return true;
      }

      return false;
    }

    public buildTooltipInfo() {
      return {
        seriesType: 'treemap',
        seriesIndex: this.getSeriesIndex(),
        seriesName: this.getSeriesName(),
        name: this.getName(),
        dataIndex: 0,
        value: this.getValue(),
        color: this.getColor(),
        percent: this.getPercent(),
        marker: getDefaultTooltipMarker({
          seriesType: 'treemap',
          color: this.getColor(),
        }),
        data: { value: this.getValue(), name: this.getSeriesName() },
      };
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

    public setValue(value) {
    // if (!isNum(value)) {
    //   throw 'value is can\'t convert to number!';
    // }
      this.value = value;
    }
    public getValue() {
      return this.value;
    }

    // public getDataIndex() {
    //   return this.dataIndex;
    // }

    public onEnter() {
    }

    public setPercent(value) {
      this.percent  = value;
    }

    public getPercent() {
      return this.percent;
    }
}

defaultsManager.register(ChartTreemap);

