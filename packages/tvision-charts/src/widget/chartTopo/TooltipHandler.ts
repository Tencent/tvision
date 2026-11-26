import TopoNode from './TopoNode';
import TopoLink from './TopoLink';
import { quicklyFindReverseInArray, quicklyForEach } from '../../utils/commonUtil';
export default class TooltipHandler {
  private showAnimation = false;
  // 上次显示动画的链路
  private showAnimationLinks = {};
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines.filter(pipeline => pipeline instanceof TopoNode).length > 0;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const dataItems = [];
    const { handleTooltip, network, event, parentDom, dispatchAction, chart } = params;
    const { point } = params;
    const canvasPosition = network.scrollView.getPositionFromCanvas(point);
    // hoverToggle.enable 开启 hover 蚂蚁线动画（对齐 v2 0ddf8739；未配置时不触发动画）
    const isShowAnimation = chart?.optionManager?.getFromOption?.('hoverToggle')?.enable;
    let isSelected = false;
    let selectable = false;
    // hover 到不可选元素时需要清理上一次残留的 hover 态（对齐 v2 8d6317ac）
    let needClearHover = false;
    let customHoverSelected = false;
    let selectedAttachment = false;
    // 命中节点时配置的自定义 cursor 样式，优先级高于默认的 pointer（对齐 v2 MR!399）
    let customNodeCursor: string | undefined;
    quicklyFindReverseInArray(pipelines, (pipeline) => {
      if (pipeline.isClickForCustom?.(canvasPosition)) {
        customHoverSelected = true;
        return true;
      }

      if (pipeline instanceof TopoNode) {
        const attachments = pipeline.getAttachments();
        const attachmentLength = attachments.length;
        for (let i = 0; i < attachmentLength; i++) {
          const attachment = attachments[i];
          if (attachment.isSelected(canvasPosition)) {
            selectedAttachment = true;
            // 收集卫星信息用于 tooltip.formatter，group:'attachments' 用于用户区分（对齐 v2 MR!407）
            dataItems.push({
              items: {
                group: 'attachments',
                id: pipeline.id,
                attachmentId: attachment.id,
                name: attachment.name,
                status: attachment.getStatus?.(),
                tooltip: attachment.getTooltip?.(),
                property: attachment.property,
                position: network.scrollView.getPositionFromCanvas(attachment.location),
                event,
              },
            });
            break;
          }
        }
      }

      const selected = pipeline.isSelected(canvasPosition);
      if (selected) {
        if (isSelected === false) {
          // 未实现 isSelectable 的元素视为可选（对齐 v2 8d6317ac）
          selectable = pipeline?.isSelectable?.() !== false;
          if (pipeline instanceof TopoLink) {
            dataItems.push({
              items: {
                id: pipeline.id,
                name: pipeline.label,
                source: pipeline.fromNode.id,
                target: pipeline.toNode.id,
                property: pipeline.properties,
                position: canvasPosition,
                event,
              },
            });
            // 如果是链路，高亮链路和左右节点（不可选时不播放联动动画，避免残留 hover）
            if (isShowAnimation) {
              if (selectable) {
                this.showAnimation = this.showLinkAnimation(pipeline, dispatchAction, network, chart);
              } else {
                needClearHover = true;
              }
            }
          } else {
            dataItems.push({
              items: {
                id: pipeline.id,
                name: pipeline.label,
                property: pipeline.properties,
                position: network.scrollView.getPositionFromCanvas(pipeline.location),
                event,
              },
            });
            // 仅节点支持自定义 cursor（来源于 group:'nodes' 的 style.cursor，对齐 v2 MR!399）
            customNodeCursor = pipeline.getCursor?.();
            // point = { ...point, y: pipeline.location.y + pipeline.size.height / 2 };
            // 如果是节点，高亮链路和链路另一端的节点（不可选时不播放联动动画，避免残留 hover）
            if (isShowAnimation) {
              if (selectable) {
                this.showAnimation = this.showLinkAnimation(pipeline, dispatchAction, network, chart);
              } else {
                needClearHover = true;
              }
            }
          }
          isSelected = true;
        }
        return true;
      }
      if (pipeline instanceof TopoLink && pipeline.isAnimation()) {
        const link = network.getElementById(pipeline.id);
        link.showAnimation(false);
      }
    });

