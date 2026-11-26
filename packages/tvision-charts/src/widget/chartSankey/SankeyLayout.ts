import { SankeyLink } from './SankeyLink';
import { SankeyNode } from './SankeyNode';

export default class SankeyLayout {
  optionManager;
  private nodes: SankeyNode[] = [];
  private edges: SankeyLink[] = [];
  private nodeWidth: number;
  private nodeGap: number;
  private padding: { top: number; bottom: number; left: number; right: number; };
  constructor({ optionManager }) {
    this.optionManager = optionManager;
  }
  /**
 * 计算布局
 * @param nodes
 * @param edges
 * @param nodeWidth
 * @param nodeGap
 * @param width
 * @param height
 * @param padding
 */
  public layoutSankey(
    // 节点数组
    nodes: SankeyNode[],
    // 链路数组
    edges: SankeyLink[],
    // 宽度
    width,
    // 高度
    height,
  ) {
    if (!(nodes?.length > 0)) {
      return;
    }
    const realWidth = width - (this.padding.left + this.padding.right);
    const realHeight = height - (this.padding.top + this.padding.bottom);
    this.computeNodeValues(nodes);
    this.computeNodeBreadths(nodes, edges, this.nodeWidth, realWidth, realHeight);
    this.computeNodeDepths(nodes, edges, realWidth, realHeight, this.nodeGap);
    this.computeEdgeDepths(nodes);
    this.paddingGraph(nodes, this.padding);
    nodes.forEach((item) => {
      item.dirtyItself();
    });
    edges.forEach((item) => {
      item.dirtyItself();
    });
  }

  setSize(size: { width: number; height: number;}) {
    const { nodes, edges } = this;
    const { width, height } = size;
    this.layoutSankey(nodes, edges, width, height);;
  }

  setNodeGap(nodeGap: number) {
    this.nodeGap = nodeGap;
  }

  setPadding(padding: { top: number; bottom: number; left: number; right: number; }) {
    this.padding = padding;
  }

  setNodeWidth(nodeWidth) {
    this.nodeWidth = nodeWidth;
  }

  setNodes(nodes: SankeyNode[]) {
    this.nodes = nodes;
  }

  setEdges(edges: SankeyLink[]) {
    this.edges = edges;
  }
  /**
 * 调整位置
 * @param nodes
 * @param distance
 */
  paddingGraph(nodes, distance) {
    nodes.forEach((node) => {
      node.setLocation({
        ...node.location,
        y: node.location.y + distance.top,
        x: node.location.x + distance.left,
      });
    });
  }
  /**
 * 获取链路的value
 * @param edge
 * @returns
 */
  getEdgeValue(edge) {
    return edge.getValue();
  }
  /**
 * 计算节点的value
 * @param nodes
 */
  computeNodeValues(nodes) {
    nodes.forEach((node) => {
      const inEdges = node.getInEdges();
      const outEdges = node.getOutEdges();
      const inValue = this.getSum(inEdges, this.getEdgeValue);
      const outValue = this.getSum(outEdges, this.getEdgeValue);
      const value = Math.max(inValue, outValue, node.value || 0);

      // node.setLayout({ value });
      node.setValue(value);
    });
  }
  /**
 * 求和
 * @param array
 * @param cb
 * @returns
 */
  getSum(array, cb) {
    let sum = 0;

    array.forEach((item) => {
      if (!cb(item)) {
        cb(item);
      }
      const value = +cb(item);
      if (!isNaN(value)) {
        sum += value;
      }
    });

    return sum;
  }

  isNodeDepth(node) {
    const { depth } = node.getRawData();
    return (depth !== null || depth !== undefined) && depth >= 0;
  }

