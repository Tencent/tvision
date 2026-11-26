import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { calculateRect, drawLine, getCtx, isInRect, mergeRect, rectAddPaddings, validateRect } from '../../utils/drawUtil';
import { containStroke } from './TopoUtils';
import { Alpha, DEFAULT_LINE_APPEND_WIDTH } from './TopoCommon';
import { CANVAS_SIZE_STR, DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { distance, getVectorRealAngle, scale, vectorAdd, vectorSub } from '../../utils/vectorUtil';
import NetworkManager from './NetworkManager';
import { TextStyle } from '../../utils/FontProperty';
import { checkPoint, convertPercent, convertToNum, equal, getByPath, isNum, isPercent, modifyColorAlpha } from '../../utils/commonUtil';
import {
  buildCurveLine,
  buildDoubleCurveLine,
  buildTreeRelationLink,
  Curve,
  CurveLine,
  CurveLineBase,
  DoubleCurveLine,
  getCurveRect,
  SimpleLink,
  TreeRelationLink,
} from './BundleLink';
import TopoNode from './TopoNode';
import RotateTextRender from '../../render/rotateTextRender';
import PrimitivePoint from '../../interface/PrimitivePoint';
import Rect from '../../interface/Rect';
import EventHandler from '../../event/EventHandler';
import { AnimationCore } from '../../animation/animation';
import TaxiLink from './TaxiLink';
import { VirtualFlexLayout } from '../../render/FlexLayout';
import { AnimationManager } from '../../animation/animationManager';

const curveLineGap = 20;

let offlineCanvas;

export default class TopoLink extends Pipeline implements ElementUI {
  public fromId = '';
  public toId = '';
  // from节点
  public fromNode: any = {};
  // to节点
  public toNode: any = {};
  // 是否后展示箭头
  public showArrow = true;
  public eventHandler: EventHandler;
  // 样式map
  public styles: Record<string, any> = {};
  // 是否高亮
  public isHighLight = true;
  // 文本
  public label = '';
  public contentElement: VirtualFlexLayout;
  // 线宽
  width = 2;
  public animationManager: AnimationManager;
  private networkManager: NetworkManager;
  private rotate = false;
  // 是否选中
  private selected = false;
  // 是否展示label
  private isShowLabel = true;
  private attachments = [];
  private attachmentImageMap = {};
  private data = { selectable: true, grabbable: true } as any;
  // 曲线
  private curveLine: CurveLineBase;
  // 回环链路
  private loopLink: LoopLink;
  private simpleLine: PrimitivePoint[];
  // 是否显示虚线
  private lineDash = null;
  // 文本渲染单元
  private textRender: RotateTextRender;

  // 虚拟 from 节点：分组折叠时缓存链路原始的 from 节点（折叠把 fromNode 换成分组节点，
  // 展开时用它恢复）（对齐 v2 21443fbd「拓扑分组展开折叠」）
  private virtualFromNode: any = {};
  // 虚拟 to 节点：同上（v2 原文此字段名即为 virtuaToNode，保持一致避免后续同步对不上）
  private virtuaToNode: any = {};
  // 箭头参数
  private arrowParam: { arrowHead: PrimitivePoint, arrowDirection: PrimitivePoint };
  private lineDashOffset = 0;
  private animationCore: AnimationCore = null;
  private selectedColor;
  // 链路文本样式（对齐 v2 68662598「支持定制label的样式」）
  private labelStyle: TextStyle;
  public constructor(id, eventHandler) {
    super();
    this.eventHandler = eventHandler;
    // 链路的默认颜色
    this.color = '#529DFF';
    this.selectedColor = '#529DFF';
    this.setId(id);
    this.attachments = [];
  }

  public ignoreCanvasSizeChange(): boolean {
    return true;
  }

  public setNetworkManager(networkManager: NetworkManager) {
    this.networkManager = networkManager;
  }

  // 设置链路的 label 样式（主题 link.textStyle，对齐 v2 68662598）
  public setLabelStyle(labelStyle) {
    this.labelStyle = labelStyle;
  }

  public setFromId(fromId) {
    this.fromId = fromId;
  }
  public getSelected() {
    return this.selected;
  }
  /**
   * 设置文本
   * @param label
   */
  public setLabel(label) {
    this.label = label;
  }
  /**
   * 设置是否展示文本
   * @param isShowLabel
   */
  public setShowLabel(isShowLabel) {
    this.isShowLabel = isShowLabel;
  }
  public setData(data) {
    this.data = data;
  }
  public getData() {
    return this.data;
  }
  public setToId(toId) {
    this.toId = toId;
  }

  /**
   * 设置虚拟 from 节点（分组折叠时缓存原始 from 节点，对齐 v2 21443fbd）
   * @param virtualFromNode 虚拟 from 节点
   */
  public setVirtualFromNode(virtualFromNode: any) {
    this.virtualFromNode = virtualFromNode;
  }

  /**
   * 获取虚拟 from 节点
   * @returns 虚拟 from 节点
   */
  public getVirtualFromNode() {
    return this.virtualFromNode;
  }

  /**
   * 设置虚拟 to 节点
   * @param virtuaToNode 虚拟 to 节点
   */
  public setVirtualToNode(virtuaToNode: any) {
    this.virtuaToNode = virtuaToNode;
  }

  /**
   * 获取虚拟 to 节点
   * @returns 虚拟 to 节点
   */
  public getVirtualToNode() {
    return this.virtuaToNode;
  }
  /**
   * 设置from节点
   * @param fromNode
   */
  public setFromNode(fromNode) {
    this.fromNode = fromNode;
  }
  /**
   * 设置to节点
   * @param toNode
   */
  public setToNode(toNode) {
    this.toNode = toNode;
  }
  /**
   * 设置颜色
   * @param color
   */
  public setColor(color) {
    this.color = color;
    this.selectedColor = modifyColorAlpha(color);
  }
  /**
   * 设置是否展示箭头
   * @param showArrow
   */
  public setShowArraw(showArrow) {
    this.showArrow = showArrow;
  }
  /**
   * 设置样式配置
   * @param key
   * @param value
   */
  public setStyle(key, value) {
    this.styles[key] = value;
  }

  public addAttachments(attachments) {
    this.attachments = attachments;
  }

  public getAttachments() {
    return this.attachments;
  }

  public setLabelRotate(show: boolean) {
    this.rotate = show;
  }
  /**
 * 触发更新
 */
  public update() {
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this, isLocal: true });
  }
  getRectForDraw(): Rect {
    return  mergeRect(super.getRectForDraw?.(), this.contentElement?.getRectForDraw?.());
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }
    // fix me
    let rect;
    if (this.curveLine) {
      rect = mergeRect(rect, this.curveLine.getRect());
    } else if (this.loopLink) {
      rect = mergeRect(this.loopLink.getRect(), rect);
    } else {
      const { fromPoint, toPoint } = this.getRealLinkPoint();
      rect = calculateRect([toPoint, fromPoint]);
    }

    if (validateRect(rect)) {
      const arrowSize = convertToNum(this.getArrowSize(), 0);
      const paddings = {
        paddingTop: arrowSize,
        paddingBottom: arrowSize,
        paddingLeft: arrowSize,
        paddingRight: arrowSize,
      };
      rect = rectAddPaddings(rect, paddings);
    }

    if (this.textRender) {
      const textRect = this.textRender.getRect();
      if (validateRect(textRect)) {
        rect = mergeRect(rect, textRect);
      }
    }
    if (this.contentElement) {
      const cRect = this.contentElement.getRect();
      rect = mergeRect(rect, cRect);
    }
    return rect;
  }
  /**
   * 是否被选中
   * @param mousePoint
   * @returns
   */
  public isSelected(mousePoint) {
    let isSelected = false;
    const linkSettings = this.getLinkSettings();
    const lineAppendWidth = linkSettings?.lineAppendWidth ?? DEFAULT_LINE_APPEND_WIDTH;
    const hitWidth = (this.width || 0) + lineAppendWidth;
    if (this.fromNode.id !== this.toNode.id) {
      const curveLine = this.curveLine;
      if (curveLine) {
        if (!(offlineCanvas instanceof HTMLCanvasElement)) {
          // 缓存离线canvas
          offlineCanvas = document.createElement('canvas');
        }
        const flag = curveLine.isIntersect(mousePoint, offlineCanvas, hitWidth);
        if (flag) {
          return flag;
        }
      }
      if (this.contentElement) {
        const contentRect = this.contentElement.getRect();
        if (validateRect(contentRect)) {
          const flag = isInRect(contentRect, mousePoint.x, mousePoint.y);
          if (flag) {
            return true;
          }
        }
      }
      const points = this.getLinkPoints();
      let previousPoint;
      points.forEach((point) => {
        if (!previousPoint) {
          previousPoint = point;
        } else {
          if (!isSelected) {
            isSelected = containStroke(
              previousPoint.x,
              previousPoint.y,
              point.x,
              point.y,
              hitWidth,
              mousePoint.x,
              mousePoint.y,
            );
          }
        }
        previousPoint = point;
      });
    } else {
      return this.isPointInPathLink(mousePoint, 'loop', hitWidth);
    }
    return isSelected;
  }

  /**
   * 设置是否选中的状态
   * @param selected
   * @returns
   */
  public setSelected(selected) {
    // 不可点击的链路不允许进入选中态（对齐 v2 b384f0cf「修复拓扑图link不可点击属性失效问题」）。
    // 此前 selectable: false 只挡了 ClickHandler 里的 lineClick 事件（isSelectable() 门禁）
    // 和 hover 手型光标（TooltipHandler），setSelected 仍会把链路置为选中高亮，
    // 「不可点击」属性对选中态失效。这里直接早退，选中态与事件/光标的行为保持一致。
    // 注：TopoNode.setSelected 没有这个守卫 —— v2 的修复只改了 link（节点未改），保持一致。
    if (this.data?.selectable === false) {
      return;
    }
    const newValue = this.data?.selectable ? false : selected;
    const old = this.selected;
    this.selected = newValue;
    this.dispatchIfPropertyChange(old, newValue);
  }
  /**
 * 是否是选中状态
 * @returns
 */
  public isSelectable() {
    return this.data?.selectable !== false;
  }
  /**
   * 获取链路的link
   * @returns
   */
  private getLinkPoints() {
    const { fromPoint, toPoint } = this.getRealLinkPoint();
    return [fromPoint, toPoint];
  }
  /**
  * 克隆链路
  * @returns
  */
  public getClone() {
    const link = new TopoLink(this.id, null);
    link.setFromId(this.fromId);
    link.setToId(this.toId);
    link.setFromNode(this.fromNode.getClone());
    link.setToNode(this.toNode.getClone());
    return link;
  }
  /**
 * 绘制箭头
 * @param ctx
 * @param x
 * @param y
 * @param radians
 */
  public drawArrowhead(ctx, x, y, radians) {
    ctx.save();
    ctx.beginPath();
    ctx.translate(x, y);
    ctx.rotate(radians);
    ctx.strokeStyle = (this.selected || this.isAnimation()) ? this.selectedColor : this.color;
    ctx.moveTo(0, 0);
    ctx.lineTo(-(this.width + 4), this.width + 3);
    ctx.lineTo(-(this.width + 4), -(this.width + 3));
    ctx.closePath();
    ctx.restore();
    ctx.fillStyle =  (this.selected || this.isAnimation()) ? this.selectedColor : this.color;
    ctx.fill();
  }

  /**
   * 是否曲线
   * @returns
   */
  public isCurve() {
    // 是否曲线
    return false && true;
  }
  /**
 * 获取弧度的偏移
 * @param distanceBetweenPoints
 * @returns
 */
  private getCurveGap(distanceBetweenPoints) {
    const linkSettings = this.networkManager?.getLinkSettings?.();
    const percent = getByPath(linkSettings, ['curve', 'offset', 'percent']);
    const maxValue = getByPath(linkSettings, ['curve', 'offset', 'max']);
    const value = getByPath(linkSettings, ['curve', 'offset', 'value']);
    let gap = 0;
    if (isPercent(percent) && distanceBetweenPoints > 0) {
      gap = convertPercent(distanceBetweenPoints, percent);
    } else if (isNum(value) && gap > 0) {
      gap = value;
    }
    if (maxValue < gap && maxValue >= 0) {
      gap = maxValue;
    }
    return gap;
  }
  /**
 * 从配置中获取线的方向
 * @returns
 */
  private getDirectionFromSetting() {
    const settings = this.getLinkSettings();
    const direction = getByPath(settings, ['curve', 'direction']);
    return direction;
  }

  private getLinkSettings(): any {
    const settings = this.networkManager?.getLinkSettings?.() || {};
    return settings;
  }

  public calculateSize(): void {
    this.setNeedRecalculate(false);
    const edgeType = this.styles.edgeType;
    this.loopLink = null;
    this.curveLine = null;
    this.textRender = null;
    this.contentElement = null;
    switch (edgeType) {
      default:
        // 计算两点之间的弧度
        const font = this.selected ? `normal bold ${12}px ${DEFAULT_FONT_FAMILY}` : `${12}px ${DEFAULT_FONT_FAMILY}`;
        if (this.fromNode.id !== this.toNode.id) {
          const { toPoint } = this.getRealLinkPoint();
          const curveLine = this.createCurveLine();
          const toCenter = this.toNode.location;
          const v = vectorSub(toCenter, toPoint);
          this.curveLine = curveLine;
          this.textRender = curveLine.buildTextRender(this.label, font);
          this.arrowParam = curveLine.getArrow(toPoint, v);
          const canvasSize = this.getProps([CANVAS_SIZE_STR]);
          const width = convertToNum(canvasSize?.width, 400);
          const height = convertToNum(canvasSize?.height, 400);
          if (this.data.content) {
            this.contentElement = curveLine.buildLinkContent(
              this.data.content,
              { width, height },
              this.selected,
              this.isHover(),
            );
          }
        } else {
          this.loopLink = this.buildLoopLink();
          this.textRender = this.loopLink.buildTextRender(this.label, font);
          this.arrowParam = this.loopLink.getArrow();
        }
        break;
    }
  }

  /**
   * 创建直角链路
   * @returns
   */
  buildVisioLink() {
    const rankdir = this.networkManager?.layoutManager?.rankdir;
    const taxiLink = new TaxiLink(this);
    taxiLink.setFromNode(this.fromNode);
    taxiLink.setToNode(this.toNode);
    taxiLink.setLineDash(this.lineDash);
    taxiLink.setSelect(this.selected);
    taxiLink.setRankdir(rankdir);
    taxiLink.setColor(this.color);
    taxiLink.setWidth(this.width);
    // 对齐 v2 383dcaa2：把 curveStyle（'visio'|'taxi'）与 cornerRadius 一并透传，
    // TaxiLink 内部据此决定是否使用二次贝塞尔圆角、以及 visio 场景下的端口分散/重叠避让。
    taxiLink.setCurveStyle(this.styles.edgeType);
    taxiLink.setCornerRadius(convertToNum(this.styles.cornerRadius, 0));
    return taxiLink;
  }

  /**
   * 创建回环链路
   * @returns
   */
  buildLoopLink() {
    const loopLink = new LoopLink();
    loopLink.setFromNode(this.fromNode);
    loopLink.setToNode(this.toNode);
    loopLink.setWidth(this.width);
    loopLink.setColor(this.color);
    loopLink.setSelect(this.selected);
    loopLink.calculateSize();
    return loopLink;
  }
  /**
 * 创建曲线
 * @returns
 */
  public createCurveLine(): CurveLine | DoubleCurveLine | TreeRelationLink | SimpleLink {
    const map = this.networkManager?.linkMap;
    const direction = this.getDirectionFromSetting();
    const { fromPoint, toPoint } = this.getRealLinkPoint();
    if (!fromPoint || !toPoint) {
      return null;
    }
    const [bigNode, smallNode, bigPoint, smallPoint] = this.nodeOrder(this.fromNode, this.toNode, fromPoint, toPoint);
    const array: string[] = getByPath(map, [bigNode.id, smallNode.id], []);
    const index = array.indexOf(this.id);
    const isInBundle = array.length > 1 && index >= 0;
    let curveLine;
    const toRadius = this.toNode.size.width / 2;
    const toCenter = this.toNode.location;
    const vec = vectorSub(toPoint, toCenter);
    const hVector = { x: 1, y: 0 };
    const realAngle = getVectorRealAngle(vec, hVector);
    const pointInCircle = getCirclePoint(realAngle, toCenter, toRadius + this.getArrowSize());
    // 计算两点之间的弧度
    if (this.fromNode.id !== this.toNode.id) {
      if (isInBundle) {
        const dbCurveLine = buildDoubleCurveLine(bigPoint, smallPoint, array.length, index, curveLineGap, this);
        if (bigNode !== this.fromNode) {
          dbCurveLine.setInverse(true);
        }
        curveLine = dbCurveLine;
      } else if (direction) {
        const type = getByPath(this.getLinkSettings(), ['curve', 'type']);
        curveLine = buildTreeRelationLink(fromPoint, pointInCircle, direction, type, this);
      } else if (this.isCurve()) {
        const gap = this.getCurveGap(distance(fromPoint, pointInCircle));
        if (gap > 0) {
          curveLine = buildCurveLine(fromPoint, pointInCircle, gap, this);
        }
      } else if (['taxi', 'visio'].indexOf(this.styles.edgeType) >= 0) {
        curveLine = this.buildVisioLink();
      } else {
        curveLine = new SimpleLink(fromPoint, toPoint, this.data, this);
      }
    }
    return curveLine;
  }
  /**
 * 获取箭头尺寸
 * @returns
 */
  getArrowSize() {
    if (this.showArrow) {
      return convertToNum(this.width, 0) + 4;
    }
    return 0;
  }
  /**
 * 绘制箭头
 * @param ctx
 * @param arrowHead
 * @param directionVector
 */
  public drawLinkArrow(ctx, arrowHead: PrimitivePoint, directionVector: PrimitivePoint) {
    if (checkPoint(arrowHead) && checkPoint(directionVector)) {
      const horizontal = { x: 1, y: 0 };
      // 和x方向的夹角
      const angle = getVectorRealAngle(directionVector, horizontal);
      this.drawArrowhead(ctx, arrowHead.x, arrowHead.y, angle);
    }
  }
  /**
   * 销毁方法
   */
  public destroy() {
    this.animationCore?.stop?.();
    this.animationCore = null;
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'destroy', source: this, isLocal: true });
  }
  /**
 * 调整节点顺序
 * @param fromNode
 * @param toNode
 * @param anyFrom
 * @param anyTo
 * @returns
 */
  private nodeOrder(fromNode: TopoNode, toNode: TopoNode, anyFrom?: any, anyTo?: any) {
    return fromNode.id > toNode.id ? [fromNode, toNode, anyFrom, anyTo] : [toNode, fromNode, anyTo, anyFrom];
  }
  /**
  * 获取链路的中心
  * @returns
  */
  public getLinkLineCenter() {
    const { fromPoint, toPoint } = this.getRealLinkPoint();
    return scale(vectorAdd(fromPoint, toPoint), 0.5);
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    const edgeType = this.styles.edgeType;

    if (this.isNeedRecalculate()) {
      this.calculateSize();
    }

    // hoverToggle.dotted 配置 hover 蚂蚁线样式，缺省 [10, 5]（对齐 v2 0ddf8739）
    let hoverLineDash;
    if (this.isAnimation()) {
      const dotted = this.networkManager?.optionManager.getFromOption('hoverToggle')?.dotted;
      hoverLineDash = dotted ? dotted : [10, 5];
    } else {
      hoverLineDash = this.lineDash;
    }

    switch (edgeType) {
      case 'bezier':
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(this.fromNode.location.x, this.fromNode.location.y);
        // FIXME 暂时还没有实现二次贝塞尔曲线的样式
        ctx.quadraticCurveTo(
          (this.fromNode.location.x + this.toNode.location.x) / 2,
          (this.fromNode.location.y + this.toNode.location.y) / 2,
          this.toNode.location.x,
          this.toNode.location.y,
        );
        ctx.stroke();
        ctx.restore();
        break;
      default:
        // 计算两点之间的弧度
        if (this.fromNode.id !== this.toNode.id) {
          const { fromPoint, toPoint } = this.getRealLinkPoint();
          if (this.isHighLight) {
            ctx.globalAlpha = Alpha.OPACITY;
          } else {
            ctx.globalAlpha = Alpha.ALPHA_LEVEL_1;
          }
          const curveLine = this.curveLine;

          // 有箭头时按箭头方向修正蚂蚁线动画的流向（对齐 v2 d98c1f60）
          if (this.arrowParam) {
            const { y, x } = this.arrowParam.arrowDirection;
            const angle = Math.atan2(y, x);
            this.lineDashOffset = Math.abs(this.lineDashOffset) * (angle > 0 ? -1 : 1);
          }

          if (curveLine) {
            // 方向判定已下沉到曲线类内部（对齐 v2 365428bb feat: 优化链路动画的方向）：
            // 这里只传箭头位置，由 CurveLineBase.drawLine 结合 getFromToPoint 决定 offset 正负
            curveLine.drawLine(ctx, {
              color: (this.selected || this.isAnimation()) ? this.selectedColor : this.color,
              // 蚂蚁动画（hover 链路）时线粗 +1px（对齐 v2 285a2c91「hover线段时，线粗增加1px」）
              lineWidth: this.width + (this.selected ? 2 : 0) + (this.isAnimation() ? 1 : 0),
              lineDash: hoverLineDash,
              lineDashOffset: this.lineDashOffset,
              arrowHeadPoint: this.arrowParam?.arrowHead,
            });
          } else {
            drawLine(
              ctx, toPoint,
              fromPoint, (this.selected || this.isAnimation())
                ? this.selectedColor : this.color,
              // 蚂蚁动画（hover 链路）时线粗 +1px（对齐 v2 285a2c91，与上面曲线分支一致）
              (this.width || 2) + (this.selected ? 2 : 0) + (this.isAnimation() ? 1 : 0),
              hoverLineDash, this.lineDashOffset,
            );
          }
          ctx.globalAlpha = 1;
          this.drawAttachments(ctx);
        } else {
          if (this.loopLink) {
            this.loopLink.draw(ctx);
          }
        }
        if (this.arrowParam && this.showArrow) {
          this.drawLinkArrow(ctx, this.arrowParam?.arrowHead, this.arrowParam?.arrowDirection);
        }

        this.drawLabel(ctx);
        break;
    }
    if (this.contentElement) {
      this.contentElement.draw(ctx);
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
  public highlight(isHighLight, notFire) {
    if (this.isHighLight !== isHighLight) {
      this.isHighLight = isHighLight;
      this.setLevel(isHighLight ? 1 : -1);
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this, isLocal: true });
      }
    }
  }

  public downplay() {
    this.isHighLight = true;
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this, isLocal: true });
  }

  public setAnimationManager(manager: AnimationManager) {
    this.animationManager = manager;
  }
  public getAnimationManager() {
    return this.animationManager;
  }


  /**
 * 点是否在链路上
 * @param point
 * @param type
 * @returns
 */
  private isPointInPathLink(point, type, hitWidth?: number) {
    const offlineCanvas = document.createElement('canvas');
    switch (type) {
      case 'loop':
        if (this.loopLink) {
          return this.loopLink.isIntersect(point, offlineCanvas, hitWidth);
        }
      default:
        break;
    }
  }
  /**
   * 绘制链路的动画
   * @param close  是否关闭动画
   * @returns
   */
  private drawLinkAnimation(close) {
    if (close) {
      this.animationCore?.stop?.();
      return;
    }
    const milliSecond = 500;
    const callback = (timeFloat) => {
      const percent: any = timeFloat / milliSecond;
      if (percent < 0.8) {
        this.lineDashOffset = 20 * percent;
        this.update();
      } else {
        this.animationCore?.resetTime();
      }
    };
    if (!this.animationCore) {
      this.animationCore = new AnimationCore(milliSecond, callback, this, undefined, true);
    }
    this.animationCore.resume();
    if (this.animationManager) {
      this.animationManager.addAnimation(this.animationCore);
    }
  }
  /**
   * 是否展示动画
   * @returns
   */
  public isAnimation() {
    if (this.animationCore) {
      return this.animationCore.isRunning();
    }
    return false;
  }
  public showAnimation(show: boolean) {
    this.drawLinkAnimation(!show);
  }
  /**
 * 设置线的类型
 * @param lineDash
 */
  public setLineDash(lineDash) {
    this.lineDash = lineDash;
  }
  /**
 * 获取字体
 * @returns
 */
  public getFont() {
    return this.selected ? `normal bold ${12}px ${DEFAULT_FONT_FAMILY}` : `${12}px ${DEFAULT_FONT_FAMILY}`;
  }
  /**
 * 绘制label
 * @param ctx
 * @returns
 */
  public drawLabel(ctx) {
    const hideLabel = this.networkManager?.optionManager?.getFromOption?.('link.hideLabel');
    const drawLabelFunc = this.networkManager?.optionManager?.getFromOption?.('link.drawLabel');

    if (!this.isShowLabel || this.label === '') {
      return;
    }
    if (hideLabel === true) {
      return;
    }

    // link.drawLabel：自定义渲染连线 label（对齐 v2 d98c1f60 feat/link-drawlabel）
    // 传入 { ctx, labelPoint, id, angle }：labelPoint 为连线中心点（自环线/曲线各有取法），
    // angle 为连线走向弧度（普通直线缺省 -PI/4，与 v2 一致）
    if (drawLabelFunc) {
      let middlePoint = this.getLinkLineCenter();
      let angle = -Math.PI / 4;

      if (this.loopLink) {
        middlePoint = this.loopLink.getCenterPoint();
      }

      if (this.curveLine) {
        const { fromPoint, toPoint } = this.getRealLinkPoint();
        middlePoint = this.curveLine.getLinkLineCenter();
        angle = Math.atan2(toPoint.y - fromPoint.y, toPoint.x - fromPoint.x);
      }

      drawLabelFunc({ ctx, labelPoint: middlePoint, id: this.id, angle });
      return;
    }


    if (this.textRender && !this.contentElement) {
      // 链路 label 颜色：优先主题/配置的 link.textStyle.color，默认黑
      // （对齐 v2 68662598「链路支持深色模式」—— 与 TopoNode 的 labelStyle 同款机制）
      this.textRender.setColor(this.labelStyle?.color || '#000');
      this.textRender.draw(ctx);
    }
  }
  /**
   * 获取链路和节点的交点
   * @returns
   */
  private getRealLinkPoint() {
    const settings = this.getLinkSettings();
    const direction = getByPath(settings, ['curve', 'direction']);
    const type = getByPath(settings, ['curve', 'type']);
    if (checkPoint(direction) && !TreeRelationLink.isQuadratic(type)) {
      return this.getConnectPoint(direction);
    }

    const dx = this.fromNode.location.x - this.toNode.location.x;
    const dy = this.fromNode.location.y - this.toNode.location.y;
    // 如果dx为0， 为计算简单，偏移一个像素
    const angle = Math.atan2(dy, dx !== 0 ? dx : 1);
    const x1 = this.fromNode.location.x - (this.fromNode.size.width / 2) * Math.cos(angle);
    const y1 = this.fromNode.location.y - (this.fromNode.size.width / 2) * Math.sin(angle);
    const x2 = this.toNode.location.x + (this.toNode.size.width / 2) * Math.cos(angle);
    const y2 = this.toNode.location.y + (this.toNode.size.width / 2) * Math.sin(angle);
    // return { fromPoint: { x: x1, y: y1 }, toPoint: { x: x2, y: y2 } };
    const fromArray = this.fromNode.getConnectPoints?.() || [{ x: x1, y: y1 }];
    const toArray = this.toNode.getConnectPoints?.() || [{ x: x2, y: y2 }];
    return this.getNearTwoPoint(fromArray, toArray);
  }

  private getNearTwoPoint(fromArray, toArray) {
    let fIndex = 0;
    let tIndex = 0;
    let minDistance;
    for (let i = 0; i < fromArray.length; i++) {
      for (let j = 0; j < toArray.length; j++) {
        const dis = distance(fromArray[i], toArray[j]);
        if (equal(minDistance, null)) {
          minDistance = dis;
          fIndex = i;
          tIndex = j;
        } else if (dis < minDistance) {
          minDistance = dis;
          fIndex = i;
          tIndex = j;
        }
      }
    }
    return {
      fromPoint: fromArray[fIndex],
      toPoint: toArray[tIndex],
    };
  }
  /**
 * 获取连接点
 * @param direction
 * @returns
 */
  private getConnectPoint(direction) {
    if (checkPoint(this.fromNode.location) && checkPoint(this.toNode.location)) {
      const fRadius = this.fromNode.size.width / 2;
      const tRadius = this.toNode.size.width / 2;
      const angle = getVectorRealAngle(direction, { x: 1, y: 0 });

      const fArray = this.fromNode.getConnectPoints?.() || [
        getCirclePoint(angle, this.fromNode.location, fRadius),
        getCirclePoint(angle + Math.PI, this.fromNode.location, fRadius),
      ];
      const tArray = this.toNode.getConnectPoints?.() || [
        getCirclePoint(angle, this.toNode.location, tRadius),
        getCirclePoint(angle + Math.PI, this.toNode.location, tRadius),
      ];
      let fIndex = 0;
      let tIndex = 0;
      let minDistance;
      for (let i = 0; i < fArray.length; i++) {
        for (let j = 0; j < tArray.length; j++) {
          const dis = distance(fArray[i], tArray[j]);
          if (equal(minDistance, null)) {
            minDistance = dis;
            fIndex = i;
            tIndex = j;
          } else if (dis < minDistance) {
            minDistance = dis;
            fIndex = i;
            tIndex = j;
          }
        }
      }
      return {
        fromPoint: fArray[fIndex],
        toPoint: tArray[tIndex],
      };
    }
  }

  private drawAttachments(ctx) {
    let middlePoint = this.getLinkLineCenter();
    const curveLine = this.curveLine;
    if (curveLine) {
      middlePoint = curveLine.getLinkLineCenter();
    }
    this.attachments.forEach((attachment) => {
      attachment.image?.draw?.(
        ctx,
        middlePoint.x - attachment.image?.width / 2,
        middlePoint.y - attachment.image?.height / 2,
        attachment.image?.width,
        attachment.image?.height,
        null,
        this.isHighLight ? Alpha.OPACITY : Alpha.ALPHA_LEVEL_1,
      );
      if (attachment.imageBase64) {
        if (!this.attachmentImageMap[attachment.id]) {
          const image = new Image();
          image.src = attachment.imageBase64;
          const that = this;
          image.onload = function () {
            ctx.drawImage(
              image,
              middlePoint.x - attachment.width / 2,
              middlePoint.y - attachment.height / 2,
              attachment.width,
              attachment.height,
            );
            that.attachmentImageMap[attachment.id] = image;
          };
        } else {
          ctx.drawImage(
            this.attachmentImageMap[attachment.id],
            middlePoint.x - attachment.width / 2,
            middlePoint.y - attachment.height / 2,
            attachment.width,
            attachment.height,
          );
        }
      }
    });
  }
}

