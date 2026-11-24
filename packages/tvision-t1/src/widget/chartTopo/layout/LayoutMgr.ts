import TopoLink from '../TopoLink';
import TopoNode from '../TopoNode';
import { FruchtermanGPULayout, ForceLayout, GridLayout, DagreLayout, RadialLayout, Force2Layout, ConcentricLayout } from '@antv/layout';
// import { DEFAULT_FONT_FAMILY } from '../../../utils/constant';
import { changeViewRectBatch } from '../TopoUtils';
import { checkPoint } from '../../../utils/commonUtil';
export default class LayoutMgr {
  private extendInfo;
  private width;
  private height;
  // 对齐 v2 383dcaa2：暴露布局方向给 TaxiLink（供 visio/taxi 链路根据 rankdir 选择水平/竖直出线）
  public rankdir?: string;
  // eslint-disable-next-line max-len
  public constructor(extendInfo: { getElements: () => any; getElementById: (id: string) => any; scrollView: any, getZoom: () => number}) {
    this.extendInfo = extendInfo;
    // this.font = `16px ${DEFAULT_FONT_FAMILY}`;
  }
  public layout(
    type: string,
    attribute: any,
    align = { alignHCenter: false, alignVCenter: false, onLayoutEnd: Function, compactTree: false },
    callback = null,
  ) {
    const { getElements, getElementById, scrollView, getZoom } = this.extendInfo;

    // 供链路（taxi/visio）使用的布局方向
    this.rankdir = attribute?.rankdir;

    // 构建统一的节点链路的model
    const pipelines = getElements();
    const model = {
      nodes: [],
      edges: [],
    };
    pipelines.forEach((els) => {
      if (els instanceof TopoLink) {
        model.edges.push({
          source: els.fromNode.id,
          target: els.toNode.id,
        });
      } else if (els instanceof TopoNode) {
        model.nodes.push({
          id: els.id,
          label: els.label,
          cluster: els.cluster,
        });
      }
    });
    switch (type) {
      case 'dagre':
        const degreLayout = new DagreLayout({
          type: 'dagre',
          ranksep: 32,
          nodesep: 32,
          ...attribute,
          onLayoutEnd: () => {
            const layoutElements = degreLayout.nodes;
            const eleList = align?.compactTree ? this.modifyDagrePosition(
              layoutElements,
              {
                ranksep: 32,
                nodesep: 50,
                ...attribute,
              },
            ) : layoutElements;
            // 用于节点尽量居中展
            const offsetInfo = this.getDagreOffset(eleList, align);
            this.onLayoutEndCallback(scrollView, eleList, getElementById, offsetInfo);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
        });
        model.nodes = model.nodes.sort((a, b) => a.id.localeCompare(b.id));
        model.edges = model.edges.sort((a, b) => (a.source + a.target).localeCompare(b.source + b.target));
        this.doLayout(degreLayout, model);
        break;
      case 'FruchtermanLayout':
        const gridLayout = new GridLayout({
          type: 'grid',
        });
        this.doLayout(gridLayout, model);
        const fruchtermanLayout = new FruchtermanGPULayout({
          type: 'fruchterman',
          center: [this.width / 2, this.height / 2],
          gravity: 2,
          speed: 300,
          maxIteration: 500,
          workerEnabled: true, // 可选，开启 web-worker
          gpuEnabled: true, // 可选，开启 GPU 并行计算，G6 4.0 支持
          preventOverlap: true,
          animate: false,
          width: this.width / getZoom(),
          height: this.height /  getZoom(),
          onLayoutEnd: () => {
            const layoutElements = fruchtermanLayout.nodes;
            this.onLayoutEndCallback(scrollView, layoutElements, getElementById);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
          ...attribute,
        });
        this.doLayout(fruchtermanLayout, model);
        break;
      case 'ForceLayout':
        const forceLayout = new ForceLayout({
          type: 'force',
          center: [this.width / 2, this.height / 2],
          linkDistance: 100, // 可选，边长
          nodeStrength: 10,
          edgeStrength: 0.1,
          collideStrength: 0.8,
          nodeSize: 80,
          alpha: 0.3,
          alphaDecay: 0.028,
          alphaMin: 0.01,
          forceSimulation: null,
          preventOverlap: true,
          nodeSpacing: 30,
          onLayoutEnd: () => {
            const layoutElements = forceLayout.nodes;
            this.onLayoutEndCallback(scrollView, layoutElements, getElementById);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
          ...attribute,
        });
        this.doLayout(forceLayout, model);
        break;

      case 'Force2Layout':
        const force2Layout = new Force2Layout({
          type: 'force',
          center: [this.width / 2, this.height / 2],
          linkDistance: 100, // 可选，边长
          nodeStrength: 1000,
          edgeStrength: 200,
          collideStrength: 0.8,
          nodeSize: 80,
          alpha: 0.3,
          alphaDecay: 0.028,
          alphaMin: 0.01,
          forceSimulation: null,
          preventOverlap: true,
          nodeSpacing: 30,
          onLayoutEnd: () => {
            const layoutElements = force2Layout.nodes;
            this.onLayoutEndCallback(scrollView, layoutElements, getElementById);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
          ...attribute,
        });
        this.doLayout(force2Layout, model);
        break;

      case 'RadialLayout':
        const radialLayout = new RadialLayout({
          type: 'radial',
          center: [this.width / 2, this.height / 2],
          width: this.width,
          height: this.height,
          linkDistance: 30, // 可选，边长
          maxIteration: 200,
          strictRadial: true,
          preventOverlap: true,
          nodeSize: 30,
          workerEnabled: true,
          unitRadius: 400,
          nodeSpacing: 30,
          /** 防止重叠步骤的最大迭代次数 */
          maxPreventOverlapIteration: 200,
          onLayoutEnd: () => {
            const layoutElements = radialLayout.nodes;
            const offsetInfo = this.getDagreOffset(layoutElements, align);
            this.onLayoutEndCallback(scrollView, layoutElements, getElementById, offsetInfo);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
          ...attribute,
        });
        this.doLayout(radialLayout, model);
        break;
      case 'GridLayout':
        const gridLayout1 = new GridLayout({
          type: 'grid',
          begin: [0, 0],          // 可选，
          preventOverlap: true,     // 可选，必须配合 nodeSize
          nodeSize: 40,             // 可选
          condense: false,          // 可选
          // rows: 5,                  // 可选
          // cols: 5,
          width: this.width,
          height: this.height,
          sortBy: 'degree',          // 可选
          onLayoutEnd: () => {
            const layoutElements = gridLayout1.nodes;
            const offsetInfo = this.getDagreOffset(layoutElements, align);
            this.onLayoutEndCallback(scrollView, layoutElements, getElementById, offsetInfo);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
        });
        this.doLayout(gridLayout1, model);
        break;
      case 'ConcentricLayout':
        const concentricLayout = new ConcentricLayout({
          type: 'concentric',
          center: [this.width / 2, this.height / 2],
          preventOverlap: true,
          nodeSize: 40,
          sweep: 10,
          equidistant: false,
          startAngle: 0,
          clockwise: false,
          maxLevelDiff: 4,
          sortBy: 'degree',
          workerEnabled: true,
          onLayoutEnd: () => {
            const layoutElements = concentricLayout.nodes;
            const offsetInfo = this.getDagreOffset(layoutElements, align);
            this.onLayoutEndCallback(scrollView, layoutElements, getElementById, offsetInfo);
            // 布局完成的回调，用于重置loadding
            align?.onLayoutEnd?.();
            callback?.();
          },
        });
        this.doLayout(concentricLayout, model);
        break;
      default:
        break;
    }
  }

  private modifyDagrePosition(layoutElements, attribute) {
    const eleMap = {};
    const eleList = [];
    const { nodesep, rankdir } = attribute;

    // 如果是水平树形，按水平方向的分层进行组织数据
    if (rankdir === 'LR') {
      layoutElements.forEach((node) => {
        if (!eleMap[node.x]) {
          eleMap[node.x] = [];
        }
        eleMap[node.x].push(node);
      });
      // 对每层的节点 按y坐标进行排序。并得到y轴的最大值和最小值
      let minY = 0;
      let maxY = 0;
      const eleKeys = Object.keys(eleMap);
      eleKeys.forEach((key, index) => {
        // 排序
        eleMap[key] = eleMap[key].sort((a, b) => (a.y - b.y));
        // 获取 最大值和最小值
        if (index == 0) {
          minY = eleMap[key][0].y;
          maxY = eleMap[key][eleMap[key].length - 1].y;
        } else {
          if (eleMap[key][0] < minY) {
            minY = eleMap[key][0].y;
          }
          if (eleMap[key][eleMap[key].length - 1] > maxY) {
            maxY = eleMap[key][eleMap[key].length - 1].y;
          }
        }
      });
      // 得到平均值
      const avgY = (minY + maxY) / 2;
      // 调整y轴标
      eleKeys.forEach((key) => {
        let baseY = avgY - (Math.floor(eleMap[key].length / 2) + 1) * nodesep;
        eleMap[key].forEach((ele) => {
          baseY = baseY + nodesep;
          eleList.push({ ...ele, y: baseY });
        });
      });
    } else if (rankdir === 'TB') {
      layoutElements.forEach((node) => {
        if (!eleMap[node.y]) {
          eleMap[node.y] = [];
        }
        eleMap[node.y].push(node);
      });
      // 对每层的节点 按y坐标进行排序。并得到y轴的最大值和最小值
      let minX = 0;
      let maxX = 0;
      const eleKeys = Object.keys(eleMap);
      eleKeys.forEach((key, index) => {
        // 排序
        eleMap[key] = eleMap[key].sort((a, b) => (a.y - b.y));
        // 获取 最大值和最小值
        if (index == 0) {
          minX = eleMap[key][0].y;
          maxX = eleMap[key][eleMap[key].length - 1].y;
        } else {
          if (eleMap[key][0] < minX) {
            minX = eleMap[key][0].y;
          }
          if (eleMap[key][eleMap[key].length - 1] > maxX) {
            maxX = eleMap[key][eleMap[key].length - 1].y;
          }
        }
      });
      // 得到平均值
      const avgX = (minX + maxX) / 2;
      // 调整y轴标
      eleKeys.forEach((key) => {
        let baseX = avgX - (Math.floor(eleMap[key].length / 2) + 1) * nodesep;
        eleMap[key].forEach((ele) => {
          baseX = baseX + nodesep;
          eleList.push({ ...ele, x: baseX });
        });
      });
    }
    return eleList;
  }

  private doLayout(layout, model) {
    try {
      layout.layout(model);
    } catch (error) {}
  }

  private onLayoutEndCallback(scrollView, layoutElements, getElementById, offsetInfo = null) {
    const nodeList = [];
    layoutElements.forEach((item: { id: string; x: number; y: number }) => {
      const topoNode = getElementById(item.id);
      if (!topoNode) {
        return;
      }
      const offset = {
        x: offsetInfo?.hOffset,
        y: offsetInfo?.vOffset,
      };
      topoNode.setLocation({
        x: checkPoint(offset) ? item.x + offset.x : item.x,
        y: checkPoint(offset) ? item.y + offset.y : item.y,
      });
      nodeList.push(topoNode);
    });
    changeViewRectBatch(scrollView, nodeList);
  }

  public setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  private getDagreOffset(layoutElements: any, align = { alignHCenter: false, alignVCenter: false }) {
    let maxHValue = 0;
    let maxVValue = 0;
    let minHValue = Number.MAX_VALUE;
    let minVValue = Number.MAX_VALUE;
    let hOffset = 0;
    let vOffset = 0;
    const { alignHCenter, alignVCenter } = align;
    if (alignHCenter === true || alignVCenter === true) {
      layoutElements.forEach((gNode) => {
        if (gNode.x > maxHValue) {
          maxHValue = gNode.x;
        }
        if (gNode.y > maxVValue) {
          maxVValue = gNode.y;
        }
        if (gNode.x < minHValue) {
          minHValue = gNode.x;
        }
        if (gNode.y < minVValue) {
          minVValue = gNode.y;
        }
      });
      vOffset = this.height / 2 - (maxVValue / 2 + minVValue);
      hOffset = this.width / 2 - (maxHValue / 2 + minHValue);
    }

    return {
      hOffset: alignHCenter === true ? hOffset : 0,
      vOffset: alignVCenter === true ? vOffset : 0,
    };
  }
}
