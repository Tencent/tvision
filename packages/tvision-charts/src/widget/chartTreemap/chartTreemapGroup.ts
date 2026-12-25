import {
  hierarchy,
  treemap as treemapLayout,
  treemapBinary,
} from 'd3-hierarchy';
import EventHandler from '../../event/EventHandler';
import { ElementUI } from '../../interface/elementUI';
import Pipeline from '../../interface/pipeline';
import { ChartTreemap } from './chartTreemap';
import List from '../../utils/list';
import IRenderItem from '../../interface/iRenderItem';
import { getColorByIndex } from '../../utils/colorUtil';

export default class ChartTreemapGroup extends Pipeline implements ElementUI {
    public treemapEventHandler;
    public eventHandler: EventHandler | undefined;
    public width: any;
    public height: any;
    // hover的子元素
    // public hoverList: Array<String>;
    public series;
    public children = new List<IRenderItem>();
    public value: any;
    public data: any;
    public color: any;
    public seriesData: any;

    public constructor(eventHandler, seriesData: any) {
      super();
      this.eventHandler = eventHandler;
      this.treemapEventHandler = new EventHandler();
      this.treemapEventHandler.registerListener('propertyChange', this.onPropertyChangeListener, this);
      this.seriesData = seriesData;
    }
    public draw(ctx): void {
      const children = this.getChildren();
      this.drawTreemapRect(ctx, children as Array<ChartTreemap>);
    }

    public onPropertyChangeListener() {

    }

    public setSeriesData(data) {
      this.seriesData = data;
    }

    public setValue(value) {
      this.value = value;
    }

    public getHover = (x, y, datas) => {
      console.log({ x, y, datas });
      this.handleHover(x, y);
    }

    public calculateLayout(rect: any): void {
      const data = this.transformSeriesData({ data: this.seriesData, canvasSize: [rect.width, rect.height] });
      const totalValue = data.value;
      const children = this.transformToTreemapTree(
        data.children,
        totalValue,
      );
      this.children = new List(children);
    }

    public transformToTreemapTree(
      nodes: any[],
      totalValue: number,
    ) {
      const transformNode = (node, index = 0, parentGroup = null) => {
        const { name = '' } = node.data;
        const { value = 0 } = node;
        if (node.children && node.children.length > 0) {
        // 非叶子节点 - 创建ChartTreemapGroup
          const group = new ChartTreemapGroup(undefined, null);

          group.setName(name, true);
          group.setValue(value);
          group.setData(node);

          if (node.depth === 1) {
            group.setColor(getColorByIndex(index));
          }

          if (node.depth > 1 && parentGroup) {
            group.setColor(parentGroup?.color);
          }
          // 递归处理子节点
          const children = node.children.map((child, i) => transformNode(child, i, group));

          group.children = new List(children);

          return group;
        }

        // 叶子节点 - 创建ChartTreemap
        const treemapItem = new ChartTreemap(
          name,
          value,
          node,
        );

        treemapItem.setRank(index);
        treemapItem.setPercent((value / totalValue) * 100);

        return treemapItem;
      };

      return nodes.map((node, i) => transformNode(node, i));
    }

    public transformSeriesData({ data, canvasSize }) {
      const seriesDataWithSize = this.getSeriesDataWithSize(data);

      const rootData = { name: '', children: seriesDataWithSize };
      const root = hierarchy(rootData).sum(d => d.size)
        .sort((a, b) => b.value - a.value);

      treemapLayout()
        .tile(treemapBinary)
      // @ts-ignore
        .size(canvasSize)
      // .round(true)
        .paddingInner(0)
        .paddingOuter(0)(root);
      // .paddingRight(layout.paddingRight)
      // .paddingBottom(layout.paddingBottom)
      // .paddingLeft(layout.paddingLeft)

      return root;
    }

    public getSeriesDataWithSize(data) {
      const transformNode = (node) => {
      // 创建新节点对象，保留除value外的所有属性
        const newNode = { ...node };
        delete newNode.value;
        delete newNode.size;

        // 如果有子节点，递归处理
        if (node.children && node.children.length > 0) {
          newNode.children = node.children.map(transformNode);
        } else {
        // 叶子节点添加size字段，值等于原value
          newNode.size = node.value;
        }

        return newNode;
      };

      return data.map(transformNode);
    }

    public drawTreemapRect(ctx, children: Array<ChartTreemap | ChartTreemapGroup>) {
      // if (this?.data?.depth === 1) {
      //   const { x0, x1, y0, y1 } = this.data;
      //   const width = x1 - x0;
      //   const height = y1 - y0;

      //   ctx.strokeStyle = '#fff'; // 白色边框
      //   ctx.lineWidth = 0; // 边框宽度2像素
      //   ctx.strokeRect(x0, y0, width, height);
      // }
      const that = this;

      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (child instanceof ChartTreemap) {
          child.draw(ctx, that);
        } else {
          child.draw(ctx);
        }
      }
    }

    public setTeemapEventHandler(eventHandler) {
      this.treemapEventHandler = eventHandler;
    }

    public setData(data) {
      this.data = data;
    }

    public setColor(color: any): void {
      this.color = color;
    }

    public handleHover(x, y) {
      this.getIntersectTreemap(x, y);
    }

    public getIntersectTreemap(x, y) {
      console.log({ x, y });
    }
}
