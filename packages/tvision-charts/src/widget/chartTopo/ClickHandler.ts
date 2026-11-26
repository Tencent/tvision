import TopoNode from './TopoNode';
import TopoGroup from './TopoGroup';
import TopoLink from './TopoLink';
import UserEvent from '../../event/userEvent';
import { quicklyFindInArray } from '../../utils/commonUtil';
const { EVENT_IDS, Event } = UserEvent;

interface PipelineForClick {
  isSelected: (arg0: any) => any;
  setSelected: (arg0: any) => void;
  isSelectable: () => boolean;
  getSelected: () => boolean;
  isClickForCustom?: (arg0: any) => boolean;
  onClickForCustom?: (arg0: any) => void;
  id: string;
  label: string;
  source: string;
  target: string;
  properties?: any;
}

export default class ClickHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines: string | any[]) {
    let isTopoElement = false;
    for (let i = 0; i < pipelines.length; i++) {
      if (pipelines[i] instanceof TopoNode || pipelines[i] instanceof TopoLink) {
        isTopoElement = true;
        break;
      }
    }
    return isTopoElement;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(
    pipelines: any[],
    params: { point: any; dataContainer: any; optionManager: any; lineClickGroupId: string; network: any },
  ) {
    const { point, optionManager, lineClickGroupId, network } = params;
    const canvasPosition = network.scrollView.getPositionFromCanvas(point);
    const inScrollbar = network.scrollView.inScrollBarRect(point);
    // 判断对象是否被选中
    let selectedBlank = true;
    !inScrollbar && quicklyFindInArray(pipelines, (pipeLine: PipelineForClick) => {
      if (pipeLine.isClickForCustom?.(canvasPosition)) {
        pipeLine?.onClickForCustom(canvasPosition);
        return true;
      }

      if (pipeLine.isSelected) {
        if (pipeLine instanceof TopoNode) {
          const attachments = pipeLine.getAttachments();
          const attachmentLength = attachments.length;
          let selectedAttachment = false;
          for (let i = 0; i < attachmentLength; i++) {
            const attachment = attachments[i];
            if (attachment.isSelected(canvasPosition)) {
              selectedBlank = false;
              Event.trigger(EVENT_IDS.lineClick, {
                x: point.x,
                y: point.y,
                data:
                  {
                    id: pipeLine.id,
                    attachmentId: attachment.id,
                    properties: pipeLine.properties,
                    position: canvasPosition,
                    group: pipeLine instanceof TopoGroup ? 'groups' : 'nodes',
                  },
                groupId: lineClickGroupId,
              });
              selectedAttachment = true;
              break;
            }
          }
          if (selectedAttachment) {
            return;
          }
        }

        const selected = pipeLine.isSelected(canvasPosition);
        pipeLine.setSelected(selected);
        if (selected) {
          selectedBlank = false;
          pipeLine.isSelectable()
              && Event.trigger(EVENT_IDS.lineClick, {
                x: point.x,
                y: point.y,
                data:
                  pipeLine instanceof TopoLink
                    ? {
                      id: pipeLine.id,
                      name: pipeLine.label,
                      source: pipeLine.fromNode.id,
                      target: pipeLine.toNode.id,
                      property: pipeLine.properties,
                      group: 'edges',
                    }
                    : {
                      id: pipeLine.id,
                      name: pipeLine.label,
                      property: pipeLine.properties,
                      group: pipeLine instanceof TopoGroup ? 'groups' : 'nodes',
                    },

                groupId: lineClickGroupId,
              });
        }
      }
    });
    // 选中空白处，调用空白选择事件
    if (selectedBlank) {
      Event.trigger(EVENT_IDS.lineClick, {
        x: point.x,
        y: point.y,
        id: null,
        groupId: lineClickGroupId,
      });
      const clickEvent = optionManager.getClickBlankEvent();
      if (clickEvent) {
        return clickEvent({});
      }
    }
  }

  /**
   * dbClick事件
   * @param {*} params click的参数
   */
  public dbClick(
    pipelines: any[],
    params: { point: any; dataContainer: any; optionManager: any; lineClickGroupId: string; network: any },
  ) {
    const { point, network, lineClickGroupId } = params;
    const canvasPosition = network.scrollView.getPositionFromCanvas(point);
    const inScrollbar = network.scrollView.inScrollBarRect(point);
    // 判断对象是否被选中
    !inScrollbar && pipelines.forEach((pipeLine: PipelineForClick) => {
      if (pipeLine.isSelected) {
        const selected = pipeLine.isSelected(canvasPosition);
        pipeLine.setSelected(selected);
        if (selected) {
          pipeLine.isSelectable()
              && Event.trigger(EVENT_IDS.dbClick, {
                x: point.x,
                y: point.y,
                data:
                  pipeLine instanceof TopoLink
                    ? {
                      id: pipeLine.id,
                      name: pipeLine.label,
                      source: pipeLine.fromNode.id,
                      target: pipeLine.toNode.id,
                      property: pipeLine.properties,
                      group: 'edges',
                    }
                    : {
                      id: pipeLine.id,
                      name: pipeLine.label,
                      property: pipeLine.properties,
                      group: pipeLine instanceof TopoGroup ? 'groups' : 'nodes',
                    },
                groupId: lineClickGroupId,
              });
        }
      }
    });
  }
}
