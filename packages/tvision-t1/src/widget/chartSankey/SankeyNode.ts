import { hex2Rgba } from '../../utils/commonUtil';
import { drawRect } from '../../utils/drawUtil';
import TopoNode from '../chartTopo/TopoNode';

/**
 * SankeyNode
 */
export class SankeyNode extends TopoNode {
  // 颜色
  color;
  inEdges;
  outEdges;
  // 值
  value;
  // 原始data
  rawData;
  depth;
  skNodeHeight;
  hover;
  // 透明
  opacity;
  optionManager;
  constructor({ data, inEdges, outEdges, id, eventHandler, optionManager }) {
    super(id, eventHandler);
    this.rawData = data;
    this.name = data.name;
    this.inEdges = inEdges;
    this.outEdges = outEdges;
    this.opacity = 1;
    this.optionManager = optionManager;
  }
  /**
 * 获取原始data
 * @returns
 */
  getRawData() {
    return this.rawData;
  }

  getInEdges() {
    return this.inEdges;
  }

  getOutEdges() {
    return this.outEdges;
  }

  setInEdges(edges) {
    this.inEdges = edges;
  }

  setOutEdges(edges) {
    this.outEdges = edges;
  }

  setValue(val) {
    this.value = val;
  }

  setDepth(val) {
    this.depth = val;
  }
  /**
 * 设置高度
 * @param val
 */
  setSkNodeHeight(val) {
    this.skNodeHeight = val;
  }
  /**
 * 设置尺寸
 * @param size
 */
  setSize(size) {
    this.size = size;
  }
  /**
 * 设置颜色
 * @param color
 */
  setColor(color) {
    this.color = color;
  }
  /**
 * 获取颜色
 * @returns
 */
  getColor() {
    return this.color;
  }
  /**
 * 分发属性变化事件
 * @param type
 */
  public dispatchPropertyChange(type: string) {
    this.setNeedRecalculate(true);
    this.eventHandler.dispatchPropertyChangeEvent({ source: this, type });
    if (type === 'location') {
      const allEdges = [...this.inEdges, ...this.outEdges];
      allEdges.forEach((edge) => {
        this.eventHandler.dispatchPropertyChangeEvent({
          source: edge,
          type: 'color',
        });
      });
    }
  }

  setIsHover(hover) {
    this.hover = hover;
    if (hover !== false) {
      this.setOpacity(1);
    } else {
      this.setOpacity(0.2);
    }
    this.eventHandler.dispatchPropertyChangeEvent({
      source: this,
      type: 'color',
    });
  }

  setOpacity(opacity) {
    this.opacity = opacity;
  }

  getNodeRect() {
    return {
      x: this.location.x,
      y: this.location.y,
      width: this.size.width,
      height: this.size.height,
    };
  }
  /**
 * 绘制方法
 * @param ctx
 */
  draw(ctx) {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    const nodeRect = this.getNodeRect();
    const fillStyle = hex2Rgba(this.color, this.opacity);
    const strokeStyle = hex2Rgba(this.color, this.opacity);
    drawRect(
      ctx,
      nodeRect.x,
      nodeRect.y,
      nodeRect.width,
      nodeRect.height,
      fillStyle,
      strokeStyle,
    );
    const labelRender = this.getLabelTextRender();
    if (this.outEdges.length === 0) {
      labelRender.setPosition(
        nodeRect.x - nodeRect.width + 4,
        nodeRect.y + nodeRect.height / 2,
        'right',
        'middle',
      );
    } else {
      // 节点label在节点右侧
      labelRender.setPosition(
        nodeRect.x + nodeRect.width + 4,
        nodeRect.y + nodeRect.height / 2,
        'left',
        'middle',
      );
    }

    this.drawLabel(ctx);
  }
}
