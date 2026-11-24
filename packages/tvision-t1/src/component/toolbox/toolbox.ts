import BasicRenderItem from '../../render/BasicRenderItem';
import TableRender from '../../render/TableRender';
import TRRenderItem from '../../render/trRenderItem';
import { ZoomInItem, ZoomBackItem } from './zoomItem';
import SpanRenderItem from '../../render/spanRenderItem';
import { FLOAT } from '../../utils/constant';
import { isInRect, validateRect, rectMinusRect, mergeRect } from '../../utils/drawUtil';
import ProgressBar from '../dataZoom/progressBar';
import EventHandler from '../../event/EventHandler';
import RotateTextRender from '../../render/rotateTextRender';
import IRenderItem from '../../interface/iRenderItem';
import Rect from '../../interface/Rect';
import { get } from '../../utils/commonUtil';

export class Toolbox extends BasicRenderItem {
  // Table布局
  public tableRender: TableRender = new TableRender();
  // 最大的绘图范围，用于调整tooltip的位置
  public parentRect;
  public eventHandler: EventHandler;
  // 从option中读取的配置
  public toolboxParam;
  public progressBar: ProgressBar;
  public zooming;
  // 缩放记录
  public zoomRecords: any = [];
  // 是否允许通进行鼠标拖拽缩放
  public enableZoom = false;
  // 点击‘区域还原’时的回调
  public progressChange;
  // 局部刷新对象，用于触发重绘
  public localElement: IRenderItem;
  // tooltip的textRender
  public textRenderForTip: RotateTextRender = new RotateTextRender();
  public constructor() {
    super();
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.textRenderForTip.setVisible(false);
  }
  public setToolboxParam(toolboxParam) {
    this.toolboxParam = toolboxParam;
  }
  public setParentRect(parentRect) {
    this.parentRect = parentRect;
  }
  public setLocalElement(localElement) {
    this.localElement = localElement;
  }
  public setZoomChangeCallback(progressChange) {
    this.progressChange = progressChange;
  }
  public setProgressBar(progressBar) {
    this.progressBar = progressBar;
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  public isZooming() {
    return this.zooming;
  }
  public setZooming(flag) {
    this.zooming = flag;
  }
  public addZoomRecord(record) {
    this.zoomRecords.push(record);
  }

  public isVisible() {
    const feature = get(this.toolboxParam, 'feature') || {};
    return Object.keys(feature)?.length  > 0;
  }

  public calculate() {
    this.tableRender = new TableRender();
    // 设置tableRender的宽度
    this.tableRender.setWidth(this.width);
    // 设置tableRender的左上角
    this.tableRender.setPosition(this.x, this.y);
    // 读取option的配置
    const feature = get(this.toolboxParam, 'feature');
    const dataZoom = get(feature, 'dataZoom');
    const dataZoomShow = get(dataZoom, 'show');
    const iconStyle = get(dataZoom, 'iconStyle');
    let align = get(iconStyle, 'align');
    if (align !== FLOAT.LEFT) {
      // 默认右对齐
      align = FLOAT.RIGHT;
    }
    if (dataZoom && dataZoomShow !== false) {
      // 创建区域缩放按钮
      const trRenderItem = new TRRenderItem();
      trRenderItem.setPaddings({ paddingBottom: 10 });
      // 创建区域缩放还原按钮
      const zoomInItem = new ZoomInItem(this);
      zoomInItem.setPaddings({ paddingLeft: 10, paddingRight: 10, paddingTop: 10, paddingBottom: 10 });
      const zoomInTitle = get(feature, 'dataZoom.title.zoom', '区域缩放');
      const zoomInIcon = get(feature, 'dataZoom.icon.zoom');
      if (zoomInIcon) {
        zoomInItem.setImage(zoomInIcon);
      }
      zoomInItem.setTitle(zoomInTitle);
      zoomInItem.setIconStyle(iconStyle);
      zoomInItem.onMouseDown = () => {
        this.zoomRecords = [];
        const flag = this.isEnableZoom();
        // 按钮启用、关闭
        this.setEnableZoom(!flag);
      };
      // 当前是否允许鼠标拖拽缩放
      zoomInItem.isEnable = () => this.isEnableZoom();
      const zoomBackItem = new ZoomBackItem(this);
      zoomBackItem.setPaddings({ paddingLeft: 10, paddingRight: 10, paddingTop: 10, paddingBottom: 10 });
      const zoomBackTitle = get(feature, 'dataZoom.title.back', '区域缩放还原');
      zoomBackItem.setTitle(zoomBackTitle);
      zoomBackItem.setIconStyle(iconStyle);
      zoomInItem.setFloat(align);
      zoomBackItem.setFloat(align);
      // 存在缩放记录时才允许进行还原操作
      zoomBackItem.isEnable = () => this.zoomRecords?.length > 0;
      zoomBackItem.onMouseDown = () => {
        if (this.zoomRecords && this.zoomRecords.length > 0) {
          const clone = this.zoomRecords.concat();
          const last = clone[clone.length - 1];
          if (this.progressChange && last && last.start >= 0 && last.end <= 1) {
            // 设置progressBar的数值
            this.progressChange(last.start, last.end);
          }
          // 从队列里移除已还原的记录
          clone.splice(clone.length - 1, 1);
          this.zoomRecords = clone;
        }
      };
      // <span>类型的RenderItem
      const span = new SpanRenderItem();
      // 宽度为100%,沾满整个tr render
      span.setOriginWidth('100%');
      span.adds([zoomBackItem, zoomInItem]);
      trRenderItem.add(span);
      this.tableRender.add(trRenderItem);
      // 计算各个renderItem的位置
      this.tableRender.calculateLayout();
    }
  }
  public setWidth(width) {
    this.width = width;
    this.tableRender.setWidth(width);
  }
  public getRect() {
    const tRect = this.tableRender.getRect();
    // const tooltipRect = this.textRenderForTip.getRect();
    return tRect;
  }

  public getDirtyRect() {
    const tRect = this.tableRender.getRect();
    const tooltipRect = this.textRenderForTip.getRect();
    const rect =  mergeRect(tRect, tooltipRect);
    return mergeRect(rect, this.dirtyRect);
  }

  public setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.tableRender.setPosition(x, y);
  }
  public draw(ctx) {
    this.tableRender.draw(ctx);
    const tableDirtyRect = this.tableRender.getDirtyRect();
    this.textRenderForTip.draw(ctx);
    const tipRect = this.textRenderForTip.getRect();
    this.addDirtyRect(tableDirtyRect);
    this.addDirtyRect(tipRect);
  }
  public isEnableZoom() {
    return this.enableZoom;
  }
  public setEnableZoom(flag) {
    this.enableZoom = flag;
  }
  public refresh() {
    if (this.localElement) {
      // 触发toolbox重新绘制
      this.localElement.dirtyItself();
    }
  }
  public handleMouseMove(event) {
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    const rect = this.getRect();
    if (isInRect(rect, x, y)) {
      if (this.tableRender.isHover()) {
        this.tableRender.onMouseMove(x, y);
      } else {
        this.tableRender.setHover(true);
        this.tableRender.onMouseEnter(x, y);
        this.tableRender.onMouseMove(x, y);
      }
    } else {
      if (this.tableRender.isHover()) {
        this.tableRender.setHover(false);
        this.tableRender.onMouseLeave(x, y);
      }
    }
  }
  public handleMouseDown(event) {
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    const rect = this.getRect();
    if (isInRect(rect, x, y)) {
      this.tableRender.onMouseDown(x, y);
    }
  }
  public handleMouseLeave(event) {
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    if (this.tableRender.isHover()) {
      this.tableRender.setHover(false);
      this.tableRender.onMouseLeave(x, y);
    }
  }
  public showTip(title, itemRect) {
    this.textRenderForTip.setVisible(false);
    if (validateRect(itemRect) !== true) {
      return;
    }
    this.textRenderForTip.setText(title);
    this.textRenderForTip.calculateSize();
    this.textRenderForTip.setPosition(itemRect.x + itemRect.width / 2, itemRect.y + itemRect.height, 'middle', 'top');
    // 获取文字的重绘区域
    const rect = this.textRenderForTip.getRect();
    if (validateRect(rect)) {
      // 复制parentRect
      const containerRect = {
        x: this.parentRect.x,
        y: this.parentRect.y,
        width: this.parentRect.width,
        height: this.parentRect.height,
      };
      if (validateRect(containerRect)) {
        // 文字显示在toolbox的下方，重绘区域加上文字的高度
        containerRect.height += rect.height;
        // 计算文字rect在containerRect的padding
        const paddings = rectMinusRect(rect, containerRect);
        if (paddings.paddingLeft < 0) {
          // 文字左侧超过左边界，往右侧调整
          this.textRenderForTip.calculateSize();
          this.textRenderForTip.setPosition(rect.x - paddings.paddingLeft, rect.y, 'left', 'top');
        } else if (paddings.paddingRight < 0) {
          // 文字左侧超过左边界，往左侧调整
          this.textRenderForTip.calculateSize();
          this.textRenderForTip.setPosition(rect.x + paddings.paddingRight, rect.y, 'left', 'top');
        }
        this.textRenderForTip.setVisible(true);
      }
    }
  }
  public hideTip() {
    this.textRenderForTip.setVisible(false);
  }
}

