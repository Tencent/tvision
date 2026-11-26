/**
 * 对外API接口
 * 事件API: 注册事件，注销事件，发送事件
 * 拓扑图相关API
 */

import { INetwork } from './topo';
import { IAction } from './event';
export interface ApiOption {
  /**
   * 拓扑图相关API
   */
  network?: INetwork;
  /**
   * 向图表发送事件
   */
  dispatchAction(action: IAction);

  /**
   * 监听图表的事件, 绑定事件处理函数。
   */
  on(eventName: string, query: string, handler: Function);

  /**
   * 解绑事件处理
   */
  off(eventName: string, handler: Function)
}
