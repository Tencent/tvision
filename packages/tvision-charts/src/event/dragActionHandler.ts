import Point from '../interface/point';

const state = {
  press: false,
};
function getDefaultState() {
  return state;
}

/**
 * DragActionHandler
 */
export default class DragActionHandler {
  // state重置后的回调函数
  public stateResetCallback;
  // 鼠标按下后拖动的回调
  public dragCallback;
  // 鼠标移动的回调
  public moveCallback;
  // 鼠标按下
  public press;
  // 鼠标按下时的坐标
  public start;
  // 拖动结束时的点
  public dragEnd;
  // 移动结束的点
  public moveEnd;
  // 是否可拖动
  public disable;
  public constructor() {
    this.stateReset(true);
    this.disable = true;
  }
  /**
   * 是否已按下
   * @returns
   */
  public isPress() {
    return this.press;
  }
  /**
   * 设置是否按下
   * @param flag
   */
  public setPress(flag) {
    this.press = flag;
  }
  /**
   * 设置鼠标移动的回调
   * @param moveCallback
   */
  public setMoveCallback(moveCallback) {
    this.moveCallback = moveCallback;
  }
  /**
   * 设置鼠标按下后拖动的回调
   * @param dragCallback
   */
  public setDragCallback(dragCallback) {
    this.dragCallback = dragCallback;
  }
  /**
   * 鼠标状态重置的回调
   * @param stateResetCallback
   */
  public setStateResetCallback(stateResetCallback) {
    this.stateResetCallback = stateResetCallback;
  }
  /**
   * 获取起始的位置
   * @returns
   */
  public getStart() {
    return this.start;
  }
  /**
   * 获取鼠标移动结束的位置
   * @returns
   */
  public getMoveEnd() {
    return this.moveEnd;
  }
  /**
   * 获取鼠标拖动结束后的位置
   * @returns
   */
  public getDragEnd() {
    return this.dragEnd;
  }
  /**
   * 重置鼠标状态
   * @param notFire
   * @returns
   */
  public stateReset(notFire = false) {
    const state = getDefaultState();
    this.press = state.press;
    this.start = null;
    this.moveEnd = null;
    this.dragEnd = null;
    if (!notFire) {
      return;
    }
    if (typeof this.stateResetCallback === 'function') {
      this.stateResetCallback();
    }
  }
  /**
   * 处理鼠标按下
   * @param x
   * @param y
   * @param callback
   * @param isMouseDown
   */
  public handleMouseDown(x, y, callback: any = null, isMouseDown: any = null) {
    if ((typeof isMouseDown === 'function' && isMouseDown(x, y) === true) || !isMouseDown) {
      this.start = new Point(x, y);
      this.setPress(true);
      if (typeof callback === 'function') {
        callback(this.start);
      }
    } else {
      this.start = null;
    }
  }

  /**
   * 处理鼠标放开
   * @param x
   * @param y
   * @param callback
   * @param isMouseUp
   */
  public handleMouseUp(x, y, callback: any = null, isMouseUp: any = null) {
    if (this.isPress()) {
      if ((typeof isMouseUp === 'function' && isMouseUp(x, y) === true) || !isMouseUp) {
        this.dragEnd = new Point(x, y);
        if (typeof callback === 'function') {
          callback(this.start, this.dragEnd);
        }
        this.stateReset(true);
      } else {
        this.stateReset();
      }
    } else {
      this.stateReset(true);
    }
  }

  /**
   * 处理鼠标移动
   * @param x
   * @param y
   * @param callback
   * @param isMouseMove
   */
  public handleMouseMove(x, y, callback: any = null, isMouseMove: any = null) {
    if (this.isPress()) {
      if ((typeof isMouseMove === 'function' && isMouseMove(x, y) === true) || !isMouseMove) {
        this.moveEnd = new Point(x, y);
        if (typeof callback === 'function') {
          callback(this.start, this.moveEnd);
        }
      } else {
        this.stateReset();
      }
    } else {
      this.stateReset(true);
    }
  }
  /**
   *处理鼠标移动出范围
   */
  public handleMouseLeave() {
    this.stateReset();
  }
}