  // 计算节点的 x 值
  // 使用 Kahn 算法检测是否存在环状
  computeNodeBreadths(
    nodes,
    edges,
    nodeWidth,
    width,
    height,
    nodeAlign = 'justify',
  ) {
    const remainEdges = edges.map(() => 1);
    const indegreeArr = [];
    let zeroIndegrees = [];
    let nextTargetNode = [];

    nodes.forEach((node, index) => {
      const inEdges = node.getInEdges();
      indegreeArr[index] = inEdges.length;
      if (indegreeArr[index] === 0) {
        zeroIndegrees.push(node);
      }
    });

    let maxNodeDepth = -1;
    let x = 0;

    while (zeroIndegrees.length) {
      // eslint-disable-next-line no-loop-func
      zeroIndegrees.forEach((node) => {
        const { depth } = node.getRawData();
        if (this.isNodeDepth(node) && depth > maxNodeDepth) {
          maxNodeDepth = depth;
        }

        // node.setLayout({ depth: this.isNodeDepth(node) ? depth : x, dx: nodeWidth });
        node.setDepth(this.isNodeDepth(node) ? depth : x);
        node.setSize({
          ...node.size,
          width: nodeWidth,
        });

        const outEdges = node.getOutEdges();
        outEdges.forEach((edge) => {
          const indexEdge = edges.indexOf(edge);
          remainEdges[indexEdge] = 0;
          const targetNode = edge.toNode;
          const nodeIndex = nodes.indexOf(targetNode);

          indegreeArr[nodeIndex] -= 1;
          if (
            indegreeArr[nodeIndex] === 0
              && nextTargetNode.indexOf(targetNode) < 0
          ) {
            nextTargetNode.push(targetNode);
          }
        });
      });
      x += 1;
      zeroIndegrees = nextTargetNode;
      nextTargetNode = [];
    }

    const cycle = remainEdges.filter(remainEdge => remainEdge === 1);
    if (cycle.length > 0) {
      console.error(
        'Sankey is a DAG, the original data has cycle!',
        remainEdges,
      );
      return;
    }

    const maxDepth = maxNodeDepth > x - 1 ? maxNodeDepth : x - 1;
    if (nodeAlign && nodeAlign !== 'left') {
      this.adjustNodeWithNodeAlign(nodes, nodeAlign, maxDepth);
    }
    const kx = (width - nodeWidth) / maxDepth;

    this.scaleNodeBreadths(nodes, kx);
  }

  scaleNodeBreadths(nodes, kx) {
    nodes.forEach((node) => {
      // const nodeDepth = node.getLayout('depth') * kx;
      const nodeDepth = node.depth * kx;
      // node.setLayout({ x: nodeDepth });
      node.setLocation({
        ...node.location,
        x: nodeDepth,
      });
    });
  }

  computeNodeDepths(nodes, edges, width, height, nodeGap, iterations = 32) {
    const nodesByBreadth = this.prepareNodesByBreadth(nodes);

    this.initializeNodeDepth(nodesByBreadth, edges, height, width, nodeGap);
    this.resolveCollisions(nodesByBreadth, nodeGap, height);
    for (let alpha = 1; iterations > 0; iterations--) {
      // 0.99 is a experience parameter, ensure that each iterations of
      // changes as small as possible.
      alpha *= 0.99;
      this.relaxRightToLeft(nodesByBreadth, alpha);
      this.resolveCollisions(nodesByBreadth, nodeGap, height);
      this.relaxLeftToRight(nodesByBreadth, alpha);
      this.resolveCollisions(nodesByBreadth, nodeGap, height);
    }
    // 节点按位置排序后设置颜色
    const sortedNode = [];
    nodesByBreadth.forEach((nodes) => {
      nodes.forEach((item) => {
        const index = sortedNode.findIndex(node => node.location.x > item.location.x);
        sortedNode.splice(index === -1 ? sortedNode.length : index, 0, item);
      });
    });
    sortedNode.forEach((node, index) => node.setColor(this.optionManager.getColorByIndex(index)));
  }

