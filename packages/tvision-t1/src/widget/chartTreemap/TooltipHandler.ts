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
      // const datas = [];
      // console.log({ point, pipelines });
      // const { leafs, datas } = this.findLeafNodes(pipelines, point);
      // console.log({ datas, leafs });

      // if (handleTooltip && datas.length > 0) {
      //   handleTooltip(point, datas);
      // }
      // pipelines.forEach((pipeline) => {
      //   if (pipeline instanceof ChartTreemapGroup) {
      //     const isHover = pipeline.getHover(point.x, point.y, datas);
      //     if (isHover) {
      //       if (handleTooltip) {
      //         handleTooltip(point, datas);
      //       }
      //     }
      //   }
      // });
      this.handleNodesTooltip(pipelines, point, handleTooltip);
    }
  }

  public handleNodesTooltip(pipelines, point, handleTooltip) {
    // const result: Array<any> = [];
    const datas = [];

    const traverse = (node: any) => {
      // console.log({ node });
      if (node instanceof ChartTreemapGroup && node.children && node.children.data.length > 0) {
        // 如果是分组节点，递归遍历子节点
        node.children.data.forEach(traverse);
      } else if (node instanceof ChartTreemap) {
        const isHover = node.getHover(point.x, point.y, datas);

        // 如果是叶子节点，检查是否符合条件
        if (isHover && handleTooltip) {
          handleTooltip(point, datas);
          // result.push(node);
        }
      }
    };

    pipelines.forEach(traverse);
  }
}
