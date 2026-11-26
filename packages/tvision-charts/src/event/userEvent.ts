import { TCHARTS_EVENT_ID_STRING } from '../utils/constant';

const UserEvent = {
  TCharts: {
    connectGroupIds: {},
    groupId2DataZoom: {},
    chartMapMemory: {},
    /**
     * 关联图表
     *
     */
    connect(connectGroupId) {
      this.connectGroupIds[connectGroupId] = true;
    },
    /**
     * 去掉图表关联
     *
     */
    disconnect(connectGroupId) {
      delete this.connectGroupIds[connectGroupId];
      // 清除mousemove和mouseleave事件
      UserEvent.Event.removeAll(UserEvent.EVENT_IDS.mousemove);
      UserEvent.Event.removeAll(UserEvent.EVENT_IDS.mouseleave);
    },

    /**
     * 注册地图数据
     *
     */
    registerMap(key, polygonJSON) {
      this.chartMapMemory[key] = polygonJSON;
    },

    /**
     * 根据key，获取某个区域的地图数据
     *
     */
    getChartMapMemory(key) {
      return this.chartMapMemory[key];
    },
    /**
     * 设置缩放比例
     *
     */
    setDataZoom(connectGroupId, dataZoom) {
      this.groupId2DataZoom[connectGroupId] = dataZoom;
    },
    /**
     * 获取缩放比例
     *
     */
    getDataZoom(connectGroupId) {
      return this.groupId2DataZoom[connectGroupId];
    },
    /**
     * 删除缩放比例
     *
     */
    deleteDataZoom(connectGroupId) {
      delete this.groupId2DataZoom[connectGroupId];
    },
  },
  /**
   * 事件id
   */
  EVENT_IDS: {
    /**
     * tcharts.click 单机事件，用户注册该事件后，会收到点击x坐标，和对应的线的信息
     *
     */
    click: 'tcharts.click',

    /**
     * tcharts.dbClick 双击事件
     *
     */
    dbClick: 'tcharts.dbClick',
    /**
     * tcharts.lineClick 数据线的点击事件，用户注册该事件后，会收到点击x坐标，和对应的线的信息
     *
     */
    lineClick: 'tcharts.lineClick',
    /**
     * 鼠标滑动事件
     *
     */
    mousemove: 'tcharts.mousemove',

    /**
     * 鼠标离开事件
     *
     */
    mouseleave: 'tcharts.mouseleave',

    /**
     * 鼠标离开图表向外暴露的事件，如监听隐藏tooltip
     *
     */
    leaveChart: 'tcharts.leave',

    /**
     * 图表缩放dataZoom
     *
     */
    dataZoom: 'tcharts.dataZoom',

    /**
     * 恢复图表缩放dataZoom
     *
     */
    dataZoomReset: 'tcharts.dataZoomReset',

    /**
     * tooltip显示
     *
     */
    tooltipShow: 'tooltip.show',

    /**
     * tooltip隐藏
     *
     */
    tooltipHide: 'tooltip.hide',

    /**
     * 图表完成加载
     *
     */
    didMount: 'tcharts.didMount',
  },
  Event: (function () {
    // 定义事件缓存，和添加监听，发布事件，删除事件的方法
    const clientList = {};
    /**
     * 添加事件监听
     * key 事件类型
     * fn  回调函数
     * groupId 哪个分组的时间
     */
    const listen = function (key, fn, groupId, instanceId = undefined) {
      if (!clientList[key]) {
        clientList[key] = { [groupId]: [] };
      }
      if (!clientList[key][groupId]) {
        clientList[key][groupId] = [];
      }
      if (instanceId && fn) {
        // eslint-disable-next-line no-param-reassign
        fn[TCHARTS_EVENT_ID_STRING] = instanceId;
      }
      clientList[key][groupId].push(fn);
    };
    /**
     * 添加事件监听
     * key 事件类型
     */
    const trigger = function (...args) {
      const key = Array.prototype.shift.call(args);
      const groupId2Event = clientList[key];
      if (!groupId2Event) {
        return;
      }
      const argumentsCache = args;
      // 事件中本身包含groupId，只需要发给自己
      if (argumentsCache?.[0]?.groupId) {
        const { groupId } = argumentsCache[0];
        if (groupId2Event[groupId]) {
          const fns = groupId2Event[groupId];
          if (!fns || fns.length === 0) {
            return false;
          }

          for (let i = 0; i < fns.length; i++) {
            const fn = fns[i];
            if (typeof fn === 'function') {
              fn.apply(this, argumentsCache);
            }
          }
        }
        UserEvent.TCharts.disconnect(argumentsCache[0].groupId);
        return;
      }
      const connectGroupIds = Object.keys(UserEvent.TCharts.connectGroupIds);
      connectGroupIds.forEach((groupId) => {
        if (groupId2Event?.[groupId]) {
          const fns = groupId2Event[groupId];
          if (!fns || fns.length === 0) {
            return false;
          }
          for (let i = 0; i < fns.length; i++) {
            const fn = fns[i];
            if (typeof fn === 'function') {
              fn.apply(this, argumentsCache);
            }
          }
        }
      });
    };
    const hasListen = function (key) {
      const groupId2Event = clientList[key];
      if (!groupId2Event) {
        return false;
      }
      return true;
    };

    const removeByInstanceId = function (tchartsInstanceId) {
      const clientListKeys = Object.keys(clientList);
      for (let i = 0; i < clientListKeys.length; i++) {
        const key = clientListKeys[i];
        const groupId2Event = clientList[key];
        const groupIds = Object.keys(groupId2Event);
        for (let j = 0; j < groupIds.length; j++) {
          const groupId = groupIds[j];
          const fns = groupId2Event[groupId];
          if (fns instanceof Array) {
            for (let l = fns.length - 1; l >= 0; l--) {
              const fn = fns[l];
              if (fn && fn[TCHARTS_EVENT_ID_STRING] === tchartsInstanceId) {
                fns.splice(l, 1);
              }
            }
          }
        }
      }
    };

    /**
     * 删除事件监听
     * key 事件类型
     */
    const remove = function (key, fn, groupId = undefined) {
      const groupId2Event = clientList[key];
      // 如果key对应的消息没有被人订阅，则直接返回
      if (!groupId2Event || !groupId2Event[groupId]) {
        return;
      }
      const fns = groupId2Event[groupId];
      // 如果没有传入具体的回调函数，表示需要取消key对应消息的所有订阅
      if (!fn) {
        fns && (fns.length = 0);
      } else {
        for (let l = fns.length - 1; l >= 0; l--) {
          const fn = fns[l];
          if (fn === fn) {
            fns.splice(l, 1);
          }
        }
      }
    };
    /**
     * 删除事件监听
     * key 事件类型
     */
    const removeAll = function (key) {
      if (clientList[key]) {
        delete clientList[key];
      }
    };
    return {
      listen,
      trigger,
      remove,
      hasListen,
      removeAll,
      removeByInstanceId,
    };
  }()),
};

export default UserEvent;
