import { safelyCall } from '../utils/try-catch';
import { deleteMapProperty, hasProperty, quicklyFindInArray, quicklyForEach } from '../utils/commonUtil';

export const PROPERTY_CHANGE = 'propertyChange';

// 判定一次 mousedown→mouseup 是否算「点击」的阈值（对齐 v2 MR!359）：
// 超出任一阈值即认为是拖拽，不再合成 click，从而把节点点击与拖拽区分开
// 像素移动阈值
const CLICK_MOVE_THRESHOLD = 5;
// 毫秒时间阈值
const CLICK_TIME_THRESHOLD = 300;

interface ListenerObjectItem {
  listener: any;
  context?: any;
  list?: any[];
}

type  ListenerObject = Record<string, ListenerObjectItem[]>;

function findListenerObjectItem(
  obj: ListenerObject,
  key: string,
  ele: ListenerObjectItem,
  add?: boolean,
): ListenerObjectItem | undefined {
  let list = obj[key];
  const target = quicklyFindInArray(list, (item) => {
    if (item && item.listener === ele.listener) {
      if (!(hasProperty(ele, 'context') && ele.context === item.context)) {
        return;
      }
      return item;
    }
  });

  if (!add) {
    return target;
  }

  if (!(list instanceof Array)) {
    list = [];
    obj[key] = list;
  }
  if (typeof target === 'undefined') {
    list.push(ele);
  }
}

function unRegisterListenerWrapper(param: {
  listenersMap: ListenerObject;
  eventName: string;
  listener?: any;
  context?: any;
  notifyItemBeRemove?: (eventName: string, item: ListenerObjectItem) => void;
}): void {
  const { eventName, listener, context, notifyItemBeRemove, listenersMap } = param;
  if (!eventName) {
    return;
  }
  if (typeof listener !== 'function' && typeof context === 'undefined') {
    const list = listenersMap[eventName];
    quicklyForEach(list, (item) => {
      notifyItemBeRemove?.(eventName, item);
    });
    listenersMap[eventName] = [];
  } else {
    const listenerObjs = listenersMap[eventName] || [];
    const list = listenerObjs.concat();
    for (let i = list.length - 1; i >= 0; i--) {
      const listenerObj = list[i];
      if (listenerObj.listener === listener && listenerObj.context === context) {
        list.splice(i, 1);
        notifyItemBeRemove?.(eventName, listenerObj);
      }
    }
    listenersMap[eventName] = list;
  }
}

function registerListenerWrapper(param: {
  eventName: string;
  listener: any;
  context?: any;
  listenersMap: ListenerObject;
}): void {
  const { eventName, listener, context, listenersMap } = param;
  if (!eventName || !listener) {
    return;
  }

  findListenerObjectItem(listenersMap, eventName, {
    context,
    listener,
  }, true);
}

function dispatchEventWrapper(param: {
  listenersMap: ListenerObject,
  eventName: string;
  event: any;
}) {
  const { event, eventName, listenersMap } = param;
  const listeners = listenersMap[eventName] || [];
  const iterator = listeners.concat();
  quicklyFindInArray(iterator, (listenerObj: ListenerObjectItem) => {
    let flag;
    if (!listenerObj.context) {
      const context = window || listenerObj;
      flag = listenerObj.listener.call(context, event);
    } else {
      flag = listenerObj.listener.call(listenerObj.context, event);
    }
    if (flag === true) {
      return true;
    }
  });
}


/**
 * 事件处理（鼠标事件，属性变更事件）
 */
