import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { roundRectPath, drawText, isInRect, drawArc, ellipsisText, mergeRect, rectAddPaddings, drawRect, validateRect, calculatePosition, getTextSize, drawSectorExt } from '../../utils/drawUtil';
import { CANVAS_SIZE_STR, DEFAULT_FONT_FAMILY, NodeStyleStatus } from '../../utils/constant';
import { NodeImage } from './NodeImage';
import RotateTextRender from '../../render/rotateTextRender';
import { Alpha, NodeSize, nodeShape } from './TopoCommon';
import NetworkManager from './NetworkManager';
import { Background } from './TopoType';
import Rect from '../../interface/Rect';
import EventHandler, { PROPERTY_CHANGE } from '../../event/EventHandler';
import { checkPoint, compareObjByKeys, convertToNum, createRectFromCenter, getByPath, getMax, getMin, getRectCenter, hex2Rgba, isString, quicklyForEach } from '../../utils/commonUtil';
import { Curve } from './BundleLink';
import PrimitivePoint from '../../interface/PrimitivePoint';
import TableRender from '../../render/TableRender';
import { FontProperty } from '../../utils/FontProperty';
import WrapperRotateRenderForBasicRender from '../../render/wrapperRotateTextRenderForBasicRender';
import TRRenderItem from '../../render/trRenderItem';
import { MultiRotateTextRenderDataPropsBasicType, normalUserParam } from '../../render/multiRotateTextRender';
import LayoutRenderItem from '../../render/layoutRender';
import BasicRenderItem from '../../render/BasicRenderItem';
import {  buildDomLikeLayout } from '../../utils/layoutUtil';
import { TextStyle } from '../../export/common';
import { VirtualFlexLayout } from '../../render/FlexLayout';
import { AnimationManager } from '../../animation/animationManager';

export default class TopoNode extends Pipeline implements ElementUI {
  // 坐标
  public location: any = { x: 0, y: 0 };
  // 尺寸
  public size: any = { width: NodeSize.DEFAULT_WIDTH, height: NodeSize.DEFAULT_HEIGHT };
  // 节点最小的尺寸（缩放小于该值时隐藏名称并退化为实心圆，见 NetworkManager.calcMinScaleValue）
  // 注：v2 0ddf8739 此处类型注解写的是字面量枚举 NodeSize.MIN_HEIGHT，此处按 master 风格放宽为 number
  public imageNodeMiniSize: number;
  // 节点图片对象
  public nodeImage: NodeImage;
  public animationManager: AnimationManager;
  public util: any = {};
  public eventHandler: EventHandler;
  // 字体
  public font;
  // 聚簇类型，弹力布局根据聚簇类型进行分类
  public cluster = '';
  // 边框宽度
  public border = 2;
  public imageStyle;
  // 高亮
  public isHighLight = true;
  // label
  public label = '';
  // 是否选中
  private selected = false;
  // 是否展示动画
  private animation = false;
  // 是否展示图像
  private isShowImage = true;
  // 是否展示label
  private isShowLabel = true;
  // 是否展示labels数组
  private isShowLabels = true;
  private attachments = [];
  // 已删除卫星的 rect 暂存队列。删除瞬间保留旧位置，
  // 保证 getRectForDraw 下一次调用能算出正确的 dirty region 覆盖到旧位置，
  // 绘制完成后由 drawAttachments 消费清空，避免残影（对齐 v2 MR!407）。
  private removedAttachmentRects: any[] = [];
  private maxLabelLen = -1;
  public networkManager: NetworkManager;
  protected textRender;
  // protected：子类 TopoGroup 需要读取 data.content（折叠态自定义内容渲染，对齐 v2 21443fbd）
  protected data: any = { selectable: true, grabbable: true };
  private nameSuffixRender: RotateTextRender;
  // 缓存与该节点
  private bundleLinks;
  // 背景颜色
  private background;
  // 图形
  private shape;
  public isAdjustSize = false;
  // 文本偏移
  public labelOffset = { x: 0, y: 0 };
  // 文本位置
  public labelPosition;
  // 文本后缀
  private nameSuffix;
  private suffixBackgroundRect: Rect;
  // 绘制默认的透明光环
  private isFocus;
  // 表格布局
  private tableRender: TableRender;
  // 文本
  private labels: {text: string; textStyle: {[key: string]: number | string}};
  // 灰色
  private grayColor = '#888888';
  // 文本样式
  protected labelStyle: TextStyle;
  // 节点填充色（对齐 v2 3e2170a9：深色模式下不再是白色）
  private fillColor = '#ffffff';
  // 节点 hover 时的鼠标指针样式，对应 CSS cursor 取值（如 'pointer'、'crosshair'、'not-allowed' 等）
  // 对齐 v2 MR!399 拓扑图节点新增自定义cursor样式
  private cursor: string | undefined;
  public contentElement: VirtualFlexLayout;
  public constructor(id, eventHandler) {
    super();
    this.setId(id);
    this.eventHandler = eventHandler;
    this.font = `12px ${DEFAULT_FONT_FAMILY}`;
    // 节点的默认颜色
    this.color = '#529DFF';
    this.util = {
      roundRectPath,
      drawText,
      font: this.font,
    };
    this.bundleLinks = {};
    this.attachments = [];
  }

  public ignoreCanvasSizeChange(): boolean {
    return true;
  }

  public setNetworkManager(networkManager: NetworkManager) {
    this.networkManager = networkManager;
  }
  /**
 * 设置文本位置
 * @param position
 */
  public setLabelPosition(position) {
    this.labelPosition = position;
  }

  public setIsFocus(focus) {
    this.isFocus = focus;
  }

  public setCluster(cluster) {
    this.cluster = cluster || '';
  }