    // hover 到不可选元素：清理上一次残留的 hover 高亮（对齐 v2 8d6317ac）
    if (needClearHover) {
      this.clearTopoHover(chart);
    }

    if (customHoverSelected || (isSelected && selectable) || selectedAttachment) {
      parentDom.style.cursor = 'pointer';
    } else {
      parentDom.style.cursor = 'default';
    }

    // 节点命中时，若节点配置了自定义 cursor，则覆盖上面的 pointer/default
    // 不依赖 selectable，确保 selectable:false 的节点也能展示自定义 cursor（对齐 v2 MR!399）
    if (customNodeCursor) {
      parentDom.style.cursor = customNodeCursor;
    }


    if (!isSelected && !selectedAttachment && !customHoverSelected) {
      parentDom.style.cursor = 'move';
      // 如果没有选择，恢复高亮的状态
      // 条件用 isShowAnimation（hoverToggle.enable）而非 this.showAnimation：
      // 叶子节点无 bundleLinks 时 showLinkAnimation 返回 false，若按 this.showAnimation
      // 判断则 hover 移开后 clearTopoHover 不执行，hoverStyle 蓝边残留（对齐 v2 c10e45dd）
      if (isShowAnimation) {
        dispatchAction({
          type: 'downplay',
        });
        this.showAnimation = false;
        // 连同 hover 态一起清掉，避免高亮滞后（对齐 v2 8d6317ac：
        // 此处 v2 原为 showLinkAnimation(null, ...)，等价替换为 clearTopoHover）
        this.clearTopoHover(chart);
      }
    }


    // 当地图包含数据的时候，才显示tooltip。设置默认值defaultValue，也是有数据的
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }

  /**
   * 清理拓扑残留的 hover 态（对齐 v2 8d6317ac）：
   * hover 到不可选元素、或鼠标移开时，dataContainer.hoverData 里上一次的
   * hover 记录不会自动清除，表现为节点/链路高亮滞后。这里逐个复位并置脏重绘。
   */
  private clearTopoHover(chart) {
    const dataContainer = chart?.dataContainer;
    const oldHoverData = dataContainer?.hoverData || [];
    quicklyForEach(oldHoverData, (item) => {
      item?.setHover?.(false, true);
      dataContainer?.dirty?.(item);
    });
    if (dataContainer) {
      dataContainer.hoverData = [];
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  showLinkAnimation(pipeline, dispatchAction, network, chart) {
    let highLightIds = [];
    let showAnimationFlag = false;
    if (pipeline instanceof TopoLink) {
      // 如果是链路，高亮链路和左右节点
      highLightIds = [pipeline.id, pipeline.fromNode.id, pipeline.toNode.id];
      // hovers 随 highlight 一起下发，驱动 dispatchActionHandler 设置 hoverData
      // → pipeline.setHover(true) → content 的 hoverStyle 生效（对齐 v2 c10e45dd「自定义topo支持hoverStyle」）
      dispatchAction({
        type: 'highlight',
        seriesName: highLightIds,
        hovers: [pipeline],
      });
      const link = network.getElementById(pipeline.id);
      link.showAnimation(true);
      this.showAnimationLinks[link.id] = true;
      showAnimationFlag = true;
    } else {
      // 取消上次链路动画
      const linkKeys = Object.keys(this.showAnimationLinks);
      linkKeys.forEach((linkKey) => {
        const linkObj = network.getElementById(linkKey);
        linkObj?.showAnimation?.(false);
      });
      // 如果是节点，高亮链路和链路另一端的节点
      highLightIds = [pipeline.id];
      const bundleLinks = pipeline.getBundleLinks();
      bundleLinks.forEach((linkId) => {
        const link = network.getElementById(linkId);
        if (link) {
          highLightIds.push(link.id);
          pipeline.id !== link.fromNode.id && highLightIds.push(link.fromNode.id);
          pipeline.id !== link.toNode.id &&  highLightIds.push(link.toNode.id);
          link.showAnimation(true);
          this.showAnimationLinks[link.id] = true;
          showAnimationFlag = true;
        }
      });
      if (highLightIds.length > 0) {
        dispatchAction({
          type: 'highlight',
          seriesName: highLightIds,
          hovers: [pipeline],
        });
      }
    }
    return showAnimationFlag;
  }
}
