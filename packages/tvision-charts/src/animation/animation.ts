import { cancelFrame, requestFrame } from '../utils/trigger';


/**
 * AnimationCore 动画任务单元。用同个定时器处理不同单元，降低忘记关闭定时器的风险。
 */
export class AnimationCore {
  public userData;
  // 动画的运行的结束时间
  public millisecond;
  // 流逝的时间
  public beginTime: number;
  // 是否在运行
  public hasRunFlag = false;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public callback: (timeFloat: number, userData?: any) => void;
  // 延迟执行的时间
  public delay;
  public stopOffset = 0;
  // 是否是无限循环
  public isLoop: boolean = false;
  public finishCallback;
  // 是否已经结束
  public hasDoneFlag: boolean = false;
  public constructor(millisecond, callback, userData = {}, finishCallback = undefined, isLoop = false) {
    this.finishCallback = finishCallback;
    this.millisecond = millisecond;
    this.callback = callback;
    this.userData = userData;
    this.isLoop = isLoop;
  }
  public stop() {
    const now = new Date().getTime();
    this.stopOffset = now - this.beginTime;
    this.hasRunFlag = false;
  }
  public resetTime() {
    this.beginTime = new Date().getTime();
  }
  public done() {
    this.hasRunFlag = false;
    if (!this.hasDone()) {
      this.hasDoneFlag = true;
      this.finishCallback?.();
    }
  }
  public hasDone() {
    return this.hasDoneFlag;
  }

  public setFinishCallback(callback) {
    this.finishCallback = callback;
    if (this.hasDone()) {
      callback?.();
    }
  }

  public resume(needResetTime = false) {
    if (needResetTime) {
      this.resetTime();
    } else {
      this.beginTime = new Date().getTime() - this.stopOffset;
    }

    this.hasDoneFlag = false;
    this.hasRunFlag = true;
    this.stopOffset = 0;
  }
  public handle() {
    if (!this.beginTime) {
      this.beginTime = new Date().getTime();
    }
    if (this.hasDoneFlag) {
      return;
    }
    const date = new Date().getTime();
    // 计算时间差
    let offset = date - this.beginTime;
    if (this.isLoop) {
      if (offset >= this.millisecond) {
        while (offset >= this.millisecond) {
          offset = offset - this.millisecond;
        }
        this.beginTime = date - offset;
      }
    }
    if (offset >= this.millisecond) {
      // 最后调用一次callback
      this.callback(this.millisecond, this.userData);
      this.hasDoneFlag = true;
      this.finishCallback?.();
    } else {
      // 如果还没到截止时间，继续调用_loop
      this.callback(offset, this.userData);
    }
  }
  public isRunning() {
    return this.hasRunFlag;
  }
  public clear() {
    this.finishCallback = undefined;
  }
}


export default class Animation {
  // 存有setTimeout的返回值
  public timerObject: { timer?: number };
  public core: AnimationCore;
  public loop;
  public constructor(millisecond, callback, userData = {}, finishCallback = undefined, isLoop = false) {
    this.core = new AnimationCore(millisecond, callback, userData, finishCallback, isLoop);
    this.timerObject = {};
    this.loop = () => {
      if (this.core.hasDoneFlag) {
        if (this.timerObject.timer) {
          cancelFrame(this.timerObject.timer);
          this.timerObject.timer = undefined;
        }
        return;
      }
      this.core.handle();
      this.timerObject.timer = requestFrame(this.loop);
    };
  }
  public runOnce() {
    if (this.core.hasRunFlag) {
      return;
    }
    this.run();
  }
  // 暂停
  public stop() {
    this.cancelTimer();
    this.core.stop();
  }
  // 重新设置时间
  public resetTime() {
    this.core.resetTime();
  }
  // 继续执行
  public resume(needResetTime = false) {
    this.core.resume(needResetTime);
    this.core.hasRunFlag = false;
    this.loop();
  }
  public run() {
    if (this.core.hasRunFlag) {
      return;
    }
    this.core.hasRunFlag = true;
    this.loop();
  }
  public cancel() {
    // 终止
    this.destroy();
  }

  public destroy() {
    this.core.hasDoneFlag = true;
    this.cancelTimer();
    this.core.clear();
  }

  public cancelTimer() {
    if (this.timerObject) {
      cancelFrame(this.timerObject.timer);
      this.timerObject.timer = undefined;
    }
  }

  public hasFinish() {
    // 是否已经完成
    return this.core.hasDoneFlag;
  }
  public hasRun() {
    // 是否已经调用run
    return this.core.hasRunFlag;
  }
  public hasDone() {
    // 是否运行完毕
    return this.core.hasDoneFlag;
  }
  public done() {
    // 立即结束,如果还没有finish，则调用一次callback并结束
    if (!this.hasDone()) {
      this.cancel();
      this.core.callback(this.core.millisecond, this.core.userData);
      this.core.hasDoneFlag = true;
      this.core.finishCallback?.();
    }
  }
}
