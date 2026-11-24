/**
 * 处理各个图表类型的click事件
 */
const CLICK_EVENT_CONTROL = {
  /**
   * 在这里注册对应图表的click的处理逻辑
   */
  handlers: {},
  registerHandler(type, handler) {
    this.handlers[type] = handler;
  },

  /**
   * 触发click事件
   * @param pipelines pipeline列表
   * @param params 需要的参数
   */
  concert(pipelines, params, type = 'click') {
    const keys = Object.keys(this.handlers) || [];
    keys.forEach((key) => {
      const handler = this.handlers[key];
      if (handler.concert(pipelines)) {
        if (type === 'click') {
          handler.click?.(pipelines, params);
        } else {
          handler.dbClick?.(pipelines, params);
        }
      }
    });
    return false;
  },
};
export default CLICK_EVENT_CONTROL;
