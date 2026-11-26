import { Convertor } from '../../interface/convertor';
import { SankeyLink } from './SankeyLink';
import { SankeyNode } from './SankeyNode';
import { OptionManager } from '../../option/optionManager';
import TooltipHandler from './TooltipHandler';
import TooltipControl from '../../component/tooltip/TooltipControl';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';
import SankeyLayout from './SankeyLayout';
import { ChartCore } from '../../chart-core';
import { quicklyForEach } from '../../utils/commonUtil';

export class ChartSankeyComponent extends BasicConvertor implements Convertor {
  sankeyLayout: SankeyLayout;
  nodeWidth: 8;
  nodeGap: 8;
  // 获取处理类型
  public getHandleType = () => ChartTypeEnum.sankey.valueOf();
  public afterUpdateOption(chart: ChartCore): void {
    chart.dependency.effect('ChartSankeyComponent_afterUpdateOption', () => {
      const sankeyLayout = new SankeyLayout({ optionManager: chart.optionManager });
      this.sankeyLayout = sankeyLayout;
      return () => {
        sankeyLayout.clear();
      };
    });
  }
  transformChart = (chart: ChartCore) => {
    const pipelines = chart.dataContainer.getPipelines();
    const links: Array<SankeyLink> = [];
    const nodes: Array<SankeyNode> = [];
    const { width, height } = chart;

    quicklyForEach(pipelines, (item) => {
      if (item instanceof SankeyLink) {
        links.push(item);
      }
      if (item instanceof SankeyNode) {
        nodes.push(item);
      }
    });
    if (this.sankeyLayout) {
      const PADDING = {
        top: 65,
        left: 35,
        bottom: 10,
        right: 20,
      };
      this.sankeyLayout.setNodeGap(this.nodeGap);
      this.sankeyLayout.setNodeWidth(this.nodeWidth);
      this.sankeyLayout.setPadding(PADDING);

      this.sankeyLayout.setSize({ width, height });
      this.sankeyLayout.layoutSankey(nodes, links, width, height);
    }
  };
  // 创建图元
  public createChart = (optionManager: OptionManager, series, eventHandler) => {
    TooltipControl.registerHandler('topoNode', new TooltipHandler());
    // 图表留一些空白，以放置标题等

    // 节点数组
    const nodeArray = [];
    // 链路数组
    const edgeArray = [];
    const { data = [], links = [], nodeWidth = 8, nodeGap = 8 } = series;
    this.nodeWidth = nodeWidth;
    this.nodeGap = nodeGap;
    // 上一个索引
    let lastIndex = data.length;
    // 节点map
    const nodeMap = {};
    const inEdgesMap = {};
    const outEdgesMap = {};

    links.forEach((item) => {
      const edge = new SankeyLink({ ...item, id: lastIndex });
      edge.setData({ selectable: true, grabbable: false });
      edgeArray.push(edge);
      if (!inEdgesMap[item.target]) {
        inEdgesMap[item.target] = [];
      }
      if (!outEdgesMap[item.source]) {
        outEdgesMap[item.source] = [];
      }
      inEdgesMap[item.target].push(edge);
      outEdgesMap[item.source].push(edge);
      lastIndex = lastIndex + 1;
    });

    data.forEach((item, index) => {
      const inEdges = inEdgesMap[item.name] || [];
      const outEdges = outEdgesMap[item.name] || [];

      const node = new SankeyNode({ optionManager, data: item, inEdges, outEdges, id: index, eventHandler });
      node.setLabelStyle(optionManager.getFromOption('series.0.label'));
      nodeMap[item.name] = node;
      nodeArray.push(node);
      // 设置颜色
      node.setColor(optionManager.getColorByIndex(index));
      // 设置label
      node.setLabel(item.name);
    });

    edgeArray.forEach((edge) => {
      // 设置from节点的id
      edge.setFromId(nodeMap[edge.fromNode].id);
      // 设置to节点的id
      edge.setToId(nodeMap[edge.toNode].id);
      // 设置from节点
      edge.setFromNode(nodeMap[edge.fromNode]);
      // 设置to节点
      edge.setToNode(nodeMap[edge.toNode]);
    });


    nodeArray.forEach((node) => {
      node.setLabelOffset({
        x: node.size.width + 10,
        y: 0,
      });
    });

    return nodeArray.concat(edgeArray);
  };
}