export class ToolboxLocalElement extends BasicRenderItem {
  name = 'toolbox';
  public toolbox: Toolbox;
  public tempWidth: 0;
  public setToolbox(toolbox) {
    this.toolbox = toolbox;
    this.toolbox.setLocalElement(this);
  }
  setTempWidth(width) {
    this.tempWidth = width;
  }

  public isVisible() {
    const flag = super.isVisible();
    if (flag === false) {
      return false;
    }
    return this.toolbox.isVisible();
  }


  public getRect() {
    if (this.toolbox?.isVisible?.() && this.isVisible()) {
      return super.getRect();
    }
  }
  public calculateLayout(rect: any): void {
    super.calculateLayout(rect);
    this.toolbox.setPosition(rect.x, rect.y);
    this.toolbox.setWidth(rect.width);
    this.toolbox.calculate();
    this.toolbox.setParentRect(rect);
  }
  public applySize() {
    if (this.isVisible()) {
      // this.toolbox.setWidth(this.tempWidth);
      // this.toolbox.calculate();
      // const rect =  this.toolbox.getRect();
      // return rect;
      return {
        width: this.tempWidth,
        height: this.tempHeight,
        maxHeight: this.tempMaxHeight,
        maxWidth: this.tempMaxWidth,
      };
    }
  }
  clearDirtyRect(): void {
    this.toolbox.clearDirtyRect();
  }
  setDirtyRect(rect: Rect): void {
    this.toolbox.setDirtyRect(rect);
  }
  public getDirtyRect() {
    const rect = this.toolbox.getDirtyRect();
    return rect;
  }
  public draw(ctx) {
    this.toolbox.draw(ctx);
  }
}
