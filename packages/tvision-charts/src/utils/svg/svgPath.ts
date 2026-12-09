/* eslint-disable no-unused-vars */

import { calculateRect, mergeRect, validateRect } from '../drawUtil';
import { vector, vectorAdd  } from '../vectorUtil';
import { checkPoint, cloneArray, convertToNum, quicklyForEach, simpleFilter } from '../commonUtil';
import { getRotate, pointMultiplyMatrix, getTranslateMatrix, matrixMultiply } from '../matrixUtil';
import PrimitivePoint from '../../interface/PrimitivePoint';
import getEllipseParam from './arcPathUtil';
import { SvgDesciption } from '../../interface/svgDescription';
/**
M = moveto
L = lineto
H = horizontal lineto
V = vertical lineto
C = curveto
S = smooth curveto
Q = quadratic bezier curve
T = smooth quadratic bezier curveto
A = elliptical Arc
Z = closePath
*/
export const EVENODD = 'evenodd';
export const NONZERO = 'nonzero';

export function completeSvgPathParam(param): SvgDesciption {
  if (typeof param === 'string') {
    return {
      d: param,
    };
  }
  if (param && typeof param === 'object') {
    return param;
  }
}

export function completeSvgPathParamArray(param): SvgDesciption[] {
  const result: SvgDesciption[] = [];
  if (param instanceof Array) {
    return simpleFilter(param, item => completeSvgPathParam(item));
  }
  const r = completeSvgPathParam(param);
  if (r) {
    result.push(r);
  }
  return result;
}

export default class SvgPath {
  public data;
  // 所占矩形区域
  public rect;
  // 路径数组
  public paths: Array<Path>;
  // 边框颜色
  public strokeStyle;
  // 填充颜色
  public fillStyle;
  // 线宽
  public lineWidth;
  // 透明度
  public opacity;
  public fill: string;
  public fillRule: string;
  public clipRule: string;
  public stroke: string;
  public strokeWidth: number;
  public constructor(param: SvgDesciption) {
    this.data = param;
    if (typeof param === 'string') {
      const paramArray = handleString(param);
      this.paths = this.createPaths(paramArray);
    } else {
      const paramArray = handleString(param?.d);
      this.paths = this.createPaths(paramArray);
    }
    this.setFill(param.fill);
    this.setFillRule(param.fillRule);
    this.setStroke(param.stroke);
    this.setStrokeWidth(param.strokeWidth);
  }

  public setFill(fill: string) {
    this.fill = fill;
  }
  public getFill() {
    return this.fill;
  }
  public setStroke(stroke: string) {
    this.stroke = stroke;
  }
  public getStroke() {
    return this.stroke;
  }
  public setStrokeWidth(strokeWidth: number) {
    if (typeof strokeWidth === 'number' && strokeWidth >= 0) {
      this.strokeWidth = strokeWidth;
    }
  }
  public getStrokeWidth() {
    return this.strokeWidth;
  }

  public setFillRule(fillRule) {
    this.fillRule = fillRule;
  }

  public getFillRule() {
    return this.fillRule;
  }

  // 设置填充色
  public setStrokeStyle(strokeStyle) {
    this.strokeStyle = strokeStyle;
  }
  public setFillStyle(fillStyle) {
    this.fillStyle = fillStyle;
  }