  /**
   * 根据对齐方式调整节点位置
   * @param nodes
   * @param nodeAlign
   * @param maxDepth
   */
  adjustNodeWithNodeAlign(nodes, nodeAlign, maxDepth) {
    if (nodeAlign === 'right') {
      let nextSourceNode = [];
      let remainNodes = nodes;
      let nodeHeight = 0;
      while (remainNodes.length) {
        for (let i = 0; i < remainNodes.length; i++) {
          const node = remainNodes[i];
          // node.setLayout({ skNodeHeight: nodeHeight }, true);
          node.setSkNodeHeight(nodeHeight);

          for (let j = 0; j < node.inEdges.length; j++) {
            const edge = node.inEdges[j];
            if (nextSourceNode.indexOf(edge.node1) < 0) {
              nextSourceNode.push(edge.node1);
            }
          }
        }
        remainNodes = nextSourceNode;
        nextSourceNode = [];
        nodeHeight += 1;
      }

      nodes.forEach((node) => {
        if (!this.isNodeDepth(node)) {
          // node.setLayout({ depth: Math.max(0, maxDepth - node.getLayout().skNodeHeight) }, true);
          node.setDepth(Math.max(0, maxDepth - node.skNodeHeight));
        }
      });
    } else if (nodeAlign === 'justify') {
      this.moveSinksRight(nodes, maxDepth);
    }
  }
  /**
 * moveSinksRight
 * @param nodes
 * @param maxDepth
 */
  moveSinksRight(nodes, maxDepth) {
    nodes.forEach((node) => {
      const outEdges = node.getOutEdges();
      if (!this.isNodeDepth(node) && !outEdges.length) {
        // node.setLayout({ depth: maxDepth });
        node.setDepth(maxDepth);
      }
    });
  }

  /**
   * prepareNodesByBreadth
   * @param nodes
   * @returns
   */
  prepareNodesByBreadth(nodes) {
    const nodesByBreadth = [];
    const nodesByBreadthMap = {};

    nodes.forEach((node) => {
      // const x = node.getLayout('x');
      const x = node.location.x;
      if (!nodesByBreadthMap[x]) {
        nodesByBreadthMap[x] = [];
      }

      nodesByBreadthMap[x].push(node);
    });

    Object.keys(nodesByBreadthMap).forEach((key) => {
      nodesByBreadth.push(nodesByBreadthMap[key]);
    });

    return nodesByBreadth;
  }

  initializeNodeDepth(nodesByBreadth, edges, height, width, nodeGap) {
    let minKy = Infinity;

    nodesByBreadth.forEach((nodes) => {
      const len = nodes.length;
      let sum = 0;
      nodes.forEach((node) => {
        // sum += node.getLayout('value');
        sum += node.value;
      });
      const ky = (height - (len - 1) * nodeGap) / sum;
      if (ky < minKy) {
        minKy = ky;
      }
    });

    nodesByBreadth.forEach((nodes) => {
      nodes.forEach((node, i) => {
        const nodeDy = node.value * minKy;
        // node.setLayout({
        //   y: i,
        //   dy: nodeDy,
        // });
        node.setLocation({
          ...node.location,
          y: i,
        });
        node.setSize({
          ...node.size,
          height: nodeDy,
        });
      });
    });

    edges.forEach((edge) => {
      const edgeDy = edge.getValue() * minKy;
      edge.setLayout({ dy: edgeDy });
    });
  }

  relaxRightToLeft(nodesByBreadth, alpha) {
    nodesByBreadth
      .slice()
      .reverse()
      .forEach((nodes) => {
        nodes.forEach((node) => {
          const outEdges = node.getOutEdges();
          const len = outEdges.length;
          if (len) {
            let y = this.getSum(outEdges, edge => this.weightedTarget(edge))
                / this.getSum(outEdges, edge => this.getEdgeValue(edge));

            if (isNaN(y)) {
              y = this.getSum(outEdges, edge => this.centerTarget(edge)) / len;
            }

            const nodeY = node.location.y + (y - this.center(node)) * alpha;
            // node.setLayout({ y: nodeY }, true);
            node.setLocation({
              ...node.location,
              y: nodeY,
            });
          }
        });
      });
  }

