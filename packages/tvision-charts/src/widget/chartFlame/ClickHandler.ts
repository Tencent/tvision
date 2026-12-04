import ChartFlame from './chartFlame';
import UserEvent from '../../event/userEvent';

const { EVENT_IDS, Event } = UserEvent;

export default class ClickHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines: any[]) {
    return pipelines?.[0] instanceof ChartFlame;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(pipelines: any[], params) {
    const dataItems = [];
    const { point, lineClickGroupId, optionManager } = params;
    let hasData = false;
    pipelines?.forEach((pipeline) => {
      const chartFlame: ChartFlame = pipeline as ChartFlame;
      // 判断所在rect
      const { rect, tooltipInfo, isClickReset } = chartFlame.calculateRectInPoint(point, true);
      if (!rect)  return;
      dataItems.push({ items: [tooltipInfo] });
      hasData = true;
      chartFlame.beginAnimation(optionManager.getFromOption('animation', true));
      // 透传 isClickReset，点 reset 文案回到 root 时不画选中描边（对齐 v2 MR!350）
      chartFlame.refreshRect(rect, isClickReset);
    });

    if (!hasData || !(Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
    ) {
      return;
    }
    Event.trigger(EVENT_IDS.lineClick, {
      x: point.x,
      y: point.y,
      data: dataItems,
      type: 'flame',
      groupId: lineClickGroupId,
    });
  }
}