export default class EventHandler {
  // 监听回调的map
  public listenersMap: ListenerObject = {};
  // 批量监听回调的map
  public batchListenersMap: ListenerObject = {};
  // 存放批量事件的map
  public batchEventMap: Record<string, Array<any>> = {};
  // 批量event的队列的容量
  public bathSize = 10;
  public innerListenItemMap: ListenerObject = {};
  // mousedown 时记录的起始位置与时间戳，用于在 mouseup 时判定本次操作是「点击」还是「拖拽」
  // （对齐 v2 MR!359 feat(topo): 把节点的click逻辑与拖拽逻辑区分开）
  private startPos = { x: 0, y: 0 };
  private startTimestamp = 0;
  public constructor() {
    // 绑定鼠标move的回调函数
    this.mousemoveListener = this.mousemoveListener.bind(this);
    // 绑定鼠标按下的回调函数
    this.mousedownListener = this.mousedownListener.bind(this);
    // 绑定鼠标离开的回调函数
    this.mouseleaveListener = this.mouseleaveListener.bind(this);
    // 绑定鼠标按键抬起的回调函数
    this.mouseupListener = this.mouseupListener.bind(this);
    // 绑定鼠标滚轮的回调函数
    this.mousewheelListener = this.mousewheelListener.bind(this);
    // 绑定鼠标click的回调函数
    this.clickListener = this.clickListener.bind(this);
    this.mouseenterListener = this.mouseenterListener.bind(this);
    this.notifyItemBeRemove = this.notifyItemBeRemove.bind(this);
  }
  /**
   * 注册监控函数
   * @param key
   * @param listener
   * @param context
   * @returns
   */
  public registerListener(key, listener, context = undefined) {
    registerListenerWrapper({
      eventName: key,
      listener,
      context,
      listenersMap: this.listenersMap,
    });
  }
  /**
   * 取消监听注册
   * @param args
   * @returns
   */
  public unRegisterListener(...args) {
    const [key, listener, context] = args;
    unRegisterListenerWrapper({
      listenersMap: this.listenersMap,
      eventName: key,
      listener,
      context,
      notifyItemBeRemove: this.notifyItemBeRemove,
    });
  }
  /**
   * 分发属性变化event
   * @param param
   */
  public dispatchPropertyChangeEvent(param) {
    this.dispatchEvent(PROPERTY_CHANGE, param);
  }
  /**
   * 处理鼠标移动
   * @param e
   */
  public mousemoveListener(e) {
    const event = window.event || e;
    this.dispatchEvent('mousemove', event);
  }
  /**
   * 判断本次 mousedown→mouseup 是否应视为 click（对齐 v2 MR!359）
   * 位移与时长都在阈值内才算点击，否则视为拖拽
   */
  public isClickEvent(
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    startTime: number,
    endTime: number,
  ): boolean {
    // 计算移动距离
    const distance = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    // 计算时间间隔
    const duration = endTime - startTime;
    return distance <= CLICK_MOVE_THRESHOLD && duration <= CLICK_TIME_THRESHOLD;
  }
  /**
   * 处理鼠标按下
   * @param e
   */
  public mousedownListener(e) {
    const event = window.event || e;
    event.stopPropagation();
    // 记录起始位置与时间，供 mouseup 判定是否为 click（对齐 v2 MR!359）
    this.startPos = {
      x: (event as MouseEvent).clientX,
      y: (event as MouseEvent).clientY,
    };
    this.startTimestamp = Date.now();
    this.dispatchEvent('mousedown', event);
  }
  public mouseleaveListener(e) {
    const event = window.event || e;
    this.dispatchEvent('mouseleave', event);
  }
  /**
   * 处理鼠标松开
   * @param e
   */
  public mouseupListener(e) {
    const event = window.event || e;
    // 原生 click 监听已移除，改由此处按阈值合成（对齐 v2 MR!359）。
    // 注意顺序：click 必须先于 mouseup 派发 —— topo 的 onMouseUp 会清空
    // dragInfo.dragTarget 并注销 mousemove/mouseup 监听，若反序则 click 处理时拖拽上下文已被清掉。
    if (this.isClickEvent(
      this.startPos.x, this.startPos.y,
      (event as MouseEvent).clientX, (event as MouseEvent).clientY,
      this.startTimestamp, Date.now(),
    )) {
      this.clickListener(event);
    }
    this.dispatchEvent('mouseup', event);
  }
  /**
   * 处理鼠标滚轮
   * @param e
   */
  public mousewheelListener(e) {
    const event = window.event || e;
    this.dispatchEvent('mousewheel', event);
  }

  public mouseenterListener(e) {
    const event = window.event || e;
    this.dispatchEvent('mouseenter', event);
  }

  /**
   * 处理鼠标click
   * @param e
   */
  public clickListener(e) {
    const event = window.event || e;
    this.dispatchEvent('click', event);
  }

  /**
   * 存储批量事件
   * @param key
   * @param value
   */
  dispatchBatchEvent(key: string, value?: any) {
    if (key && this.batchEventMap) {
      let list = this.batchEventMap[key];
      if (!list) {
        list = [];
        this.batchEventMap[key] = list;
      } else if (list.length > this.bathSize) {
        // fix me
        list = list.slice((list.length - (this.bathSize - 1)), list.length);
        this.batchEventMap[key] = list;
      }
      list.push(value);
    }
  }
  /**
   * 处理批量监听
   * @param eventKey
   * @param listener
   */
  registerBatchEventListener(eventKey: string, listener: (arr: Array<any>) => void) {
    registerListenerWrapper({
      eventName: eventKey,
      listener,
      listenersMap: this.batchListenersMap,
    });
  }
  /**
   * 清空批量监听
   */
  clearBatchEventListener() {
    this.batchListenersMap = {};
  }

  unRegisterBatchEventListener(eventKey: string, listener) {
    unRegisterListenerWrapper({
      eventName: eventKey,
      listener,
      listenersMap: this.batchListenersMap,
    });
  }
  /**
   * 处理批量事件
   */
  public batchRun() {
    const oldBatchEventMap: ListenerObject = this.batchEventMap || {};
    this.batchEventMap = {};
    const listenerMap: ListenerObject = this.batchListenersMap || {};
    const keys = Object.keys(oldBatchEventMap);
    keys?.forEach?.((key) => {
      const eventList = oldBatchEventMap[key]?.concat?.();
      if (eventList?.length > 0) {
        const items: ListenerObjectItem[] = listenerMap[key]?.concat?.();
        items?.forEach?.((item) => {
          item.listener?.(eventList);
        });
      }
    });
  }

  /**
   * 分发event
   * @param key
   * @param event
   */
  public dispatchEvent(key, event) {
    dispatchEventWrapper({
      listenersMap: this.listenersMap,
      eventName: key,
      event,
    });
  }
  /**
   * 销毁函数
   */
  public destroy() {
    deleteMapProperty(this.listenersMap);
    this.batchEventMap = {};
    this.clearBatchEventListener();
  }
  private notifyItemBeRemove(key, item: ListenerObjectItem) {
    if (!item) {
      return;
    }
    const target = findListenerObjectItem(this.innerListenItemMap, key, item);
    if (target?.list instanceof Array) {
      quicklyForEach(target.list, (fun) => {
        safelyCall({
          callback: fun,
        });
      });
    }
  }
}

/**
 * 从dom事件中获取xy
 * @param event
 * @returns
 */
export function getEventPosition(event) {
  const x = event.offsetX || event.layerX;
  const y = event.offsetY || event.layerY;
  return { x, y };
}