  public setOpacity(opacity) {
    this.opacity = opacity;
  }
  public setLineWidth(lineWidth) {
    this.lineWidth = lineWidth;
  }
  public createPaths(paramArray: Array<any>) {
    const result: Array<Path> = [];
    if (paramArray instanceof Array) {
      let index = 0;
      paramArray.forEach((obj) => {
        if (obj) {
          let path;
          switch (obj.tag) {
            case 'm':
              path = new MPath(obj.data);
              break;
            case 'M':
              path = new MPath(obj.data);
              path.setAbsolute(true);
              break;
            case 'l':
              path = new LPath(obj.data);
              break;
            case 'L':
              path = new LPath(obj.data);
              path.setAbsolute(true);
              break;
            case 'h':
              path = new HPath(obj.data);
              break;
            case 'H':
              path = new HPath(obj.data);
              path.setAbsolute(true);
              break;
            case 'v':
              path = new VPath(obj.data);
              break;
            case 'V':
              path = new VPath(obj.data);
              path.setAbsolute(true);
              break;
            case 'c':
              path = new CPath(obj.data);
              break;
            case 'C':
              path = new CPath(obj.data);
              path.setAbsolute(true);
              break;
            case 's':
              path = new SPath(obj.data);
              break;
            case 'S':
              path = new SPath(obj.data);
              path.setAbsolute(true);
              break;
            case 'q':
              path = new QPath(obj.data);
              break;
            case 'Q':
              path = new QPath(obj.data);
              path.setAbsolute(true);
              break;
            case 't':
              path = new TPath(obj.data);
              break;
            case 'T':
              path = new TPath(obj.data);
              path.setAbsolute(true);
              break;
            case 'a':
              path = new APath(obj.data);
              break;
            case 'A':
              path = new APath(obj.data);
              path.setAbsolute(true);
              break;
            case 'z':
              path = new ZPath(obj.data);
              break;
            case 'Z':
              path = new ZPath(obj.data);
              path.setAbsolute(true);
              break;
            default:
          }
          if (path instanceof Path) {
            path.setParent(this);
            path.setIndex(index);
            result.push(path);
            index += 1;
          }
        }
      });
    }
    return result;
  }
  public getByIndex(index) {
    return this.paths[index];
  }
  public getRect() {
    if (this.paths) {
      let result;
      for (let i = 0; i < this.paths.length; i++) {
        const path: Path = this.paths[i];
        const rect = path.getRect();
        result = mergeRect(result, rect);
      }
      if (validateRect(result)) {
        return result;
      }
    }
  }
  /**
   * 根据'z'分割路径
   * @param paths
   * @returns
   */
  public splitByZPath(paths: Array<Path>): Array<Array<Path>> {
    const result: Array<Array<Path>> = [];
    let temp: Array<Path> = [];
    for (let i = 0; i < paths.length; i++) {
      const path = paths[i];
      temp.push(path);
      if (path instanceof ZPath) {
        result.push(temp);
        temp = [];
      }
    }
    if (temp.length > 0) {
      result.push(temp);
    }
    return result;
  }
  public draw(ctx: CanvasRenderingContext2D, fillRuleGlobal) {
    const fillRule = this.fillRule || fillRuleGlobal;
    const canvasFillRule = fillRule === EVENODD ? EVENODD : NONZERO;
    ctx.save();
    ctx.beginPath();
    const pathsArray = this.splitByZPath(this.paths);
    quicklyForEach(pathsArray, (array: Array<Path>) => {
      quicklyForEach(array, (path) => {
        if (path instanceof Path) {
          path.draw(ctx);
        }
      });
    });
    const fillColor = this.fill || this.fillStyle;
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.globalAlpha = this.opacity || 1;
      ctx.fill(canvasFillRule);
    }
    const strokeColor = this.stroke || this.strokeStyle;
    if (strokeColor) {
      ctx.lineWidth = this.lineWidth || 1;
      ctx.strokeStyle = strokeColor;
      ctx.globalAlpha = this.opacity || 1;
      ctx.stroke();
    }
    ctx.restore();
  }
}