  relaxLeftToRight(nodesByBreadth, alpha) {
    nodesByBreadth.forEach((nodes) => {
      nodes.forEach((node) => {
        const inEdges = node.getInEdges();
        const len = inEdges.length;
        if (len) {
          let y = this.getSum(inEdges, edge => this.weightedSource(edge))
              / this.getSum(inEdges, edge => this.getEdgeValue(edge));

          if (isNaN(y)) {
            y = this.getSum(inEdges, edge => this.centerSource(edge)) / len;
          }

          // const nodeY = node.location.y + (y - this.center(node)) * alpha;
          const nodeY = node.location.y + (y - this.center(node)) * alpha;
          // node.setLayout({ y: nodeY }, true);
          node.setLocation({
            ...node.location,
            y: nodeY,
          });
        }
      });
    });
  }

  center(node) {
    // return node.getLayout('y') + node.getLayout('dy') / 2;
    return node.location.y + node.size.height / 2;
  }
  /**
 * 调整链路一侧节点中心
 * @param edge
 * @returns
 */
  centerSource(edge) {
    const source = edge.fromNode;
    return this.center(source);
  }
  /**
 * 调整链路一侧节点中心
 * @param edge
 * @returns
 */
  centerTarget(edge) {
    const target = edge.toNode;
    return this.center(target);
  }

  /**
 * weightedTarget
 * @param edge
 * @returns
 */
  weightedTarget(edge) {
    const target = edge.toNode;
    return this.center(target) * this.getEdgeValue(edge);
  }
  /**
 * weightedSource
 * @param edge
 * @returns
 */
  weightedSource(edge) {
    const source = edge.fromNode;
    return this.center(source) * this.getEdgeValue(edge);
  }
  /**
 * 处理重叠
 * @param nodesByBreadth
 * @param nodeGap
 * @param height
 */
  resolveCollisions(nodesByBreadth, nodeGap, height) {
    nodesByBreadth.forEach((nodes) => {
      nodes.sort((a, b) => a.location.y - b.location.y);
      let nodeX;
      let node;
      let dy;
      let y0 = 0;
      const n = nodes.length;
      for (let i = 0; i < n; i++) {
        node = nodes[i];
        dy = y0 - node.location.y;
        // 若当前点的 y 值在 下一个点的起始点上面，则需下移 dy
        if (dy > 0) {
          // nodeX = node.getLayout('y') + dy;
          nodeX = node.location.y + dy;
          // node.setLayout({ y: nodeX });
          node.location.y = nodeX;
        }
        // y0 为下一个点的起始点
        y0 = node.location.y + node.size.height + nodeGap;
      }
      const viewWidth = height;
      // 如果最后一个点超出边界，往上移
      dy = y0 - nodeGap - viewWidth;
      if (dy > 0) {
        nodeX = node.location.y - dy;
        node.location.y = nodeX;
        y0 = nodeX;
        for (let i = n - 2; i >= 0; --i) {
          node = nodes[i];
          dy = node.location.y + node.size.height + nodeGap - y0;
          if (dy > 0) {
            nodeX = node.location.y - dy;
            node.location.y = nodeX;
          }
          y0 = node.location.y;
        }
      }
    });
  }
  /**
 * computeEdgeDepths
 * @param nodes
 */
  computeEdgeDepths(nodes) {
    nodes.forEach((node) => {
      const inEdges = node.getInEdges();
      const outEdges = node.getOutEdges();
      const sortedInEdges = inEdges.sort((a, b) => a.fromNode.location.y - b.fromNode.location.y);
      const sortedOutEdges = outEdges.sort((a, b) => a.toNode.location.y - b.toNode.location.y);
      node.setInEdges(sortedInEdges);
      node.setOutEdges(sortedOutEdges);
    });
    nodes.forEach((node) => {
      let sy = 0;
      let ty = 0;
      const inEdges = node.getInEdges();
      const outEdges = node.getOutEdges();
      outEdges.forEach((edge) => {
        edge.setLayout({ sy });
        sy += edge.getLayout('dy');
      });
      inEdges.forEach((edge) => {
        edge.setLayout({ ty });
        ty += edge.getLayout('dy');
      });
    });
  }
  clear() {
    this.nodes = [];
    this.edges = [];
  }
}
