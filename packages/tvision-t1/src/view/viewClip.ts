import { removeDom, uuid } from '../utils/commonUtil';
import { Matrix, matrixMultiply } from '../utils/matrixUtil';
import { isInRect, createShadowContainer, getDomRect } from '../utils/drawUtil';

export default class ViewClip {
  public x; // viewClip在canvas上x坐标
  public y; // viewClip在canvas上y坐标
  public outerWidth; // 可见范围宽度
  public outerHeight; // 可见范围的高度
  public shadowId; // shadowCanvas的id
  public viewPosX; // 在shadowCanvas上图形截取的x坐标
  public viewPosY; // 在shadowCanvas上图形截取的y坐标
  public innerWidth; // 全部的宽度

  public getMatrix() {
    const translate1 = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [-this.viewPosX, -this.viewPosY, 1],
    ]);
    const translate2 = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [this.x, this.y, 1],
    ]);
    const matrix = matrixMultiply(translate1, translate2);
    return matrix;
  }
  public createShadowCanvas(id, width, height) {
    const dom = document.createElement('canvas');
    dom.setAttribute('width', width);
    dom.setAttribute('height', height);
    dom.setAttribute('id', `${id}_canvas`);
    return dom;
  }
  public setViewPos(x, y) {
    this.viewPosX = x;
    this.viewPosY = y;
  }
  public getViewRect() {
    // 可见范围的rect
    return { x: this.viewPosX, y: this.viewPosY, width: this.outerWidth, height: this.outerHeight };
  }
  public setPosition(x, y) {
    this.x = x;
    this.y = y;
  }
  public setSize(width, height) {
    //
    this.outerWidth = width;
    this.outerHeight = height;
  }
  public getSize() {
    return { width: this.outerWidth, height: this.outerHeight };
  }
  public setInnerWidth(innerWidth) {
    // 实际的宽度，包括不可见的宽度
    this.innerWidth = innerWidth;
  }
  public getInnerWidth() {
    return this.innerWidth;
  }
  public getShadowCanvas(width, height) {
    // 获取不可见的canvas
    const id = uuid();
    let needCreate = false;
    let canvas;
    if (!this.shadowId) {
      needCreate = true;
    } else {
      canvas = document.getElementById(`${this.shadowId}_canvas`);
      if (canvas && canvas.tagName === 'CANVAS') {
        canvas.setAttribute('width', width);
        canvas.setAttribute('height', height);
      } else {
        needCreate = true;
      }
    }
    if (needCreate) {
      const container = createShadowContainer(`${id}_container`);
      canvas = this.createShadowCanvas(id, width, height);
      document.body.appendChild(container);
      container.appendChild(canvas);
      this.shadowId = id;
    }
    return canvas;
  }

  public setupCanvas(canvas) {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return ctx;
  }

  public draw(ctx, array) {
    // 先将全部的图形画在不可见的canvas上，然后通过getImageData截取部分图像
    const canvas = this.getShadowCanvas(this.outerWidth, this.outerHeight);
    const domRect = getDomRect(canvas);
    if (!(domRect?.width > 0 && domRect?.height > 0)) {
      return;
    }
    const shadowCtx = this.setupCanvas(canvas);
    if (!shadowCtx) {
      return;
    }
    shadowCtx.save();
    shadowCtx.clearRect(0, 0, this.outerWidth, this.outerHeight);
    shadowCtx.translate(-this.viewPosX, -this.viewPosY);

    if (array) {
      array.forEach((item) => {
        item.draw(shadowCtx, { x: this.viewPosX, y: this.viewPosY });
      });
    }
    if (this.outerHeight == 0) {
      return;
    }
    shadowCtx.restore();
    ctx.save();
    ctx.drawImage(canvas, this.x, this.y, this.outerWidth, this.outerHeight);
    ctx.restore();
  }
  public isInRectRegion(x, y) {
    const rect = { x: this.x, y: this.y, width: this.outerWidth, height: this.outerHeight };
    return isInRect(rect, x, y);
  }
  public destroy() {
    const container = document.getElementById(`${this.shadowId}_container`);
    if (container) {
      removeDom(container);
    }
  }
}