class Path {
  public parent: SvgPath;
  public index;
  public params;
  public pos;
  public absolute;
  public constructor(param) {
    this.splitToParams(param);
  }
  public getRect() {}
  /**
   * 在一段路径中，根据'-'分割数字数组
   * @param str
   * @returns
   */
  public splitMinus(str) {
    const newStrs = str.split('-');
    let strs = [];
    if (newStrs.length >= 2) {
      strs = [newStrs[0]];
      for (let i = 1; i < newStrs.length; i++) {
        const prev = strs[strs.length - 1];
        const text = newStrs[i];
        if (prev.indexOf('e') === prev.length - 1) {
          strs.pop();
          // 3.45472291e-5
          strs.push(`${prev}-${text}`);
        } else {
          strs.push(text);
        }
      }
    }

    const result = [];
    if (strs.length > 1) {
      strs.forEach((s, i) => {
        if (i > 0) {
          result.push(`-${s}`);
        } else {
          result.push(s);
        }
      });
    } else {
      return [str];
    }
    return result;
  }
  /**
   * 分割成路径类型的线条
   * @param str
   * @returns
   */
  public splitToParams(str) {
    // 根据逗号、空格分隔字符串
    const temps = str.split(/[,\s]/);
    let strs = [];
    temps.forEach((s) => {
      const arr = this.splitMinus(s);
      strs = strs.concat(arr);
    });
    const array: any = [];
    strs.forEach((s) => {
      let newStr = s;
      if (s && s.length > 0) {
        if (!isNaN(s)) {
          newStr = convertToNum(s);
        }
        array.push(newStr);
      }
    });
    this.params = array;
    return array;
  }
  /**
   *  Path在svgPath里的索引
   * @param index
   */
  public setIndex(index) {
    this.index = index;
  }
  /**
   *  Path在svgPath里的索引
   * @param index
   */
  public getIndex() {
    return this.index;
  }
  public getPosition() {}
  public setParent(parent: SvgPath) {
    this.parent = parent;
  }
  public getParent() {
    return this.parent;
  }
  public setCalculate() {
    this.pos = undefined;
    const next = this.getNext();
    this.reCalculate();
    if (next) {
      // 调用下一个的Path的setCalculate方法。前一个path位置发生改变，可能需要从新计算后边path的位置
      next.setCalculate();
    }
  }
  public reCalculate() {
    // 每种Path的位置计算都不同，需要具体处理
  }
  public setAbsolute(absolute) {
    // 是否绝对定位
    const oldFlag = this.absolute;
    this.absolute = absolute;
    if (oldFlag !== absolute) {
      this.setCalculate();
    }
  }
  public isAbsolute() {
    return this.absolute;
  }
  public getPrevious() {
    // 获取前一个Path
    if (this.parent) {
      const path = this.parent.getByIndex(this.index - 1);
      return path;
    }
  }
  public getNext() {
    // 获取下一个Path
    if (this.parent) {
      const path = this.parent.getByIndex(this.index + 1);
      return path;
    }
  }
  public getPreviousPosition() {
    // 获取前一个Path的位置
    const prev: any = this.getPrevious();
    if (prev) {
      return prev.getPosition();
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public draw(ctx) {}
}

export class ZPath extends Path {
  public pos;
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    const arr = [];
    let prev = this.getPrevious();
    while (prev instanceof Path && arr.indexOf(prev) < 0) {
      if (prev instanceof MPath) {
        // 如果是绝对位置，不需要再计算线条开始的位置
        break;
      }
      arr.push(prev);
      prev = prev.getPrevious();
    }
    if (prev) {
      this.pos = prev.getPosition();
    }
    return this.pos;
  }
  public getRect() {
    return;
  }
  public draw(ctx) {
    ctx.closePath();
  }
}

export class APath extends Path {
  // FIX ME
  public xLength;
  public yLength;
  public ellipseParam;
  /**
   * @param ellipseCenter 椭圆中心
   * @param rx 椭圆在x轴的半轴长度
   * @param ry 椭圆在y轴的半轴长度
   * @param startAngle 起始角度（参数方程的角度，非端点和圆心形成的角）
   * @param endAngle 结束角度（参数方程的角度，非端点和圆心形成的角）
   * @param axisAngle 椭圆的旋转角度
   * @param countClockWise 逆时针
   * @returns 弧线可能的极值点
   */
  private getFarPosition(ellipseCenter: PrimitivePoint, rx, ry, startAngle, endAngle, axisAngle = 0, countClockWise) {
    /*
    找出椭圆弧度上可能最远的点
    一般是出现在xy轴上和弧线的端点
    */
    const twoPI = Math.PI * 2;
    // 起始角度、结束角度，0度，90度，180度 ，270度， 360度，有可能是弧线的极值点
    const target = [startAngle, endAngle, 0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2, Math.PI * 2];
    let minAngle = startAngle;
    let maxAngle = endAngle;
    if (countClockWise) {
      // 因为逆时针，需要绘制的是椭圆的另一边的弧线。起始角需要变化
      let offsetAngle = twoPI - (maxAngle - minAngle);
      while (offsetAngle > twoPI) {
        offsetAngle = offsetAngle - twoPI;
      }
      while (endAngle >= twoPI) {
        endAngle = endAngle - twoPI;
      }
      minAngle = endAngle;
      maxAngle = endAngle + offsetAngle;
    }
    // 变换矩阵，先旋转后平移
    const matrix = matrixMultiply(getRotate(axisAngle), getTranslateMatrix(ellipseCenter.x, ellipseCenter.y));
    const points = [];
    for (let i = 0; i < target.length; i++) {
      const angle = target[i];
      if (maxAngle >= angle && angle >= minAngle) {
        // 弧度上的点
        const point = {
          x: rx * Math.cos(angle),
          y: ry * Math.sin(angle),
        };
        points.push(pointMultiplyMatrix(point, matrix));
      }
    }
    return points;
  }
  public getPosition() {
    // FIX ME
    if (this.pos) {
      return this.pos;
    }
    if (this.isAbsolute()) {
      this.pos = { x: this.params[5], y: this.params[6] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.pos = { x: prev.x + this.params[5], y: prev.y + this.params[6] };
    }
    return this.pos;
  }

  /**
   * 弧线上的两个端点，计算出椭圆的圆心位置，弧线的起始角，结束角，是否逆时针
   * @param prev
   * @param pos
   * @returns
   */
  public getEllipseParameter(prev, pos) {
    const rx = convertToNum(this.params[0]);
    const ry = convertToNum(this.params[1]);
    const axisAngle = convertToNum(this.params[2]);
    const large = convertToNum(this.params[3]);
    const anticlockwise = convertToNum(this.params[4]);
    const result = getEllipseParam(rx, ry, prev, pos, axisAngle, large, anticlockwise);
    return result;
  }

  public getRect() {
    const prev = this.getPreviousPosition();
    const pos = this.getPosition();
    // 椭圆自身的选择角度
    const axisAngle = convertToNum(this.params[2]);
    const result = this.getEllipseParameter(prev, pos);
    let points = [];
    if (result && checkPoint(result.center)) {
      const rx = convertToNum(this.params[0]);
      const ry = convertToNum(this.params[1]);
      points = this.getFarPosition(
        result.center,
        rx,
        ry,
        result.startAngle,
        result.endAngle,
        axisAngle,
        result.anticlockwise,
      );
    }
    // 构造A路径所占的矩形区域
    return calculateRect([prev, pos, ...points]);
  }
  public draw(ctx: CanvasRenderingContext2D) {
    const pos = this.getPosition();
    const prev = this.getPreviousPosition();
    const result = this.getEllipseParameter(prev, pos);
    if (result && checkPoint(result.center)) {
      const rx = convertToNum(this.params[0]);
      const ry = convertToNum(this.params[1]);
      const axisAngle = convertToNum(this.params[2]);
      ctx.ellipse(
        result.center.x,
        result.center.y,
        rx,
        ry,
        axisAngle,
        result.startAngle,
        result.endAngle,
        result.anticlockwise,
      );
    } else {
      ctx.lineTo(pos.x, pos.y);
    }
  }
}

export class TPath extends Path {
  public ctrlPoint;
  public reCalculate() {
    this.ctrlPoint = undefined;
  }
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    if (this.isAbsolute()) {
      this.pos = { x: this.params[0], y: this.params[1] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.pos = { x: prev.x + this.params[0], y: prev.y + this.params[1] };
    }
    return this.pos;
  }
  public getCtrlPoint() {
    if (this.ctrlPoint || this.ctrlPoint === null) {
      return this.ctrlPoint;
    }
    const prevPath = this.getPrevious();
    if (prevPath instanceof QPath || prevPath instanceof TPath) {
      const preCtrlPoint = prevPath.getCtrlPoint();
      const prev = this.getPreviousPosition();
      this.ctrlPoint = getMirrorPoint(preCtrlPoint, prev);
    } else {
      this.ctrlPoint = this.getPosition();
    }
    return this.ctrlPoint;
  }
  public getRect() {
    const prev: any = this.getPreviousPosition();
    const pos = this.getPosition();
    const ctrlPoint = this.getCtrlPoint();
    return calculateRect([prev, ctrlPoint, pos]);
  }
  public draw(ctx: CanvasRenderingContext2D) {
    const pos = this.getPosition();
    const ctrlPoint = this.getCtrlPoint();
    ctx.quadraticCurveTo(ctrlPoint.x, ctrlPoint.y, pos.x, pos.y);
  }
}
export class QPath extends Path {
  public ctrlPoint;
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    if (this.isAbsolute()) {
      this.pos = { x: this.params[2], y: this.params[3] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.pos = { x: prev.x + this.params[2], y: prev.y + this.params[3] };
    }
    return this.pos;
  }
  public reCalculate() {
    this.ctrlPoint = undefined;
  }
  public getCtrlPoint() {
    if (this.ctrlPoint) {
      return this.ctrlPoint;
    }
    if (this.isAbsolute()) {
      this.ctrlPoint = { x: this.params[0], y: this.params[1] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.ctrlPoint = { x: prev.x + this.params[0], y: prev.y + this.params[1] };
    }
    return this.ctrlPoint;
  }
  public getRect() {
    const prev = this.getPreviousPosition();
    const ctrlPoint = this.getCtrlPoint();
    const pos = this.getPosition();
    return calculateRect([prev, ctrlPoint, pos]);
  }
  public draw(ctx: CanvasRenderingContext2D) {
    const ctrlPoint = this.getCtrlPoint();
    const pos = this.getPosition();
    ctx.quadraticCurveTo(ctrlPoint.x, ctrlPoint.y, pos.x, pos.y);
  }
}

export class SPath extends Path {
  public firstCtrlPoint;
  public secondCtrlPoint;
  public getFirstCtrlPoint() {
    if (this.firstCtrlPoint) {
      return this.firstCtrlPoint;
    }
    const prevPath = this.getPrevious();
    const prevPos: any = this.getPreviousPosition();
    if (prevPath instanceof CPath || prevPath instanceof SPath) {
      const prevSecond = prevPath.getSecondCtrlPoint();
      this.firstCtrlPoint = getMirrorPoint(prevSecond, prevPos);
    } else {
      if (this.isAbsolute()) {
        this.firstCtrlPoint = { x: this.params[0], y: this.params[1] };
      } else {
        this.firstCtrlPoint = { x: prevPos.x + this.params[0], y: prevPos.y + this.params[1] };
      }
    }
    return this.firstCtrlPoint;
  }

