/* eslint-disable @typescript-eslint/naming-convention */
import Pipeline from '../../interface/pipeline';
import TableRender from '../../render/TableRender';
import SwimLane from './swimLane';
import EventHandler from '../../event/EventHandler';

// 主要作用：保存swimLane分组、绘制swimLane
export default class swimLaneGroup extends Pipeline {
  // serie配置
  public serie;
  // label数组
  public labels;
  // 是否需要重绘
  public needRefresh = true;
  // table布局
  public tableRender = new TableRender();
  // 子元素
  public children: any = [];
  public eventHandler: EventHandler;
  /**
 * 获取子元素
 * @returns
 */
  public getChildren() {
    return this.children.concat();
  }
  /**
   * 设置重绘
   */
  public setDirty() {
    this.eventHandler.dispatchPropertyChangeEvent({ source: this, type: 'dirty' });
  }
  /**
   * 添加子元素
   * @param data
   */
  public addSwimLane(data) {
    if (data instanceof Array) {
      data.forEach((item) => {
        if (item instanceof SwimLane) {
          item.parent = this;
          if (this.children.indexOf(item) < 0) {
            this.children.push(item);
          }
        }
      });
    } else if (data instanceof SwimLane) {
      data.parent = this;
      if (this.children.indexOf(data) < 0) {
        this.children.push(data);
      }
    }
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw = (ctx) => {
    this.children.forEach((swimLane) => {
      swimLane.draw(ctx, this);
    });
    this.needRefresh = false;
  };
}
