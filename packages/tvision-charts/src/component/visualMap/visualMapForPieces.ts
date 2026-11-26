import Rect from '../../interface/Rect';
import BasicRenderItem from '../../render/BasicRenderItem';
import RotateTextRender from '../../render/rotateTextRender';
import TableRender from '../../render/TableRender';
import TRRenderItem from '../../render/trRenderItem';
import { DEFAULT_FONT } from '../../utils/constant';
import WrapperRotateRenderForBasicRender from '../../render/wrapperRotateTextRenderForBasicRender';
import {
  CompareOperate,
  getByPath,
  getLabelAndColor,
  getMin,
  operateCompare,
  quicklyFindInArray,
  quicklyForEach,
} from '../../utils/commonUtil';
import { calculatePosition, roundRectPath, validateRect } from '../../utils/drawUtil';
import { FontProperty } from '../../utils/FontProperty';
import VisualMap from './visualMap';

const OperateKeys = Object.values(CompareOperate);
/**
 * VisualMapForPieces
 */
export default class VisualMapForPieces extends VisualMap {
  tableRender = new TableRender();
  /**
   * 计算颜色
   * @param value
   * @returns
   */
  calculateColor(value): string {
    const pieces = getByPath(this.visualMapParam, ['pieces']);
    const theItem = quicklyFindInArray(pieces, (item) => {
      if (this.doCompare(value, item)) {
        return item;
      }
    });
    if (theItem) {
      return theItem.color;
    }
  }
  /**
   * 比较  'LT' = 'lt','LTE' = 'lte','GT' = 'gt','GTE' = 'gte','EQ' = 'eq','NE' = 'ne','NEQ' = 'neq'对应的value是否变化
   * @param value
   * @param item
   * @returns
   */
  private doCompare(value, item) {
    if (item) {
      const allKeys = Object.keys(item);
      let count = 0;
      const flag = quicklyFindInArray(allKeys, (key) => {
        if (key && OperateKeys.indexOf(key) >= 0) {
          if (!operateCompare(value, key, item[key])) {
            return false;
          }
          count = count + 1;
        }
      });
      if (count > 0 && flag !== false) {
        // 发生变化
        return true;
      }
    }
  }
  /**
   * 计算位置
   * @param rect
   */
  calculateLayout(rect) {
    this.tableRender.clear();
    const pieces = getByPath(this.visualMapParam, ['pieces']);
    const textStyle = getByPath(this.visualMapParam, ['textStyle']);
    let font = DEFAULT_FONT;
    // 字体颜色
    let fontColor;
    if (textStyle) {
      // 文本样式
      const fontProperty = new FontProperty();
      fontProperty.setMap(textStyle);
      font = fontProperty.toString();
      fontColor = textStyle.color;
    }

    quicklyForEach(pieces, (item: any = {} as any) => {
      const { label } = getLabelAndColor(item.label);
      let tempFont = font;
      let tempFontColor = fontColor;
      const tempTextStyle = getByPath(item, ['textStyle']);
      if (tempTextStyle) {
        const tempFontProperty = new FontProperty();
        tempFontProperty.setMap(tempTextStyle);
        tempFont = tempFontProperty.toString();
        tempFontColor = tempTextStyle.fontColor ? tempTextStyle.color : tempFontColor;
      }
      const textRender = new RotateTextRender(label, tempFont, tempFontColor);
      const textWrapper = new WrapperRotateRenderForBasicRender(textRender);
      const block = new BlockRender();
      // 设置颜色块的宽度
      block.setWidth(20);
      // 设置颜色块的高度
      block.setHeight(20);
      // 设置方块的颜色
      block.setFillColor(item.color);
      const trRender = new TRRenderItem();
      trRender.setPaddings({ paddingTop: 2, paddingBottom: 2 });
      trRender.add(block);
      trRender.add(textWrapper);
      // table布局
      this.tableRender.add(trRender);
    });
    // table布局计算坐标
    this.tableRender.calculateLayout();
    // 获取所占的矩形
    const tableRect = this.tableRender.getRect();
    // 获取左上角位置
    const pos = calculatePosition(rect, tableRect, { horizontal: 'left', vertical: 'bottom' });
    // 设置左上角坐标
    this.tableRender.setPosition(pos.x, pos.y);
    // 计算完成，不用重复计算
    this.setNeedRecalculate(false);
  }
  /**
   *  获取所占矩形
   * @returns
   */
  getRect() {
    return this.tableRender.getRect();
  }
  /**
   * 绘制方法
   * @param ctx
   * @returns
   */
  draw(ctx) {
    this.setNeedRepaint(false);
    if (!this.isVisible()) {
      return;
    }
    ctx.save();
    this.tableRender.draw(ctx);
    ctx.restore();
  }
}

class BlockRender extends BasicRenderItem {
  rect: Rect;
  fillColor: string;
  strokeColor: string;
  // 设置填充色
  setFillColor(color) {
    this.fillColor = color;
  }
  /**
   *  设置方块的边框色
   *
   * /
  setStrokeColor(color) {
    this.strokeColor = color;
  }
  /**
   *获取尺寸
   * @returns
   */
  getSize() {
    return { width: this.width, height: this.height };
  }
  /**
   * 计算位置
   * @param rect
   */
  calculateLayout(rect) {
    this.rect = rect;
  }
  /**
   * 获取方块所占的矩形位置
   * @returns
   */
  getRect() {
    return this.rect;
  }
  /**
   * 绘制方法
   * @param ctx
   */
  draw(ctx: CanvasRenderingContext2D) {
    if (validateRect(this.rect)) {
      const wh = getMin(this.width, this.height, this.rect.width, this.rect.height);
      const pos = calculatePosition(
        this.rect,
        { width: wh, height: wh },
        { horizontal: 'middle', vertical: 'middle' },
        { horizontal: 'left', vertical: 'top' },
      );
      ctx.save();
      ctx.beginPath();
      // 构造圆角矩形路径
      roundRectPath(ctx, pos.x, pos.y, wh, wh, 1);
      if (this.fillColor) {
        ctx.fillStyle = this.fillColor;
        // 填充颜色
        ctx.fill();
      }
      if (this.strokeColor) {
        ctx.strokeStyle = this.strokeColor;
        // 描绘边框
        ctx.stroke();
      }
      ctx.closePath();
      ctx.restore();
    }
  }
}