  public getSecondCtrlPoint() {
    if (this.secondCtrlPoint) {
      return this.secondCtrlPoint;
    }
    const prevPath = this.getPrevious();
    const prevPos: any = this.getPreviousPosition();
    if (prevPath instanceof CPath || prevPath instanceof SPath) {
      if (this.isAbsolute()) {
        this.secondCtrlPoint = { x: this.params[0], y: this.params[1] };
      } else {
        this.secondCtrlPoint = { x: prevPos.x + this.params[0], y: prevPos.y + this.params[1] };
      }
    } else {
      this.secondCtrlPoint = this.getFirstCtrlPoint();
    }

    return this.secondCtrlPoint;
  }

  public reCalculate() {
    this.firstCtrlPoint = undefined;
    this.secondCtrlPoint = undefined;
  }
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    if (this.isAbsolute()) {
      this.pos = { x: this.params[2], y: this.params[3] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.pos = { x: prev.x + this.params[2], y: prev.y + this.params[3] };
    }
    return this.pos;
  }
  public getRect() {
    const prev = this.getPreviousPosition();
    const firstCtrlPoint = this.getFirstCtrlPoint();
    const secondCtrlPoint = this.getSecondCtrlPoint();
    const pos = this.getPosition();
    return calculateRect([prev, firstCtrlPoint, secondCtrlPoint, pos]);
  }
  public draw(ctx: CanvasRenderingContext2D) {
    const pos = this.getPosition();
    const first = this.getFirstCtrlPoint();
    const second = this.getSecondCtrlPoint();
    if (checkPoint(first) && checkPoint(pos)) {
      ctx.bezierCurveTo(first.x, first.y, second.x, second.y, pos.x, pos.y);
    }
  }
}

export class CPath extends Path {
  public firstCtrlPoint;
  public secondCtrlPoint;
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    if (this.isAbsolute()) {
      this.pos = { x: this.params[4], y: this.params[5] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.pos = { x: prev.x + this.params[4], y: prev.y + this.params[5] };
    }
    return this.pos;
  }

