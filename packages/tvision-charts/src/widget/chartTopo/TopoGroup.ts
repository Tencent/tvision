import TopoNode from './TopoNode';
import { getRectCenter, hex2Rgba, quicklyFindInArray, unionRect, createRectFromCenter } from '../../utils/commonUtil';
import { fillRoundRect, mergeRect, rectAddPaddings, strokeRoundRect, validateRect } from '../../utils/drawUtil';
import Rect from '../../interface/Rect';
import { NodeSize } from './TopoCommon';
import { FONTGRAY_1 } from 'tvision-token/esm/light/base';
import { FONTGRAY_1 as FONTGRAY_1_DARK } from 'tvision-token/esm/dark/base';
// 折叠态自定义内容渲染（对齐 v2 21443fbd「拓扑分组展开折叠」）
import { VirtualFlexLayout } from '../../render/FlexLayout';
import { buildDomLikeLayout } from '../../utils/layoutUtil';
import { CANVAS_SIZE_STR, NodeStyleStatus } from '../../utils/constant';
import List from '../../utils/list';

export default class TopoGroup extends TopoNode {
  // 包含的孩子节点
  // private children: TopoNode[] = [];
  // 是否为折叠状态
  private collapsed = true;
  // 是否显示虚线
  private lineDash = null;
  // 背景色（对齐 v2 073c4d5f）
  private backgroundColor: string = null;
  // 背景透明度（0-1），默认 0.3 避免遮挡连线
  private backgroundOpacity: number = 0.3;
  // padding
  public paddings = {
    paddingTop: 30,
    paddingBottom: 30,
    paddingLeft: 30,
    paddingRight: 30,
  };
  // 矩形区域
  groupRect: Rect;
  // 自定义内容元素（折叠态渲染 data.content，对齐 v2 21443fbd）
  public contentElement: VirtualFlexLayout;
  // 获取矩形区域
  getRect() {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    return this.rect;
  }
  // 获取矩形区域
  getGroupRect() {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    return this.groupRect;;
  }
  /**
   * 计算位置
   */
  public calculateSize = (): void => {
    this.needCalculate = false;
    let rect;
    this.groupRect = null;
    this.rect = null;

    // 处理自定义内容（折叠态用 data.content 渲染，对齐 v2 21443fbd）。
    // 注意：master 的 FlexLayout.calculateComputedStyle 返回 void（v2 返回样式对象），
    // content 布局的宽高约束按 master TopoNode 的既有模式取画布尺寸。
    let contentRect: Rect;
    if (this.data.content) {
      this.contentElement = buildDomLikeLayout({
        config: this.data.content,
        parent: null,
        eventHandler: this.eventHandler,
        imageFetchCallback: () => {
          setTimeout(() => {
            this.setNeedRecalculate(true);
            this.eventHandler.dispatchPropertyChangeEvent({ source: this });
          });
        },
      });

      let styleStatus = NodeStyleStatus.Normal;
      if (this.isHover()) {
        styleStatus = NodeStyleStatus.Hover;
      }
      // content 节点：选中态优先，避免选中样式被 hover 覆盖
      if (this.getSelected()) {
        styleStatus = NodeStyleStatus.Selected;
      }

      this.contentElement?.calculateComputedStyle?.(styleStatus);
      const canvasSize = this.getProps([CANVAS_SIZE_STR]);
      const allWidth = canvasSize?.width || 400;
      const allHeight = canvasSize?.height || 400;
      this.contentElement.calculateLayout({
        x: this.location.x,
        y: this.location.y,
        width: allWidth,
        height: allHeight,
      });

      contentRect = this.contentElement.getRect();
      const cRect = createRectFromCenter(this.location, contentRect);
      if (validateRect(cRect)) {
        this.contentElement.calculateLayout({
          x: cRect.x,
          y: cRect.y,
          width: allWidth,
          height: allHeight,
        });
        contentRect = this.contentElement.getRect();
      }
    }

    if (!(this.collapsed)) {
      // 绘制子网展开的状态和包含的孩子节点
      let groupRect;
      this.children.forEach((node, index) => {
        const rect = node.getRect();
        if (index === 0) {
          groupRect = rect;
        } else {
          groupRect = unionRect(groupRect, rect);
        }
      });
      this.groupRect = groupRect;
      if (!validateRect(groupRect)) {
        this.setSize({ width: 0, height: 0 }, true);
        groupRect = this.getNodeRect();
      }
      if (validateRect(groupRect)) {
        rect = rectAddPaddings(groupRect, this.paddings);
        this.setLocation(getRectCenter(rect), true);
        this.setSize({ width: rect.width, height: rect.height }, true);
      }
    } else {
      this.setSize({ width: NodeSize.DEFAULT_WIDTH, height: NodeSize.DEFAULT_WIDTH }, true);
      rect = this.getNodeRect();
      // 折叠态：自定义内容的矩形参与尺寸合并（对齐 v2 21443fbd）
      rect = mergeRect(rect, contentRect);
    }
    rect = rectAddPaddings(rect, this.border);
    if (validateRect(rect) && this.textRender) {
      this.textRender.setText(this.label);
      const isDark = this.networkManager?.optionManager?.isDarkTheme();
      this.textRender.setColor(this.labelStyle?.color ?? (isDark ? FONTGRAY_1_DARK : FONTGRAY_1));
      this.textRender.calculateSize();
      const textSize = this.textRender.getSize();
      const allRect = rectAddPaddings(rect, { paddingBottom: textSize.height });
      let labelY =  allRect.y + allRect.height;
      if (this.labelPosition === 'top') {
        labelY =  allRect.y - this.paddings.paddingTop;
      }
      const pos = { x: allRect.x + allRect.width / 2, y: labelY };
      this.textRender.setPosition(pos.x, pos.y, 'center', 'middle');
    }
    rect = mergeRect(rect, this.textRender?.getRect?.());
    this.rect = rect;
  };

  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    if (!this.collapsed) {
      // collapsed = false：展开状态，绘制分组矩形（背景/边框/附件）
      //（对齐 v2 21443fbd「拓扑分组展开折叠」的双状态分支）
      const groupRect = this.getGroupRect();
      if (validateRect(groupRect)) {
        const rectX = groupRect.x - this.paddings.paddingLeft;
        const rectY = groupRect.y - this.paddings.paddingTop;
        const rectWidth = groupRect.width + this.paddings.paddingLeft + this.paddings.paddingRight;
        const rectHeight = groupRect.height + this.paddings.paddingTop + this.paddings.paddingBottom;
        const borderRadius = 10;

        // 先绘制背景色（半透明，避免遮挡连线，对齐 v2 073c4d5f）
        if (this.backgroundColor) {
          const transparentBgColor = hex2Rgba(this.backgroundColor, this.backgroundOpacity);
          fillRoundRect(
            ctx,
            rectX,
            rectY,
            rectWidth,
            rectHeight,
            borderRadius,
            transparentBgColor,
          );
        }

        // 再绘制边框
        strokeRoundRect(
          ctx,
          rectX,
          rectY,
          rectWidth,
          rectHeight,
          borderRadius,
          this.border,
          this.color,
          this.lineDash,
        );

        // 绘制附件（卫星图标），对齐 v2 ab402b65「拓扑分组支持折叠图标」
        this.drawGroupAttachments(ctx, rectX, rectY, rectWidth, rectHeight);
      }
    } else {
      // collapsed = true：折叠状态，绘制默认节点样式
      // 如果存在自定义内容，则绘制自定义内容
      if (this.data.content) {
        this.contentElement.draw(ctx);
      } else {
        this.drawDefaultNode(ctx);
      }
      // 折叠状态下也需要绘制附件（如展开/折叠图标）
      const nodeRect = this.getNodeRect();
      if (validateRect(nodeRect)) {
        this.drawGroupAttachments(ctx, nodeRect.x, nodeRect.y, nodeRect.width, nodeRect.height);
      }
    }

