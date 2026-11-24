import { addIfAbsent, isFun, simpleFilter } from '../utils/commonUtil';
import List from '../utils/list';
import Animation, { AnimationCore } from './animation';


/**
 * AnimationManager
 */
export class AnimationManager {
  // 任务list
  private list: List<AnimationCore> = new List();
  // 动画对象
  private animation: Animation;

  constructor(millisecond) {
    this.animation =  this.init(millisecond);
  }
  public addAnimation(cores: AnimationCore[] |AnimationCore) {
    let tempArray: AnimationCore[] = cores as AnimationCore[];
    if (!(cores instanceof Array)) {
      tempArray = [cores] as AnimationCore[];
    }

    const newList = this.list.toArray();
    tempArray.forEach((item) => {
      if (item instanceof AnimationCore) {
        addIfAbsent(newList, item);
      }
    });
    this.list = new List(newList);
  }
  public removeAnimation(core: AnimationCore) {
    const newList = this.list.clone();
    newList.remove(core);
    this.list = newList;
  }
  /**
   * 新建animation
   * @returns
   */
  init(millisecond = 1000) {
    if (this.animation) {
      this.animation.destroy();
    }
    const animation = new Animation(millisecond, () => {
      const elements = this.list.toArray();
      elements.forEach((ele: AnimationCore, index) => {
        const canExecute = isFun(ele?.handle) && !ele.hasDone();
        if (canExecute) {
          try {
            ele.handle?.();
          } catch (err) {
            console.log(err);
          }
        } else {
          elements[index] = null;
        }
      });
      if (elements.length > 0) {
        this.list.setData(simpleFilter(elements, (item) => {
          if (item) {
            return item;
          }
        }));
      }
    }, undefined, undefined, true);
    return animation;
  }
  /**
   * 开始动画任务
   */
  start() {
    this.animation.resume();
  }
  /**
   * 销毁方法
   */
  destroy() {
    this.animation?.destroy?.();
    this.list?.clear?.();
  }
}
