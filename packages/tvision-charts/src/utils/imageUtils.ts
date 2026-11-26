import { getByPath, getMax, getMin, quicklyForEach, unionRect } from './commonUtil';
import { calculatePosition, validateRect } from './drawUtil';
import SvgPath, { completeSvgPathParamArray } from './svg/svgPath';
import { createWorldMatrix } from './matrixUtil';

const cache = {};

export function registerImage(id, url, success: any = undefined, fail: any = undefined) {
  // 图片对象
  const imageObj = new PicImageObj(null);
  cache[id] = imageObj;
  imageObj.setName(id);
  // 加载图片对象
  loadImage(
    url,
    (result) => {
      imageObj.image = result.image;
      imageObj.width = result.width;
      imageObj.height = result.height;
      if (typeof success === 'function') {
        success(imageObj);
      }
    },
    (obj) => {
      if (cache[id] === imageObj) {
        delete cache[id];
      }
      if (typeof fail === 'function') {
        fail(obj);
      }
    },
  );
}

class ImageObj {
  // 配置的参数
  public param;
  // 名字
  public name;
  // 绘制方法
  public draw: Function;
  public constructor(param) {
    this.param = param;
  }
  /**
   * 获取名字
   * @returns
   */
  public getName() {
    return this.name;
  }
  /**
   * 设置名字
   * @param name
   */
  public setName(name) {
    this.name = name;
  }
}
export class PicImageObj extends ImageObj {
  // imageurl
  public imageName;
  // 缓存
  public cache;
  // 宽度
  public width;
  // 高度
  public height;
  public image;
  // 绘制方法
  public draw = (ctx, x, y, width, height, stretching = false) => {
    // 放大倍数
    let scale = 1;
    let pos;
    let size;
    if (stretching) {
      pos = { x, y };
      size = { width, height };
    } else {
      const heightScale = this.height / height;
      const widthScale = this.width / width;
      if (widthScale > heightScale) {
        scale = heightScale;
      } else {
        scale = widthScale;
      }
      // 在矩形内剧中对齐
      const alignment = { horizontal: 'middle', vertical: 'middle' };
      size = { width: this.width / scale, height: this.height / scale };
      // 计算出绘制的左上角
      pos = calculatePosition({ x, y, width, height }, size, alignment, alignment);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(this.image, 0, 0, this.width, this.height, pos.x, pos.y, size.width, size.height);
    ctx.restore();
  };
}


export class SvgImageObj extends ImageObj {
  public svgPaths: Array<SvgPath>;
  public otherOption: any;
  public constructor(param, otherOption = {}) {
    super(param);
    this.otherOption = otherOption;
    const result = completeSvgPathParamArray(param.path);
    this.svgPaths = result.map(item => new SvgPath(item));
  }
  /**
   * 设置边框配置
   * @param strokeStyle
   */
  public setStrokeStyle(strokeStyle) {
    if (strokeStyle) {
      quicklyForEach(this.svgPaths, (svgPath: SvgPath) => {
        svgPath.setStrokeStyle(strokeStyle);
      });
    }
  }
  /**
   * 设置填充颜色
   * @param strokeStyle
   */
  public setFillStyle(strokeStyle) {
    if (strokeStyle) {
      quicklyForEach(this.svgPaths, (svgPath: SvgPath) => {
        svgPath.setFillStyle(strokeStyle);
      });
    }
  }
  /**
   * 设置透明度
   * @param strokeStyle
   */
  public setOpacity(strokeStyle) {
    quicklyForEach(this.svgPaths, (svgPath: SvgPath) => {
      svgPath.setOpacity(strokeStyle);
    });
  }
  /**
   * 绘制方法
   * @param ctx
   * @param x
   * @param y
   * @param width
   * @param height
   * @param stretching
   * @param fillRule
   * @returns
   */
  public draw = (ctx, x, y, width, height, stretching = false, fillRule) => {
    let rect;
    this.svgPaths.forEach((svgPath: SvgPath) => {
      const r = svgPath.getRect();
      rect = unionRect(r, rect);
    });
    const sourceRect: any = rect;
    if (!validateRect(sourceRect)) {
      return;
    }
    const targetRect = { x, y, width, height };

    let xScale = 1;
    let yScale = 1;
    let xMove = 0;
    let yMove = 0;
    let matrix;
    if (stretching === true) {
      matrix = createWorldMatrix(sourceRect, targetRect, false);
    } else {
      const min = getMin(width, height);
      const max = getMax(sourceRect.width, sourceRect.height);
      xScale = min / max;
      yScale = xScale;
      const size = { width: sourceRect.width * xScale, height: sourceRect.height * yScale };
      const alignment = { horizontal: 'middle', vertical: 'middle' };
      const pos = calculatePosition(targetRect, size, alignment, alignment);
      const newTargetRect = { x: pos.x, y: pos.y, width: size.width, height: size.height };
      matrix = createWorldMatrix(sourceRect, newTargetRect, false);
    }

    xScale = getByPath(matrix, ['data', '0', '0']);
    yScale = getByPath(matrix, ['data', '1', '1']);
    if (xScale === 0 || yScale === 0) {
      return;
    }
    xMove = getByPath(matrix, ['data', '2', '0']);
    yMove = getByPath(matrix, ['data', '2', '1']);
    ctx.save();
    ctx.transform(xScale, 0, 0, yScale, xMove, yMove);
    // this.svgPath.draw(ctx, fillRule);
    quicklyForEach(this.svgPaths, (svgPath: SvgPath) => {
      svgPath.draw(ctx, fillRule);
    });
    ctx.restore();
  };
}
/**
 * 加载图片
 * @param url
 * @param success
 * @param fail
 */
export function loadImage(url, success, fail) {
  const image = new Image();
  image.onload = function () {
    const { width } = image;
    const { height } = image;
    const result = { image, width, height, url };
    if (typeof success === 'function') {
      success(result);
    }
  };
  image.onerror = function () {
    if (typeof fail === 'function') {
      fail({ url });
    }
  };
  image.onabort = function () {
    if (typeof fail === 'function') {
      fail({ url });
    }
  };
  image.src = url;
}