    // 绘制文本标签（两种状态都需要）
    this.textRender?.draw?.(ctx);
  }
  /**
   * 是否收缩
   * @param collapsed
   */
  public setCollapsed(collapsed) {
    this.collapsed = collapsed;
  }
  /**
 * 是否收缩
 * @returns
 */
  public isCollapsed() {
    return this.collapsed;
  }
  /**
 * 设置padding
 * @param paddings
 */
  public setPaddings(paddings) {
    this.paddings = paddings;
  }
  /**
 * 添加子元素
 * @param node
 */
  public addChildren(node: TopoNode) {
    this.children.insert(node);
  }

  /**
   * 获取孩子节点数组（children 是 List，对外提供数组视图；
   * 折叠/展开处理需要数组方法 some/includes，对齐 v2 21443fbd）
   */
  public getChildren(): TopoNode[] {
    return this.children instanceof List ? (this.children.toArray() as any) : (this.children as any);
  }
  /**
 * 设置虚线配置
 * @param lineDash
 */
  public setLineDash(lineDash) {
    this.lineDash = lineDash;
  }
  /**
   * 设置背景色（对齐 v2 073c4d5f）
   * @param backgroundColor
   */
  public setBackgroundColor(backgroundColor: string) {
    this.backgroundColor = backgroundColor;
  }
  /**
   * 设置背景透明度
   * @param opacity 透明度值（0-1），默认 0.3
   */
  public setBackgroundOpacity(opacity: number) {
    this.backgroundOpacity = opacity;
  }
  /**
   * 绘制分组的附件（卫星图标），对齐 v2 ab402b65「拓扑分组支持折叠图标」。
   * TopoNode 的附件是按节点中心定位的，分组要按矩形四边定位，故单独实现。
   * @param ctx Canvas 上下文
   * @param rectX 分组矩形 X 坐标
   * @param rectY 分组矩形 Y 坐标
   * @param rectWidth 分组矩形宽度
   * @param rectHeight 分组矩形高度
   */
  private drawGroupAttachments(ctx: CanvasRenderingContext2D, rectX: number, rectY: number, rectWidth: number, rectHeight: number) {
    const attachments = this.getAttachments();
    if (!attachments || attachments.length === 0) {
      return;
    }

    attachments.forEach((attachment) => {
      // 计算附件位置（默认右上角）
      let drawX = rectX + rectWidth;
      let drawY = rectY;

      // 根据 layout 调整位置
      if (attachment.layout === 'left') {
        drawX = rectX;
      } else if (attachment.layout === 'right') {
        drawX = rectX + rectWidth;
        drawY = rectY;
      } else if (attachment.layout === 'top') {
        drawX = rectX + rectWidth / 2;
        drawY = rectY;
      } else if (attachment.layout === 'bottom') {
        drawX = rectX + rectWidth / 2;
        drawY = rectY + rectHeight;
      } else if (attachment.layout === 'right:middle') {
        drawX = rectX + rectWidth;
        drawY = rectY + rectHeight / 2;
      } else if (attachment.layout === 'left:middle') {
        drawX = rectX;
        drawY = rectY + rectHeight / 2;
      } else if (attachment.layout === 'top:middle') {
        drawX = rectX + rectWidth / 2;
        drawY = rectY;
      } else if (attachment.layout === 'bottom:middle') {
        drawX = rectX + rectWidth / 2;
        drawY = rectY + rectHeight;
      }

      // 设置附件位置
      attachment.setPosition({ x: drawX, y: drawY });

      // 通过 imageUrl 异步加载的图片：直接用 canvas drawImage 绘制
      const imageId = attachment.property?.imageId;
      if (imageId && this.networkManager?.imageUrlMap) {
        const imageObj = this.networkManager.imageUrlMap[imageId];
        // 已加载完成（是 HTMLImageElement 而非 'loading' 占位）
        if (imageObj && typeof imageObj !== 'string') {
          const width = attachment.size?.width || 20;
          const height = attachment.size?.height || 20;
          const offsetX = attachment.offset?.x || 0;
          const offsetY = attachment.offset?.y || 0;
          ctx.drawImage(
            imageObj,
            drawX + offsetX,
            drawY + offsetY,
            width,
            height,
          );
          return; // 已绘制，跳过默认绘制
        }
      }

      // 默认绘制方式（使用注册好的 NodeImage）
      attachment.draw(ctx);
    });
  }
  /**
   * 发送属性变更事件
   * @param event
   */
  public propertyChangeListener = (event): void => {
    if (event?.type === 'location' && event.source) {
      const dirty = quicklyFindInArray(this.children, (child) => {
        if (child === event.source) {
          return true;
        }
      });
      if (dirty) {
        this.dispatchPropertyChange('resize');
      }
    }
  };
  public beforeAdd(): void {
    this.registerPropertyChangeListener();
  }

  // 折叠态 content 的绘制区域参与脏检查（对齐 v2 21443fbd）
  getRectForDraw(): Rect {
    return mergeRect(super.getRectForDraw?.(), this.contentElement?.getRectForDraw?.());
  }
};