  public reCalculate() {
    this.firstCtrlPoint = undefined;
    this.secondCtrlPoint = undefined;
  }

  public getFirstCtrlPoint() {
    if (this.firstCtrlPoint) {
      return this.firstCtrlPoint;
    }
    if (this.isAbsolute()) {
      this.firstCtrlPoint = { x: this.params[0], y: this.params[1] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.firstCtrlPoint = { x: prev.x + this.params[0], y: prev.y + this.params[1] };
    }
    return this.firstCtrlPoint;
  }

  public getSecondCtrlPoint() {
    if (this.secondCtrlPoint) {
      return this.secondCtrlPoint;
    }
    if (this.isAbsolute()) {
      this.secondCtrlPoint = { x: this.params[2], y: this.params[3] };
    } else {
      const prev: any = this.getPreviousPosition();
      this.secondCtrlPoint = { x: prev.x + this.params[2], y: prev.y + this.params[3] };
    }
    return this.secondCtrlPoint;
  }

  public getRect() {
    const prev = this.getPreviousPosition();
    const firstCtrlPoint = this.getFirstCtrlPoint();
    const secondCtrlPoint = this.getSecondCtrlPoint();
    const pos = this.getPosition();
    return calculateRect([prev, firstCtrlPoint, secondCtrlPoint, pos]);
  }

  public draw(ctx) {
    const pos = this.getPosition();
    const first = this.getFirstCtrlPoint();
    const second = this.getSecondCtrlPoint();
    if (checkPoint(first) && checkPoint(second) && checkPoint(pos)) {
      ctx.bezierCurveTo(first.x, first.y, second.x, second.y, pos.x, pos.y);
    }
  }
}

export class LPath extends Path {
  posArray;
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    // 有的l命令跟多个点
    const size = this.params.length / 2;
    this.posArray = [];
    if (this.absolute) {
      for (let i = 0; i < size; i++) {
        this.posArray.push({ x: this.params[i * 2], y: this.params[i * 2 + 1] });
      }
    } else {
      let prev: any = this.getPreviousPosition();
      for (let i = 0; i < size; i++) {
        const now = { x: prev.x + this.params[i * 2], y: prev.y + this.params[i * 2 + 1] };
        this.posArray.push(now);
        prev = now;
      }
    }
    this.pos = this.posArray.length ? this.posArray[this.posArray.length - 1] : null;
    return this.pos;
  }

