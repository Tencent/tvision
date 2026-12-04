/*
 * @项目名称: monitor-dashboard-web
 * @文件名: filename
 * @版权保护声明: tencent.Co.Ltd
 * @内容描述: file content
 * @创建时间: 2021-05-17 11:47:24
 * @修订记录:
 */
import TopoNode from '../chartTopo/TopoNode';
import { SankeyLink } from './SankeyLink';
import { SankeyNode } from './SankeyNode';
export default class TooltipHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  concert(pipelines) {
    return pipelines.filter(pipeline => pipeline instanceof TopoNode).length > 0;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, network, handleTooltip, parentDom } = params;
    const canvasPosition = network.scrollView.getPositionFromCanvas(point);
    let isSelected = false;
    let selectable;
    const hoverNode = [];
    const hoverLink = [];
    pipelines.forEach((pipeline) => {
      const selected = pipeline.isSelected(canvasPosition);
      selectable = pipeline.isSelectable();
      if (selected) {
        isSelected = true;
        if (pipeline instanceof SankeyNode) {
          hoverNode.push(pipeline);
        }
        if (pipeline instanceof SankeyLink) {
          hoverLink.push(pipeline);
        }
      } else {
        pipeline.setIsHover(false);
      }
    });
    if (!isSelected) {
      pipelines.forEach((pipeline) => {
        pipeline.setIsHover(undefined);
      });
    } else {
      hoverNode.forEach((node) => {
        node.setIsHover(true);
        const allEdges = node.inEdges.concat(node.outEdges);
        allEdges.forEach((edge) => {
          edge.setIsHover(true);
        });
      });
      hoverLink.forEach((link) => {
        link.setIsHover(true);
        link.fromNode.setIsHover(true);
        link.toNode.setIsHover(true);
      });
    }
    if (isSelected) {
      if (selectable) {
        parentDom.style.cursor = 'pointer';
      } else {
        parentDom.style.cursor = 'default';
      }
    } else {
      parentDom.style.cursor = 'move';
    }
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }

  public hideTooltip(pipelines) {
    pipelines.forEach((pipeline) => {
      pipeline.setIsHover(undefined);
    });
  }
}