/**
 * 计算圆上的点
 * @param angle
 * @param center
 * @param radius
 * @returns
 */
const getCirclePoint = (angle, center, radius) => ({
  x: center.x + radius * Math.cos(angle),
  y: center.y + radius * Math.sin(angle),
});

class LoopLink {
  curve: Curve;
  toNode: TopoNode;
  fromNode: TopoNode;
  rect: Rect;
  width = 1;
  selected = false;
  color: string;
  seletedColor: string;
  needCalculate = true;
  // 设置颜色
  setColor(color) {
    this.color = color;
    this.seletedColor = modifyColorAlpha(color);
  }
  /**
   * 设置宽度
   * @param width
   */
  setWidth(width) {
    this.width = width;
  }
  /**
   * 设置选中状态
   * @param flag
   */
  setSelect(flag) {
    if (this.selected != flag) {
      this.selected = flag;
    }
  }
  setToNode(node) {
    // fix me 需要network 更新一下linkMap
    this.toNode = node;
  }
  setFromNode(node) {
    // fix me 需要network 更新一下linkMap
    this.fromNode = node;
  }

  calculateSize() {
  /**
   *
   * @param cxt
   * @param dx 花瓣中心位置的坐标x
   * @param dy 花瓣中心位置的坐标y
   * @param size  控制花瓣的大小
   * @param length 控制花瓣的长度
   */
    const dx = this.fromNode.location.x;
    const dy = this.fromNode.location.y;
    const size = this.fromNode.size.width / 2;
    const length = this.fromNode.size.width * 1.5;
    const degree = (2 * Math.PI) / 4;
    const cx1 = Math.sin(2 * degree) * length + dx;
    const cy1 = Math.cos(2 * degree) * length + dy;
    const cx2 = Math.sin(3 * degree) * length + dx;
    const cy2 = Math.cos(3 * degree) * length + dy;
    // 计算结束点的坐标
    const x = Math.sin(3 * degree) * size + dx;
    const y = Math.cos(3 * degree) * size + dy;
    // cxt.bezierCurveTo(cx1, cy1, cx2, cy2, x, y);
    this.curve = {
      curveStart: { x: dx, y: dy + size },
      controlPoints: [
        { x: cx1, y: cy1 },
        { x: cx2, y: cy2 },
      ],
      curveEnd: { x, y },
    };
    this.rect = getCurveRect(this.curve);
    this.needCalculate = false;
  }
  getRect() {
    if (this.needCalculate) {
      this.calculateSize();
    }
    const padding = this.selected ? this.width + 2 : this.width;
    const rect = rectAddPaddings(this.rect, {
      paddingTop: padding,
      paddingBottom: padding,
      paddingLeft: padding,
      paddingRight: padding,
    });
    return mergeRect(rect, this.getArrowRect());
  }
  /**
   * 绘制方法
   * @param ctx
   */
  draw(ctx: CanvasRenderingContext2D) {
    if (this.curve) {
      ctx.save();
      ctx.strokeStyle = this.selected ? this.seletedColor : this.color;
      ctx.lineWidth = this.selected ? this.width + 2 : this.width;
      ctx.beginPath();
      this.buildPath(ctx);
      ctx.stroke();
      ctx.restore();
    }
  }
  /**
   * 获取箭头参数
   * @returns
   */
  getArrow() {
    if (this.needCalculate) {
      this.calculateSize();
    }
    const { curveEnd, controlPoints } = this.curve;
    return {
      arrowHead: curveEnd,
      arrowDirection: vectorSub(curveEnd, controlPoints[1]),
    };
  }
  getArrowRect() {

  }
  /**
   * 创建绘制路径
   */
  buildPath(ctx) {
    const { curveEnd: end, curveStart: start, controlPoints: ctrls } = this.curve;
    if (checkPoint(start) && checkPoint(end) && checkPoint(ctrls[0]) && checkPoint(ctrls[1])) {
      ctx.moveTo(start.x, start.y);
      ctx.bezierCurveTo(ctrls[0].x, ctrls[0].y, ctrls[1].x, ctrls[1].y, end.x, end.y);
    }
  }
  /**
   * 是否拾取到
   * @param point
   * @param canvas
   * @returns
   */
  isIntersect = (point: PrimitivePoint, canvas: HTMLCanvasElement = null, lineAppendWidth?: number) => {
    const offlineCanvas = canvas ? canvas : document.createElement('canvas');
    const offlineCtx = getCtx(offlineCanvas);
    offlineCtx.lineWidth = lineAppendWidth ?? DEFAULT_LINE_APPEND_WIDTH;
    offlineCtx.beginPath();
    this.buildPath(offlineCtx);
    return offlineCtx.isPointInStroke?.(point.x, point.y);
  };
  /**
   * 创建文本渲染单元
   * @param label
   * @param font
   * @returns
   */
  buildTextRender(label, font) {
    if (label) {
      if (this.needCalculate) {
        this.calculateSize();
      }
      const labelPoint = {
        x: this.fromNode.location.x - ((this.fromNode.size.width * 3) / 4) * Math.cos(Math.PI / 4),
        y: this.fromNode.location.y - ((this.fromNode.size.width * 3) / 4) * Math.sin(Math.PI / 4),
      };
      const textRender = new RotateTextRender(label, font);
      textRender.calculateSize();
      textRender.setPosition(labelPoint.x, labelPoint.y, 'center', 'middle');
      textRender.setAngle(-Math.PI / 4);
      return textRender;
    }
  }

  /**
   * 自环线 label 的中心点（供 link.drawLabel 自定义渲染使用，对齐 v2 d98c1f60）
   * 与 buildTextRender 的 labelPoint 同一算法
   */
  getCenterPoint() {
    if (this.needCalculate) {
      this.calculateSize();
    }

    return {
      x: this.fromNode.location.x - ((this.fromNode.size.width * 3) / 4) * Math.cos(Math.PI / 4),
      y: this.fromNode.location.y - ((this.fromNode.size.width * 3) / 4) * Math.sin(Math.PI / 4),
    };
  }
}
