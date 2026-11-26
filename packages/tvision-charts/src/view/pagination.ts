import { getMin, getRectCenter } from '../utils/commonUtil';
import { buildPath,  isInRect } from '../utils/drawUtil';
import { getInverseMatrix, pointMultiplyMatrix } from '../utils/matrixUtil';
/**
 * 提供图例上一页、下一页按钮，内容绘制调用viewClip的draw方法
 */
const triangleWidth = 6;
const triangleHeight = 6;
export default class Pagination {
  // x坐标
  public x;
  // y坐标
  public y;
  // 宽度
  public width;
  // 高度
  public height;
  // 按钮宽度
  public btnWidth;
  // 按钮高度
  public btnHeight;
  // 内部的宽度
  public innerWidth;
  // 当前页
  public currentPage = 1;
  // 页数
  public pageCount = 0;
  public viewClip;
  // 刷新的标志
  public needRefreshFlag = true;
  // 点击回调
  public clickCallback;
  public viewClickCallback;
  /**
   * 设置页数
   * @param pageCount
   */
  public setPageCount(pageCount) {
    let page = Math.floor(pageCount);
    if (page < 0) {
      page = 0;
    }
    this.pageCount = page;
  }
  /**
 * 当前页码
 * @param currentPage
 */
  public setCurrentPage(currentPage) {
    let page = Math.floor(currentPage);
    if (page > this.pageCount) {
      page = this.pageCount;
    } else if (page < 1) {
      page = 1;
    }
    this.currentPage = page;
  }
  /**
 * 下一页
 */
  public next() {
    let count = 0;
    const current = this.currentPage;
    if (this.viewClip) {
      const innerWidth = this.viewClip.getInnerWidth();
      const viewWidth = this.getViewWidth();
      if (viewWidth !== 0) {
        count = Math.ceil(innerWidth / viewWidth);
        this.currentPage = current + 1 > count ? current : current + 1;
        const index = this.currentPage - 1 < 0 ? 0 : this.currentPage - 1;
        const viewRect = this.viewClip.getViewRect();
        const viewX = this.x + index * viewWidth;
        this.viewClip.setViewPos(viewX, viewRect.y);
      } else {
        this.currentPage = 1;
        this.pageCount = 0;
      }
      if (typeof this.clickCallback === 'function') {
        this.clickCallback({ currentPage: this.currentPage, pageCount: this.pageCount });
      }
    }
    this.needRefreshFlag = true;
  }
  /**
 * 前一夜
 */
  public previous() {
    let current = this.currentPage;
    if (this.viewClip) {
      const innerWidth = this.viewClip.getInnerWidth();
      const viewWidth = this.getViewWidth();
      if (viewWidth !== 0) {
        const count = Math.ceil(innerWidth / viewWidth);
        if (this.currentPage > count) {
          current = count;
        }
        current = current - 1 < 1 ? 1 : current - 1;
        const index = current - 1 < 0 ? 0 : current - 1;
        const viewRect = this.viewClip.getViewRect();
        const viewX = this.x + index * viewWidth;
        this.viewClip.setViewPos(viewX, viewRect.y);
      } else {
        this.pageCount = 0;
      }
      this.currentPage = current;
      if (typeof this.clickCallback === 'function') {
        this.clickCallback({ currentPage: this.currentPage, pageCount: this.pageCount });
      }
    }
    this.needRefreshFlag = true;
  }
  /**
   * 设置尺寸
   * @param width
   * @param height
   */
  public setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  /**
   * 设置坐标
   * @param x
   * @param y
   */
  public setPosition(x, y) {
    this.x = x;
    this.y = y;
  }
  /**
 * 获取宽度
 * @returns
 */
  public getViewWidth() {
    // 可绘制的宽度
    const width = this.width - 2 * this.btnWidth;
    return width < 0 ? 0 : width;
  }
  /**
   * 设置按钮的尺寸
   * @param btnWidth
   * @param btnHeight
   */
  public setBtnSize(btnWidth, btnHeight) {
    this.btnWidth = btnWidth;
    this.btnHeight = btnHeight;
    if (this.width) {
      const innerWidth = this.width - 2 * btnWidth;
      this.innerWidth = innerWidth;
    }
  }
  /**
   * 数百哦点击
   * @param event
   */
  public onClick(event) {
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    if (this.isInLeftBtn(x, y)) {
      this.previous();
    } else if (this.isInRightBtn(x, y)) {
      this.next();
    } else if (this.isInPaginationView(x, y)) {
      /*  let matrix = this.viewClip.getMatrix();
             let inverseMatrix = getInverseMatrix(matrix);
             let p = pointMultiplyMatrix({ x: x, y: y }, inverseMatrix); */
      const p = this.transformPos(x, y);
      if (typeof this.viewClickCallback === 'function') {
        this.viewClickCallback(p);
      }
    }
  }
  /**
   * 判断是否在左侧按钮
   * @param x
   * @param y
   * @returns
   */
  public isInLeftBtn(x, y) {
    const btnRect = { x: this.x, y: this.y, width: this.btnWidth, height: this.btnHeight };
    return isInRect(btnRect, x, y);
  }
  /**
   * 判断是否在右侧按钮
   * @param x
   * @param y
   * @returns
   */
  public isInRightBtn(x, y) {
    let offsetX = this.width - this.btnWidth;
    if (offsetX < 0) {
      offsetX = 0;
    }
    const btnRect = { x: this.x + offsetX, y: this.y, width: this.btnWidth, height: this.btnHeight };
    return isInRect(btnRect, x, y);
  }
  public setViewClip(viewClip) {
    this.viewClip = viewClip;
  }
  /**
   * 绘制方法
   * @param ctx
   * @param array
   */
  public draw(ctx, array) {
    this.drawLeftBtn(ctx);
    this.drawRightBtn(ctx);
    const innerWidth = this.width - 2 * this.btnWidth;
    if (innerWidth > 0 && this.viewClip) {
      const size = this.viewClip.getSize();
      // 让viewClip在pagination内垂直居中
      const startY = this.y + (this.height - size.height) * 0.5;
      this.viewClip.setPosition(this.x + this.btnWidth, startY);
      this.viewClip.draw(ctx, array);
    }
  }
  /**
   * 是否需要刷新
   * @returns
   */
  public needRefresh() {
    return this.needRefreshFlag;
  }
  /**
 * 刷新
 * @param flag
 */
  public refresh(flag) {
    this.needRefreshFlag = flag !== false;
  }
  /**
 * 设置点击回调
 * @param clickCallback
 */
  public setClickCallback(clickCallback) {
    this.clickCallback = clickCallback;
  }
  public setViewClickCallback(viewClickCallback) {
    this.viewClickCallback = viewClickCallback;
  }
  public isInPaginationView(x, y) {
    const rect = { x: this.x + this.btnWidth, y: this.y, width: this.width - 2 * this.btnWidth, height: this.height };
    return isInRect(rect, x, y);
  }
  /**
   * 是否需要展示成分页
   * @returns
   */
  public needPagination() {
    if (this.viewClip) {
      const innerWidth = this.viewClip.getInnerWidth();
      const size = this.viewClip.getSize();
      const { width } = size;
      if (innerWidth > width) {
        return true;
      }
    }
    return false;
  }
  /**
   * 变换坐标
   * @param x
   * @param y
   * @returns
   */
  public transformPos(x, y) {
    const matrix = this.viewClip.getMatrix();
    const inverse = getInverseMatrix(matrix);
    const point = pointMultiplyMatrix({ x, y }, inverse);
    return point;
  }
  /**
   * 绘制左侧按钮
   * @param ctx
   */
  public drawLeftBtn(ctx) {
    const points: any = [];
    // points.push({ x: this.x, y: this.y + this.btnHeight / 2 });
    // points.push({ x: this.x + this.btnWidth, y: this.y });
    // points.push({ x: this.x + this.btnWidth, y: this.y + this.btnHeight });
    const tWidth = getMin(this.btnWidth, triangleWidth) / 2;
    const tHeight = getMin(this.btnHeight, triangleHeight) / 2;
    const center = getRectCenter({
      x: this.x,
      y: this.y,
      height: this.btnHeight,
      width: this.btnWidth,
    });
    points.push({ x: center.x - tWidth, y: center.y });
    points.push({
      x: center.x + tWidth,
      y: center.y - tHeight,
    });
    points.push({
      x: center.x + tWidth,
      y: center.y + tHeight,
    });
    ctx.save();
    buildPath(ctx, points);
    ctx.closePath();
    ctx.fillStyle = '#2F4554';
    ctx.fill();
    ctx.restore();
  }
  /**
   * 绘制右侧按钮
   * @param ctx
   */
  public drawRightBtn(ctx) {
    const points: any = [];
    // points.push({ x: this.width - this.btnWidth, y: this.y });
    // points.push({ x: this.width, y: this.y + this.btnHeight / 2 });
    // points.push({ x: this.width - this.btnWidth, y: this.y + this.btnHeight });
    const tWidth = getMin(this.btnWidth, triangleWidth) / 2;
    const tHeight = getMin(this.btnHeight, triangleHeight) / 2;
    const center = getRectCenter({
      x: this.x + this.width - this.btnWidth,
      y: this.y,
      height: this.btnHeight,
      width: this.btnWidth,
    });

    points.push({
      x: center.x - tWidth,
      y: center.y - tHeight,
    });
    points.push({ x: center.x + tWidth, y: center.y });
    points.push({
      x: center.x - tWidth,
      y: center.y + tHeight,
    });
    ctx.save();
    buildPath(ctx, points);
    ctx.closePath();
    ctx.fillStyle = '#2F4554';
    ctx.fill();
    ctx.restore();
  }

  public calculateImgScalePos(targetRect, imgRect) {
    const wScale = imgRect.width / targetRect.width;
    const hScale = imgRect.height / targetRect.height;
    let scale = 1;
    if (wScale > hScale) {
      scale = 1 / wScale;
    } else {
      scale = 1 / hScale;
    }
    const iW = imgRect.width * scale;
    const iH = imgRect.width * scale;

    const startX = targetRect.x + (targetRect.width - iW) / 2;
    const startY = targetRect.y + (targetRect.height - iH) / 2;
    return { x: startX, y: startY, width: iW, height: iH };
  }
}