  /**
 * 设置坐标
 * @param location
 * @param notNotify
 */
  public setLocation(location, notNotify = false) {
    const oldLocation = this.location;
    this.location = location;
    if (!notNotify) {
      if (!compareObjByKeys(oldLocation, this.location, ['x', 'y'])) {
        this.dispatchPropertyChange('location');
      }
    }
  }

  // 设置全局的 label 样式
  public setLabelStyle(labelStyle) {
    this.labelStyle = labelStyle;
  }

  // 设置全局节点的填充色
  public setFillColor(fillColor) {
    this.fillColor = fillColor;
  }

  /**
 * 设置文本
 * @param labels
 */
  public setLabels(labels) {
    this.labels = labels;
  }
  public setData(data) {
    this.setNeedRecalculate(true);
    this.data = data;
  }
  /**
 * 设置文本最大长度
 * @param maxLen
 * @param notNotify
 */
  public setMaxLabelLen(maxLen, notNotify = false) {
    const old = this.maxLabelLen;
    if (this.maxLabelLen !== maxLen) {
      if (maxLen) {
        this.maxLabelLen = maxLen;
      }
      if (!notNotify) {
        this.dispatchIfPropertyChange(old, maxLen);
      }
    }
  }
  /**
 * 获取data
 * @returns
 */
  public getData() {
    return this.data;
  }
  /**
 * 设置文本后缀
 * @param str
 */
  setNameSuffix(str) {
    this.nameSuffix = str;
  }

  public setShape(shape) {
    this.shape = shape;
  }

  public settBundleLink(linkId, type) {
    this.setNeedRecalculate(true);
    this.bundleLinks[linkId] = type;
  }

  public deleteBundleLink(linkId) {
    this.setNeedRecalculate(true);
    delete this.bundleLinks[linkId];
  }


  public getBundleLinks() {
    return Object.keys(this.bundleLinks);
  }