  public getRect() {
    const prev = this.getPreviousPosition();
    this.getPosition();
    const arr = cloneArray(this.posArray);
    arr.push(prev);
    return calculateRect(arr);
  }
  public draw(ctx) {
    const arr = cloneArray(this.posArray);
    arr.forEach((pos) => {
      ctx.lineTo(pos.x, pos.y);
    });
  }
}

export class MPath extends Path {
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    if (this.isAbsolute()) {
      this.pos = { x: this.params[0], y: this.params[1] };
    } else {
      let prevPos = this.getPreviousPosition();
      if (!prevPos) {
        prevPos = { x: 0, y: 0 };
      }
      this.pos = { x: prevPos.x + this.params[0], y: prevPos.y + this.params[1] };
    }
    return this.pos;
  }
  public getRect() {
    const pos = this.getPosition();
    return calculateRect([pos]);
  }
  public draw(ctx) {
    const pos = this.getPosition();
    ctx.moveTo(pos.x, pos.y);
  }
}

export class HPath extends Path {
  public offset;
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    const pos: any = this.getPreviousPosition();
    if (this.absolute) {
      this.pos = { x: this.params[0], y: pos.y };
    } else {
      this.pos = { x: pos.x + this.params[0], y: pos.y };
    }
    return this.pos;
  }
  public getRect() {
    const prev: any = this.getPreviousPosition();
    const pos = this.getPosition();
    return calculateRect([prev, pos]);
  }
  public draw(ctx) {
    const pos = this.getPosition();
    ctx.lineTo(pos.x, pos.y);
  }
}

export class VPath extends Path {
  public getPosition() {
    if (this.pos) {
      return this.pos;
    }
    const pos: any = this.getPreviousPosition();
    if (this.absolute) {
      this.pos = { x: pos.x, y: this.params[0] };
    } else {
      this.pos = { x: pos.x, y: pos.y + this.params[0] };
    }
    return this.pos;
  }
  public getRect() {
    const prev: any = this.getPreviousPosition();
    const pos = this.getPosition();
    return calculateRect([prev, pos]);
  }
  public draw(ctx) {
    const pos = this.getPosition();
    ctx.lineTo(pos.x, pos.y);
  }
}

/**
 * 是否是路径类型的关键字
 * @param ch
 * @returns
 */
function isPathChar(ch) {
  const strs = ['M', 'm', 'L', 'l', 'H', 'h', 'V', 'v', 'C', 'c', 'S', 's', 'Q', 'q', 'T', 't', 'A', 'a', 'Z', 'z'];
  for (let i = 0; i < strs.length; i++) {
    if (ch === strs[i]) {
      return true;
    }
  }
}

function handleString(str) {
  const array: any = [];
  let start;
  if (typeof str === 'string') {
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (isPathChar(ch)) {
        if (start > -1) {
          array.push({ tag: str[start], data: str.substring(start + 1, i) });
        }
        start = i;
      }
    }
    if (start > -1) {
      array.push({ tag: str[start], data: str.substring(start + 1, str.length) });
    }
  }
  return array;
}

/**
 *
 * @param source 被镜像的点
 * @param point 参考点
 */
function getMirrorPoint(source, point) {
  const v = vector(source, point);
  return vectorAdd(point, v);
}
