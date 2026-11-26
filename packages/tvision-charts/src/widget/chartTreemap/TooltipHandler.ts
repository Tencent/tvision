import { ChartTreemap } from './chartTreemap';
import ChartTreemapGroup from './chartTreemapGroup';

export default class TooltipHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartTreemap || pipelines?.[0] instanceof ChartTreemapGroup;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const { point, handleTooltip } = params;
    if (
      pipelines
      && pipelines.length > 0
    ) {
      // const dataItems = [];
      // console.log({ point, pipelines });
      // const { leaves, dataItems } = this.findLeafNodes(pipelines, point);
      // console.log({ dataItems, leaves });

      // if (handleTooltip && dataItems.length > 0) {
      //   handleTooltip(point, dataItems);
      // }
      // pipelines.forEach((pipeline) => {
      //   if (pipeline instanceof ChartTreemapGroup) {
      //     const isHover = pipeline.getHover(point.x, point.y, dataItems);
      //     if (isHover) {
      //       if (handleTooltip) {
      //         handleTooltip(point, dataItems);
      //       }
      //     }
      //   }
      // });
      this.handleNodesTooltip(pipelines, point, handleTooltip);
    }
  }

  public handleNodesTooltip(pipelines, point, handleTooltip) {
    // const result: Array<any> = [];
    const dataItems = [];

    const traverse = (node: any) => {
      // console.log({ node });
      if (node instanceof ChartTreemapGroup && node.children && node.children.data.length > 0) {
        // 如果是分组节点，递归遍历子节点
        node.children.data.forEach(traverse);
      } else if (node instanceof ChartTreemap) {
        const isHover = node.getHover(point.x, point.y, dataItems);

        // 如果是叶子节点，检查是否符合条件
        if (isHover && handleTooltip) {
          handleTooltip(point, dataItems);
          // result.push(node);
        }
      }
    };

    pipelines.forEach(traverse);
  }
}