  // 对齐 v2 383dcaa2：TaxiLink 的多端口分散 / 重叠避让需要查询"当前节点上某个 linkId 对应的挂接方向（fromNode/toNode）"
  public getBundleLinkType(linkId: string) {
    return this.bundleLinks?.[linkId];
  }
  /**
 * 设置尺寸
 * @param size
 * @param notNotify
 */
  public setSize(size, notNotify = false) {
    if (size) {
      let width = NodeSize.MIN_WIDTH;
      let height = NodeSize.MIN_HEIGHT;
      if (size.width > NodeSize.MAX_WIDTH) {
        width = NodeSize.MAX_WIDTH;
      } else if (size.width > NodeSize.MIN_WIDTH) {
        width = size.width;
      }
      if (size.height > NodeSize.MAX_HEIGHT) {
        height = NodeSize.MAX_HEIGHT;
      } else if (size.height > NodeSize.MIN_HEIGHT) {
        height = size.height;
      }
      const old = this.size;
      this.size = { width, height };
      if (old?.width !== width || old?.height !== height) {
        if (!notNotify) {
          this.dispatchPropertyChange('nodesize');
        }
      }
    }
  }
  /**
 * 设置节点图像
 * @param image
 * @param notNotify
 */
  public setImage(image: NodeImage, notNotify = false) {
    const old = this.nodeImage;
    this.nodeImage = image;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, image);
    }
  }
  public setImageStyle(imageStyle: String) {
    // this.dispatchIfPropertyChange(this.imageStyle, imageStyle);
    this.imageStyle = imageStyle;
  }

  public addAttachments(attachments, notNotify = false) {
    this.attachments = attachments;
    if (!notNotify) {
      this.dispatchPropertyChange('attachments');
    }
  }

  public getAttachments() {
    return this.attachments;
  }

  // 追加单个卫星（对齐 v2 MR!407）
  public appendAttachment(attachment, notNotify = false) {
    if (!attachment) {
      return;
    }
    this.attachments.push(attachment);
    // 立即预计算 location，保证 getRectForDraw 首次就能得到有效 rect，
    // 否则会因 dirty region 不覆盖新 attachment 位置，导致首次绘制被 clipDrawRect 裁掉。
    this.layoutAttachment(attachment);
    if (!notNotify) {
      this.dispatchPropertyChange('attachments');
    }
  }

  // 根据 attachmentId 删除卫星（对齐 v2 MR!407）
  public removeAttachment(attachmentId: string, notNotify = false): boolean {
    const idx = this.attachments.findIndex(a => a?.id === attachmentId);
    if (idx < 0) {
      return false;
    }
    // 先记住被删卫星的 rect，让下次 getRectForDraw 仍能带上旧位置，
    // 保证 dirty region 覆盖到旧图标的画布区域，避免出现残影
    const removed = this.attachments[idx];
    const removedRect = removed?.getRect?.();
    if (removedRect) {
      this.removedAttachmentRects.push(removedRect);
    }
    this.attachments.splice(idx, 1);
    if (!notNotify) {
      this.dispatchPropertyChange('attachments');
    }
    return true;
  }

  public getAttachmentById(attachmentId: string) {
    return this.attachments.find(a => a?.id === attachmentId);
  }

  /**
   * 设置节点最小的尺寸
   * 小于该值时节点不再展示名称、退化为实心圆（由 NetworkManager 在缩放时判定）
   * @param miniSize
   * @param notNotify
   */
  public setImageNodeMiniSize(miniSize, notNotify = false) {
    const old = this.imageNodeMiniSize;
    const minWidth = NodeSize.MIN_WIDTH;
    if (this.imageNodeMiniSize !== miniSize) {
      if (
        miniSize > minWidth
        && miniSize < Math.min(this.size.width, this.size.height)
      ) {
        this.imageNodeMiniSize = miniSize;
      } else {
        // 未配置或超出 (MIN_WIDTH, min(width,height)) 区间时，回落到最小宽度
        this.imageNodeMiniSize = minWidth;
      }
      if (!notNotify) {
        this.dispatchIfPropertyChange(old, miniSize);
      }
    }
  }

  /**
   * 设置绘制图片
   * @param isShowImage
   * @param notNotify
   */
  public setShowImage(isShowImage, notNotify = false) {
    const old = this.isShowImage;
    this.isShowImage = isShowImage;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, isShowImage);
    }
  }
  /**
   * 是否展示label
   * @param isShowLabel
   * @param notNotify
   */
  public setShowLabel(isShowLabel, notNotify = false) {
    const old = this.isShowLabel;
    this.isShowLabel = isShowLabel;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, isShowLabel);
    }
  }
  /**
   * 是否展示label数组
   * @param isShowLabel
   * @param notNotify
   */
  public setShowLabels(isShowLabel, notNotify = false) {
    const old = this.isShowLabels;
    this.isShowLabels = isShowLabel;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, isShowLabel);
    }
  }

  /**
  * triangle, rectangle, ellipse 等
  * @param ctx
  */
  private drawShapeNode(ctx) {
    switch (this.shape) {
      case nodeShape.RECTANGLE:
        // eslint-disable-next-line max-len
        drawRect(ctx, this.location.x - this.size.width / 2, this.location.y - this.size.width / 2, this.size.width, this.size.height, this.color);
        break;
      case nodeShape.ROUNDED_RECTANGLE:
        this.drawForRoundRectangle(ctx);
        break;
      case nodeShape.POLYGON:
        this.drawForPolygon(ctx, this.location, 6,  this.getPolygonRadius(6), -Math.PI / 2);
        break;
      default:
        break;
    }
  }

  private getPolygonRadius(vertexes) {
    // 确保六边形的外接圆半径不超过矩形框的最小尺寸
    const minDimension = Math.min(this.size.width, this.size.height) / 2;
    const radian = (2 * Math.PI / vertexes) / 2;
    // 计算多边形半径，但不超过矩形框的最小尺寸
    const calculatedRadius = (this.size.height / 2) / Math.cos(radian);
    return Math.min(calculatedRadius, minDimension);
  }
  /**
 * 货值多边形
 * @param ctx
 * @param origin
 * @param vertexes
 * @param radius
 * @param startAngle
 */
  private drawForPolygon(ctx, origin, vertexes, radius, startAngle) {
    const points = [];
    for (let i = 0;i < vertexes;i++) {
      const angle = startAngle + i * 2 * Math.PI / vertexes;
      const x = origin.x + radius * Math.cos(angle);
      const y = origin.y + radius * Math.sin(angle);
      points.push([x, y]);
    }

    ctx.beginPath();
    ctx.strokeStyle = this.color;
    ctx.fillStyle = this.color;
    ctx.lineWidth = 1;
    for (let i = 0;i < points.length;i++) {
      if (i === 0) {
        ctx.moveTo(points[0][0], points[0][1]);
      } else {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      if (i === points.length - 1) {
        ctx.lineTo(points[0][0], points[0][1]);
      }
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  }

  private drawForRoundRectangle(ctx) {
    const nodeRect = this.getNodeRect();
    if (validateRect(nodeRect)) {
      const roundRect = new RoundRect();
      ctx.save();
      // 圆角矩形边框
      roundRect.buildRoundRectPath(ctx, nodeRect);
      ctx.fillStyle = '#FCE0E2';
      ctx.fill();
      if (this.color) {
        ctx.strokeStyle = this.color;
        ctx.stroke();
      }
      ctx.restore();
      if (validateRect(this.suffixBackgroundRect)) {
        const settings = this.nameSuffix || {};
        const backgroundColor = settings?.backgroundColor;
        const borderColor = settings?.borderColor;
        ctx.save();
        ctx.beginPath();
        roundRectPath(
          ctx,
          this.suffixBackgroundRect.x,
          this.suffixBackgroundRect.y,
          this.suffixBackgroundRect.width,
          this.suffixBackgroundRect.height,
          this.suffixBackgroundRect.height / 2,
        );
        ctx.closePath();
        if (backgroundColor) {
          ctx.fillStyle = backgroundColor;
          ctx.fill();
        }
        if (borderColor) {
          ctx.strokeStyle = borderColor;
          ctx.stroke();
        }
        ctx.restore();
      }
      if (this.textRender) {
        this.textRender.draw(ctx);
      }
      this.nameSuffixRender?.draw?.(ctx);
    }
  }

  public drawDefaultNode(ctx) {
    // 绘制默认的拓扑节点
    if (this.nodeImage && (this.isShowImage || (!this.isShowImage && this.selected))) {
      // 绘制边框
      const nodeColor = this.isHighLight ? this.color : this.grayColor;
      drawArc(
        ctx,
        this.location.x,
        this.location.y,
        this.size.height / 2,
        nodeColor,
        nodeColor,
        this.isHighLight ? Alpha.OPACITY : Alpha.ALPHA_LEVEL_1,
      );
      if (this.selected) {
        // eslint-disable-next-line max-len
        drawArc(ctx, this.location.x, this.location.y, this.size.height / 2 - (this.border + 3), this.fillColor, this.fillColor);
        // eslint-disable-next-line max-len
        this.background && drawArc(ctx, this.location.x, this.location.y, this.size.height / 2 - (this.border + 3), hex2Rgba(nodeColor, 0.3), hex2Rgba(nodeColor, 0.3));
      } else {
        // eslint-disable-next-line max-len
        drawArc(ctx, this.location.x, this.location.y, this.size.height / 2 - this.border, this.fillColor, this.fillColor);
        // eslint-disable-next-line max-len
        this.background && drawArc(
          ctx, this.location.x, this.location.y, this.size.height / 2 - this.border,
          hex2Rgba(nodeColor, 0.1), hex2Rgba(nodeColor, 0.1),
        );
      }

      // 绘制图片
      if (this.imageStyle === 'auto') {
        const imageSize = this.size.height * 0.4;
        this.nodeImage.draw(
          ctx,
          this.location.x - imageSize / 2,
          this.location.y - imageSize / 2,
          imageSize,
          imageSize,
          nodeColor,
          this.isHighLight ? Alpha.OPACITY : Alpha.ALPHA_LEVEL_1,
        );
      } else {
        this.nodeImage.draw(
          ctx,
          this.location.x - this.nodeImage.width / 2,
          this.location.y - this.nodeImage.height / 2,
          null,
          null,
          null,
          this.isHighLight ? Alpha.OPACITY : Alpha.ALPHA_LEVEL_1,
        );
      }
      // 绘制label
      this.drawLabel(ctx);
      this.drawFocus(ctx, nodeColor);
    } else {
      const nodeColor = this.isHighLight ? this.color : '#e7e7e7';
      drawArc(ctx, this.location.x, this.location.y, this.size.height / 2, '#888888', '#888888');
      if (this.selected) {
        drawArc(ctx, this.location.x, this.location.y, this.size.height / 2 - this.border * 2, nodeColor, nodeColor);
      } else {
        drawArc(ctx, this.location.x, this.location.y, this.size.height / 2 - this.border, nodeColor, nodeColor);
      }

      // 绘制label
      this.drawLabel(ctx);
    }
  }

  /**
 * 绘制方法
 * @param ctx
 * @returns
 */
  public draw(ctx) {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    const drawCustomNode = this.networkManager?.optionManager?.getFromOption?.('hooks.draw');
    if (drawCustomNode) {
      const drawSelectedCustomNode = this.networkManager?.optionManager?.getFromOption?.('hooks.drawSelected');
      if (drawSelectedCustomNode && this.selected) {
        drawSelectedCustomNode(ctx);
      } else {
        drawCustomNode(ctx);
      }
      return;
    }

    if (this.shape) {
      this.drawShapeNode(ctx);
      return;
    }

    if (this.data.content) {
      this.contentElement.draw(ctx);
    }  else {
      this.drawDefaultNode(ctx);
    }
    this.drawAttachments(ctx);
  }

  /**
   * 根据 layout 计算单个卫星的位置（对齐 v2 MR!407）。
   * 抽成独立方法后 drawAttachments 和 appendAttachment 都可以调用，
   * 保证新增 attachment 时 location 立刻可用，从而 getRectForDraw 能算出正确的 dirty rect。
   */
  private layoutAttachment(attachment): void {
    const nodeRect = this.getNodeRect();
    if (!validateRect(nodeRect)) {
      return;
    }
    const halfW = (attachment.size?.width || 16) / 2;
    const halfH = (attachment.size?.height || 16) / 2;
    // 四方位布局：为保持向后兼容，layout === 'left'（或缺省）沿用旧逻辑放在节点右侧
    switch (attachment.layout) {
      case 'right':
        // eslint-disable-next-line no-param-reassign
        attachment.location = {
          x: nodeRect.x - halfW * 2,
          y: nodeRect.y + nodeRect.height / 2 - halfH,
        };
        break;
      case 'top':
        // eslint-disable-next-line no-param-reassign
        attachment.location = {
          x: nodeRect.x + nodeRect.width / 2 - halfW,
          y: nodeRect.y - halfH * 2,
        };
        break;
      case 'bottom':
        // eslint-disable-next-line no-param-reassign
        attachment.location = {
          x: nodeRect.x + nodeRect.width / 2 - halfW,
          y: nodeRect.y + nodeRect.height,
        };
        break;
      case 'left':
      default:
        // eslint-disable-next-line no-param-reassign
        attachment.location = {
          x: nodeRect.x + nodeRect.width,
          y: nodeRect.y + nodeRect.height / 2 - halfH,
        };
    }
  }

  /**
   * 绘制节点的卫星
   */
  private drawAttachments(ctx) {
    const that = this;
    const nodeColor = this.isHighLight ? this.color : hex2Rgba(this.grayColor, 0.3);
    that.attachments.forEach((attachment) => {
      that.layoutAttachment(attachment);
      attachment.setColor(nodeColor);
      attachment.draw(ctx);
    });
    // 已经完成一次绘制，"待清理"的删除位置本轮已被 dirty region 覆盖并 clear，可以消费掉
    if (this.removedAttachmentRects.length) {
      this.removedAttachmentRects = [];
    }
  }
  /**
   * 绘制焦点样式
   */
  private drawFocus(ctx, nodeColor) {
    if (this.isFocus && this.isHighLight) {
      drawSectorExt(
        ctx,
        this.location.x,
        this.location.y,
        [this.size.height / 2, this.size.height / 2 + 4],
        0,
        2 * Math.PI,
        hex2Rgba(nodeColor,  0.3),
        false,
        0,
        nodeColor,
      );
      drawSectorExt(
        ctx,
        this.location.x,
        this.location.y,
        [this.size.height / 2 + 4, this.size.height / 2 + 8],
        0,
        2 * Math.PI,
        hex2Rgba(nodeColor,  0.1),
        false,
        0,
        nodeColor,
      );
    }
  }
  /**
   * 设置是否显示动画
   * @param show
   * @param notNotify
   */
  public showAnimation(show: boolean, notNotify = false) {
    const old = this.animation;
    this.animation = show;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, show);
    }
  }
  /**
   * 点是否在节点内
   * @param mousePoint
   * @returns
   */
  public isSelected(mousePoint) {
    const rect = this.getNodeRect();
    return isInRect(rect, mousePoint.x, mousePoint.y);
  }
  public setSelected(selected, notNotify = false) {
    const newValue = this.data?.selectable ? false : selected;
    const old = this.selected;
    this.selected = newValue;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, newValue);
    }
  }

  public getSelected() {
    return this.selected;
  }
  /**
   * 是否允许被选中
   * @returns
   */
  public isSelectable() {
    return this.data?.selectable !== false;
  }
  /**
 * 设置文本
 * @param label
 * @param notNotify
 */
  public setLabel(label, notNotify = false) {
    const old = this.label;
    this.label = label;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, label);
    }
  }
  /**
   * 设置边框
   * @param border
   * @param notNotify
   */
  public setBorder(border, notNotify = false) {
    const old = this.border;
    this.border = border;
    if (!notNotify) {
      this.dispatchIfPropertyChange(old, border);
    }
  }

  // 设置节点 hover 时的鼠标指针样式（对应 CSS cursor 取值，对齐 v2 MR!399）
  public setCursor(cursor: string | undefined) {
    this.cursor = cursor;
  }

  // 获取节点 hover 时的鼠标指针样式（对齐 v2 MR!399）
  public getCursor(): string | undefined {
    return this.cursor;
  }
  /**
   * 触发更新
   */
  public update() {
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this, isLocal: true });
  }

  /**
   * 获取节点的矩形范围
   * @returns
   */
  public getNodeRect() {
    if (this.contentElement) {
      const r = this.contentElement.getRect();
      if (validateRect(r)) {
        return r;
      }
    }
    if (this.location != null && this.size != null) {
      return {
        x: this.location.x - this.size.width / 2,
        y: this.location.y - this.size.height / 2,
        width: this.size.width,
        height: this.size.height,
      };
    }
  }
  /**
 * 获取矩形区域
 * @returns
 */
  public getRect() {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    return this.rect;
  }
  /**
 * 设置背景色
 * @param background
 */
  public setBackground(background: Background) {
    this.background = background;
  }
  /**
   * 获取动画的矩形范围
   * @returns
   */
  getAnimationRect() {
    let rect;
    if (this.animation === true) {
      const radius = (this.size.height / 2) * 1.2;

      rect = { x: this.location.x, y: this.location.y, width: 0, height: 0 };
      const padding = 2 * radius;
      rect = rectAddPaddings(rect, {
        paddingTop: padding,
        paddingBottom: padding,
        paddingLeft: padding,
        paddingRight: padding,
      });
    }
    return rect;
  }
  /**
 * 获取选中时的矩形区域
 * @returns
 */
  getFocusRect() {
    let rect;
    if (this.isFocus === true) {
      const  focusPadding = 10;
      rect = {
        x: this.location.x - this.size.width / 2 - focusPadding,
        y: this.location.y - this.size.height / 2 - focusPadding,
        width: this.size.width + focusPadding * 2,
        height: this.size.height + focusPadding * 2 };
    }
    return rect;
  }
  /**
 * 克隆节点
 * @returns
 */
  public getClone() {
    const node = new TopoNode(this.id, null);
    node.setColor(this.color);
    node.setBorder(1, true);
    node.setNetworkManager(this.networkManager);
    node.setName(this.name, true);
    node.setLabel(this.label, true);
    node.setData(this.data);
    // node.setIsFocus(this.isFocus);
    node.setShape(this.shape);
    node.setLocation({ ...this.location }, true);
    node.setShowImage(false, true);
    node.setBackground(this.background);
    node.setFillColor(this.fillColor);
    return node;
  }
  /**
 * 绘制动画
 * @param ctx
 * @param opacity
 */
  public drawAnimation(ctx, opacity = 0.1) {
    if (this.animation === true) {
      const center = { x: this.location.x, y: this.location.y };
      const r = (this.size.height / 2) * 1.2;
      if (checkPoint(center)) {
        ctx.save();
        ctx.lineWidth = (this.size.height / 2) * 0.4;
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(center.x, center.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  /**
   * 是否绘制动画
   * @returns
   */
  public isAnimation() {
    return this.animation === true;
  }
  /**
   * 清除矩形区域
   * @param ctx
   */
  public clearRect(ctx) {
    ctx.save();
    if (this.location != null && this.size != null) {
      ctx.clearRect(this.location.x, this.location.y, this.size.width, this.size.height);
    }

    ctx.restore();
  }
  /**
   * 销毁方法
   */
  public destroy() {
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'destroy', source: this, isLocal: true });
    this.unRegisterPropertyChangeListener();
    this.animationManager = null;
  }

  public getMeasureLabel() {
    return ellipsisText(this.label, `${14}px ${DEFAULT_FONT_FAMILY}`, this.maxLabelLen);
  }
  /**
 * 计算
 */
  public calculateSize() {
    this.setNeedRecalculate(false);
    let contentRect: Rect;
    if (this.data.content) {
      this.contentElement =  buildDomLikeLayout({
        config: this.data.content,
        parent: null,
        eventHandler: this.eventHandler,
        imageFetchCallback: () => {
          setTimeout(() => {
            this.setNeedRecalculate(true);
            this.eventHandler.dispatchPropertyChangeEvent({ source: this });
            // 对齐 v2 635b1d17：图片异步加载完成后节点实际宽高可能变化，
            // 需要联动刷新关联链路（visio/taxi 的拐点计算依赖节点实际宽高）。
            this.dispatchPropertyChange('nodesize');
          });
        },
      });
      const canvasSize = this.getProps([CANVAS_SIZE_STR]);
      const width = convertToNum(canvasSize?.width, 400);
      const height = convertToNum(canvasSize?.height, 400);
      let styleStatus = NodeStyleStatus.Normal;
      if (this.isHover()) {
        styleStatus = NodeStyleStatus.Hover;
      }
      // content 节点：选中态优先，避免选中样式被 hover 覆盖（对齐 v2 8d6317ac）
      if (this.selected) {
        styleStatus =  NodeStyleStatus.Selected;
      }

      this.contentElement?.calculateComputedStyle?.(styleStatus);
      this.contentElement.calculateLayout({
        x: this.location.x,
        y: this.location.y,
        width,
        height,
      });


      contentRect = this.contentElement.getRect();
      const cRect = createRectFromCenter(this.location, contentRect);
      if (validateRect(cRect)) {
        this.contentElement.calculateLayout({
          x: cRect.x,
          y: cRect.y,
          width,
          height,
        });
        contentRect = this.contentElement.getRect();
      }
    }
    this.calculateLabel();
    const nameSuffixRect = this.nameSuffixRender?.getRect?.();
    const textRect = this.textRender?.getRect?.();
    const nodeRect = this.getNodeRect();
    const animationRect = this.getAnimationRect();
    const focusRect = this.getFocusRect();
    let rect = mergeRect(textRect, rectAddPaddings(nodeRect, {
      paddingLeft: 1 + Math.abs(this.labelOffset.x),
      paddingRight: 1 + Math.abs(this.labelOffset.x),
      paddingTop: 1,
      paddingBottom: 1 + Math.abs(this.labelOffset.y),
    }));
    rect = mergeRect(rect, nameSuffixRect);
    rect = mergeRect(rect, animationRect);
    rect = mergeRect(rect, focusRect);
    rect = mergeRect(rect, this.suffixBackgroundRect);
    rect = mergeRect(rect, contentRect);
    if (this.tableRender) {
      const tableRenderRect = this.tableRender.getRect();
      rect = mergeRect(rect, tableRenderRect);
    }
    rect = rectAddPaddings(rect, this.width);
    this.rect = rect;
  }

  getRectForDraw(): Rect {
    let rect = mergeRect(super.getRectForDraw?.(), this.contentElement?.getRectForDraw?.());
    // 合并所有卫星矩形，保证 dirty region 覆盖到节点外侧的 attachment
    // 否则 Layer.drawInDirty 里的 clipDrawRect 会把节点外的卫星部分裁掉，
    // 导致改状态、增删卫星等场景下出现"半个图标"的残影（对齐 v2 MR!407）。
    if (this.attachments?.length) {
      for (let i = 0; i < this.attachments.length; i++) {
        const attachRect = this.attachments[i]?.getRect?.();
        if (attachRect) {
          rect = mergeRect(rect, attachRect);
        }
      }
    }
    // 合并"待清理"的已删除卫星旧位置：让本轮 dirty region 能覆盖到旧图标位置。
    // 绘制完成后由 drawAttachments 中的清空逻辑消费。
    if (this.removedAttachmentRects?.length) {
      for (let i = 0; i < this.removedAttachmentRects.length; i++) {
        rect = mergeRect(rect, this.removedAttachmentRects[i]);
      }
    }
    return rect;
  }

  /**
 * 设置label的偏移量
 * @param labelOffset x，y 可以为正，也可以为负
 */
  public setLabelOffset(labelOffset) {
    if (labelOffset?.x) {
      this.labelOffset.x = labelOffset.x;
    } else {
      this.labelOffset.x = 0;
    }
    if (labelOffset?.y) {
      this.labelOffset.y = labelOffset.y;
    } else {
      this.labelOffset.y = 0;
    }
  }

  public getConnectPoints(): PrimitivePoint[] | undefined {
    if (this.shape === nodeShape.ROUNDED_RECTANGLE) {
      const nodeRect = this.getNodeRect();
      if (validateRect(nodeRect)) {
        const center = getRectCenter(nodeRect);
        return [
          { x: nodeRect.x, y: center.y },
          { x: nodeRect.x + nodeRect.width, y: center.y },
        ];
      }
    }
    if (this.contentElement) {
      const rect = this.contentElement.getRect();
      if (validateRect(rect)) {
        const center = getRectCenter(rect);

        return [
          { x: center.x, y: rect.y },
          { x: rect.x + rect.width, y: center.y },
          { x: center.x, y: rect.y + rect.height },
          { x: rect.x, y: center.y },
        ];
      }
    }
  }

  private calucateRoundRectangeleText(nodeRect: Rect, font: string) {
    if (this.labelPosition === 'center') {
      const roundRect = new RoundRect();
      const align = { horizontal: 'middle', vertical: 'middle' };
      const usefulRect = roundRect.getUsefulRect(nodeRect, align);
      if (validateRect(usefulRect)) {
        let newUsefulRect = usefulRect;
        if (this.nameSuffix) {
          const nameSuffixIsString = isString(this.nameSuffix);
          const suffixFont = getByPath(this.nameSuffix, ['textStyle', 'font'], font);
          const suffixFontColor = getByPath(this.nameSuffix, ['textStyle', 'color'], this.labelStyle?.color);
          let nameSuffixSize;
          let nameSuffixText = this.nameSuffix;
          if (!nameSuffixIsString) {
            nameSuffixText = this.nameSuffix.text;
            nameSuffixSize = roundRect.getSuffixSize(nameSuffixText, suffixFont);
          } else {
            nameSuffixSize = getTextSize(nameSuffixText, suffixFont);
          }
          let suffixRect;
          if (nameSuffixSize.height > 0) {
            const nameSuffixLTPos = calculatePosition(
              usefulRect, nameSuffixSize,
              { horizontal: 'right', vertical: 'middle' },
              { horizontal: 'middle', vertical: 'middle' },
            );
            suffixRect = {
              x: nameSuffixLTPos.x,
              y: nameSuffixLTPos.y,
              width: nameSuffixSize.width,
              height: nameSuffixSize.height,
            };
            if (!nameSuffixIsString) {
              this.suffixBackgroundRect = suffixRect;
            }
            this.nameSuffixRender = new RotateTextRender(nameSuffixText, suffixFont, suffixFontColor);
            const rectCenter = getRectCenter(suffixRect);
            this.nameSuffixRender.setPosition(rectCenter.x, rectCenter.y, 'center', 'middle');
          }
          const hasUsedWidth = getMax(suffixRect?.width, 0);
          const labelWidth = usefulRect.width - hasUsedWidth;
          newUsefulRect = {
            x: usefulRect.x,
            y: usefulRect.y,
            height: usefulRect.height,
            width: labelWidth,
          };
        }
        const newText = ellipsisText(this.label, font, newUsefulRect.width);
        const textRender = new RotateTextRender();
        textRender.setText(newText);
        const center = getRectCenter(newUsefulRect);
        textRender.setPosition(center.x, center.y, 'center', 'middle');
        return textRender;
      }
      return;
    }
  }

  /**
 * 获取文本渲染单元
 * @returns
 */
  public getLabelTextRender() {
    return this.textRender;
  }
  /**
 * 计算label
 * @returns
 */
  public calculateLabel() {
    this.suffixBackgroundRect = null;
    const { color = '#000', fontSize = 12 } = this.labelStyle || {};
    const font = `${fontSize}px ${DEFAULT_FONT_FAMILY}`;
    const nodeRect = this.getNodeRect();
    if (this.shape === nodeShape.ROUNDED_RECTANGLE) {
      this.textRender = this.calucateRoundRectangeleText(nodeRect, font);
      this.textRender?.setColor(color);
      return;
    }
    this.tableRender = null;
    this.textRender = null;
    let tableRender: TableRender;
    if (this.labels) {
      const arrays: MultiRotateTextRenderDataPropsBasicType[][] = normalUserParam(this.labels);
      if (arrays.length > 0) {
        if (this.isShowLabel) {
          tableRender = tableRender || new TableRender();
          const labelRender = new RotateTextRender(this.label);
          // fix me,有重复代码
          labelRender.setColor(color);
          labelRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
          if (this.selected) {
            labelRender.setText(this.label);
            labelRender.setFont(`normal bold ${font}`);
          } else {
            labelRender.setFont(font);
            labelRender.setText(this.getMeasureLabel());
          }
          const labelLayoutRender = new LayoutRenderItem();
          labelLayoutRender.add(new WrapperRotateRenderForBasicRender(labelRender));
          const trItem = new TRRenderItem();
          trItem.add(labelLayoutRender);
          tableRender.add(trItem);
        }
        if (this.isShowLabels !== false) {
          quicklyForEach(arrays, (array: MultiRotateTextRenderDataPropsBasicType[]) => {
            let span: LayoutRenderItem;
            quicklyForEach(array, (labelObject: MultiRotateTextRenderDataPropsBasicType) => {
              const renderProps = labelObject?.renderProps;
              if (isString(renderProps?.text)) {
                const fontProperty = new FontProperty();
                fontProperty.setMap(labelObject?.renderProps?.textStyle);
                if (!span) {
                  span = new LayoutRenderItem();
                }
                const labelColor = renderProps.color ?? renderProps.textStyle?.color ?? color;
                const textRender = new RotateTextRender(renderProps.text, fontProperty.toString(), labelColor);
                textRender.setOnClick(labelObject?.userData?.onClick);
                textRender.setAdditionalData(labelObject?.userData);
                textRender.setBackgroundColor(renderProps.background?.color);
                textRender.setBackgroundOpacity(renderProps.background?.opacity);
                const textWrap = new WrapperRotateRenderForBasicRender(textRender);
                span.add(textWrap);
              }
            });
            if (span) {
              const tr = new TRRenderItem();
              tr.add(span);
              if (span.getChildren().length === 1) {
                span.setOriginWidth('100%');
              }
              tableRender = tableRender || new TableRender();
              tableRender.add(tr);
              span = null;
            }
          });
        }
      }
      if (tableRender) {
        const tableTopCenter = { x: this.location.x, y: this.location.y + this.size.height / 2 + this.labelOffset.y };
        const size = tableRender.getSize();
        const middleAlign = { horizontal: 'middle', vertical: 'top' };
        const tempPos = calculatePosition({ ...tableTopCenter, width: 0, height: 0 }, size, middleAlign, middleAlign);
        tableRender.setWidth(size.width);
        tableRender.setPosition(tempPos.x, tempPos.y);
        tableRender.calculateLayout();
        this.tableRender = tableRender;
      }
    }
    this.textRender = this.textRender || new RotateTextRender();
    const centerTextRender = this.textRender;
    centerTextRender.setColor(color);
    centerTextRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
    // fix me,有重复代码
    if (this.selected) {
      centerTextRender.setText(this.label);
      centerTextRender.setFont(`normal bold ${font}`);
    } else {
      centerTextRender.setFont(font);
      centerTextRender.setText(this.getMeasureLabel());
    }
    centerTextRender.calculateSize();
    centerTextRender.setPosition(this.location.x + this.labelOffset.x, this.location.y + this.labelOffset.y + this.size.height / 2 + 10, 'middle', 'middle');
  }
  /**
   * 绘制label
   * @param ctx
   * @returns
   */
  drawLabel(ctx) {
    if (this.tableRender) {
      this.tableRender.draw(ctx);
      return;
    }
    if (this.isShowLabel !== false && this.textRender) {
      ctx.save();
      // ctx.globalAlpha = this.isHighLight ? Alpha.OPACITY : Alpha.ALPHA_LEVEL_1;
      this.textRender.draw(ctx);
      ctx.restore();
    }
  }


  public setHover(flag: boolean, notFire?: boolean) {
    if (this.hover !== flag) {
      const oldValue = this.hover;
      this.hover = flag;
      if (!notFire) {
        this.dispatchIfPropertyChange(oldValue, flag);
      }
    }
  }

  public isHover() {
    return this.hover;
  }
  /**
   * 高亮
   * @param isHighLight
   */
  public highlight(v, notFire) {
    if (this.isHighLight !== v) {
      this.isHighLight = v;
      this.setLevel(!v ? 1 : -1);
      if (!notFire) {
        this.dispatchPropertyChange('color');
      } else {
        this.setNeedRecalculate(false);
      }
    }
  }
  public downplay() {
    if (!this.isHighLight) {
      this.isHighLight = true;
      this.dispatchPropertyChange('color');
    }
  }
  /**
 * 发送属性变化事件
 * @param type
 */
  public dispatchPropertyChange(type: string) {
    this.setNeedRecalculate(true);
    this.eventHandler.dispatchPropertyChangeEvent({ source: this, type });
    // 对齐 v2 b0751c94：location / nodesize 变化都需要联动刷新关联链路
    // （visio/taxi 的拐点计算依赖节点位置与实际宽高；初始加载图片异步完成后 nodesize 变化必须触发链路重算）
    if (type === 'location' || type === 'nodesize') {
      const bundLinks = this.getBundleLinks();
      bundLinks.forEach((id) => {
        const ele: BasicRenderItem = this.networkManager.getElementById(id);
        if (ele) {
          ele.setNeedRecalculate(true);
          this.eventHandler.dispatchPropertyChangeEvent({ source: ele, type: 'color' });
        }
      });
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public propertyChangeListener(...args) {

  }
  /**
   * 注册属性变更监听
   */
  public registerPropertyChangeListener() {
    if (this.eventHandler) {
      this.eventHandler.registerListener(PROPERTY_CHANGE, this.propertyChangeListener);
    }
  }
  /**
   * 清除属性变化监听
   */
  public unRegisterPropertyChangeListener() {
    if (this.eventHandler) {
      this.eventHandler.unRegisterListener(PROPERTY_CHANGE, this.propertyChangeListener);
    }
  }
  public beforeAdd() {
  }
  isClickForCustom = (param: any = {}) => {
    if (this.tableRender) {
      const someChild = this.tableRender.getClickChild(param);
      if (someChild) {
        return true;
      }
    }
    return false;
  };
  onClickForCustom = (param: any) => {
    if (this.tableRender) {
      const someChild = this.tableRender.getClickChild(param);
      if (someChild) {
        someChild.onClick?.(param);
      }
    }
  };
  public setAnimationManager(manager: AnimationManager) {
    this.animationManager = manager;
  }
  public getAnimationManager() {
    return this.animationManager;
  }
}

class RoundRect {
  isWithoutCircle(rect) {
    if (rect.width / rect.height < 2) {
      return true;
    }
    return false;
  }
  getUsefulSize(rect) {
    if (this.isWithoutCircle(rect)) {
      return { height: rect.height, width: rect.width / 2 };
    }
    return { height: rect.height, width: rect.width - rect.height };
  }

  getUsefulRect(rect, align: { horizontal: string; vertical: string }) {
    const size = this.getUsefulSize(rect);
    const r = calculatePosition(rect, size, align, align);
    return { x: r.x, y: r.y, width: size.width, height: size.height };
  }

  getSuffixSize(name: string, fontStyle) {
    const { width = 0, height = 0 } = getTextSize(name, fontStyle);
    const paddingLeftRight = 8;
    const rectWidth = getMin(width, height);
    const radius = Math.sqrt(height * height + rectWidth * rectWidth) / 2;

    const outerRectSize = { width: getMax(2 * radius, width) + paddingLeftRight, height: (2 * radius) };
    return outerRectSize;
  }

  buildRoundRectPath(ctx: CanvasRenderingContext2D, rect) {
    // fix me;
    const usefulSize = this.getUsefulSize(rect);
    if (this.isWithoutCircle(rect)) {
      const align = { horizontal: 'middle', vertical: 'middle' };
      const pos = calculatePosition(rect, usefulSize, align, align);
      const leftCurve: Curve = {
        curveStart: { x: pos.x, y: pos.y },
        curveEnd: { x: pos.x, y: pos.y + rect.height },
        controlPoints: [
          { x: rect.x, y: rect.y },
          { x: rect.x, y: rect.y + rect.height },
        ],
      };
      const rightCurve: Curve = {
        curveStart: { x: pos.x + usefulSize.width, y: pos.y + rect.height },
        curveEnd: { x: pos.x + usefulSize.width, y: pos.y },
        controlPoints: [
          { x: rect.x + rect.width, y: rect.y + rect.height },
          { x: rect.x + rect.width, y: rect.y },
        ],
      };
      ctx.beginPath();
      ctx.moveTo(leftCurve.curveStart.x, leftCurve.curveStart.y);
      bezierCurvePath(ctx, leftCurve);
      ctx.lineTo(rightCurve.curveStart.x, rightCurve.curveStart.y);
      bezierCurvePath(ctx, rightCurve);
      ctx.closePath();
    } else {
      roundRectPath(ctx, rect.x, rect.y, rect.width, rect.height, rect.height / 2);
    }
  }
}

function bezierCurvePath(ctx: CanvasRenderingContext2D, curve: Curve) {
  ctx.bezierCurveTo(
    curve.controlPoints[0].x, curve.controlPoints[0].y,
    curve.controlPoints[1].x, curve.controlPoints[1].y,
    curve.curveEnd.x, curve.curveEnd.y,
  );
}


