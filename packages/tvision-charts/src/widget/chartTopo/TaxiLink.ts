// 对齐 v2 635b1d17 (feat: 优化 Visio 链路连线规则)
// 在 v2 383dcaa2 同步的 TaxiLink 基础上做 6 项增强：
// 1. getArrow: visio+content 时用 lastEnd 作为箭头位置（不再进入 getRealTaxiLinkPoint 修剪）
// 2. isHorizontalLayout: 新增 isVisioContent 参数，visio+content 强制垂直布局
// 3. 新增 isNodeCollapsed / getNodeSideCenter：从节点 Rect 计算 left/right/top/bottom 边中心点
// 4. 新增水平对称的 getNodePortOffsetY；默认 portGap 从 12 → 8
// 5. 重叠避让算法重构：抽出 collectSameSideCandidates / clampMid / calcMidWithMiddleNode / calcMidWithoutMiddleNode
//    ；新增水平对称的 getHorizontalMiddleXWithOverlapAvoidInfo（用于 LR/RL 布局的 midX 计算）
// 6. calculateLines: fromCenter/toCenter 分离；支持 fromCollapsed/toCollapsed 单独触发端点修正；
//    统一水平/垂直布局对称处理逻辑
import { ElementUI } from '../../interface/elementUI';
import { calculateRect, getCtx, mergeRect, rectAddPaddings, validateRect } from '../../utils/drawUtil';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { distance, scale, vectorAdd, vectorSub } from '../../utils/vectorUtil';
import { checkPoint, modifyColorAlpha, quicklyFindInArray } from '../../utils/commonUtil';
import TopoNode from './TopoNode';
import RotateTextRender from '../../render/rotateTextRender';
import PrimitivePoint from '../../interface/PrimitivePoint';
import Rect from '../../interface/Rect';
import { CurveLineBase } from './BundleLink';
import { DEFAULT_LINE_APPEND_WIDTH } from './TopoCommon';

export default class TaxiLink extends CurveLineBase implements ElementUI {
  points: Array<PrimitivePoint>;
  toNode: TopoNode;
  fromNode: TopoNode;
  rect: Rect;
  width = 1;
  selected = false;
  color: string;
  needCalculate = true;
  lineDash;
  curveStyle = 'taxi';
  cornerRadius = 0;
  rankdir: string;
  labelPoint: PrimitivePoint;
  selectedColor: string;
  setColor(color) {
    this.color = color;
    this.selectedColor = modifyColorAlpha(color);
  }
  setRankdir(dir) {
    this.rankdir = dir;
  }
  setWidth(width) {
    this.width = width;
  }
  setLineDash(dash) {
    this.lineDash = dash;
  }
  setCurveStyle(curveStyle) {
    this.curveStyle = curveStyle || 'taxi';
  }
  setCornerRadius(radius) {
    const value = Number(radius);
    if (Number.isFinite(value) && value > 0) {
      this.cornerRadius = value;
    } else {
      this.cornerRadius = 0;
    }
  }
  setSelect(flag) {
    if (this.selected != flag) {
      this.selected = flag;
    }
  }
  setToNode(node) {
    this.toNode = node;
  }
  setFromNode(node) {
    this.fromNode = node;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getArrow(...param) {
    if (this.needCalculate) {
      this.calculateSize();
    }
    if (this.points?.length > 1) {
      const toCenter = this.toNode.location;
      const lastEnd = this.points[this.points.length - 1];
      const secondEnd = this.points[this.points.length - 2];

      const fromHasContent = !!this.fromNode?.getData?.()?.content;
      const toHasContent = !!this.toNode?.getData?.()?.content;
      // 前置条件：curveStyle = 'visio' 且节点使用 content 渲染
      // 规则：连接点节点边中心点，直接使用 lastEnd 作为箭头位置
      const shouldUseEndPointAsArrow = this.curveStyle === 'visio' && fromHasContent && toHasContent;

      if (shouldUseEndPointAsArrow) {
        return {
          arrowHead: lastEnd,
          arrowDirection: vectorSub(toCenter, lastEnd),
        };
      }

      const { toPointTaxi } = this.getRealTaxiLinkPoint(secondEnd, lastEnd);
      return {
        arrowHead: toPointTaxi,
        arrowDirection: vectorSub(toCenter, toPointTaxi),
      };
    }
  }
  // 判断是否是水平布局
  private isHorizontalLayout(rankdir, fromPoint, toPoint, isVisioContent) {
    if (rankdir === 'LR' || rankdir === 'RL') {
      return true;
    }
    if (rankdir === 'TB' || rankdir === 'BT') {
      return false;
    }
    if (isVisioContent) {
      return false;
    }
    return Math.abs(fromPoint.x - toPoint.x) > Math.abs(fromPoint.y - toPoint.y);
  }

  private isNodeCollapsed(node) {
    const v = node?.isCollapsed?.();
    if (v === true || v === false) {
      return v;
    }
    return node?.getData?.()?.collapsed === true;
  }

  private getNodeSideCenter(node, side: 'left' | 'right' | 'top' | 'bottom') {
    const rect = node?.getNodeRect?.();
    let cx = node?.location?.x;
    let cy = node?.location?.y;
    let halfW = (node?.size?.width ?? 0) / 2;
    let halfH = (node?.size?.height ?? 0) / 2;
    if (validateRect(rect)) {
      cx = rect.x + rect.width / 2;
      cy = rect.y + rect.height / 2;
      halfW = rect.width / 2;
      halfH = rect.height / 2;
    }
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) {
      return { x: 0, y: 0 };
    }
    switch (side) {
      case 'left':
        return { x: cx - halfW, y: cy };
      case 'right':
        return { x: cx + halfW, y: cy };
      case 'top':
        return { x: cx, y: cy - halfH };
      case 'bottom':
        return { x: cx, y: cy + halfH };
      default:
        return { x: cx, y: cy };
    }
  }
  // 基于节点 bundleLinks （同侧 top/bottom 的多条边），按对端 x 排序后，计算当前边的端点 (x) 偏移
  private getNodePortOffsetX(node, otherNode) {
    const linkId = this.parentLink?.getId?.() || this.parentLink?.id;
    const bundleLinkIds = node?.getBundleLinks?.() || [];
    const getType = node?.getBundleLinkType?.bind(node);
    const dataContainer = node?.networkManager?.extendParam?.dataContainer;
    if (!linkId || !dataContainer || bundleLinkIds.length <= 1) {
      return 0;
    }
    const currentSide = otherNode?.location?.y > node?.location?.y ? 'bottom' : 'top';
    const candidates = [];
    bundleLinkIds.forEach((id) => {
      const link = dataContainer.getPipelineById?.(id);
      if (!link) {
        return;
      }
      const edgeType = link.styles?.edgeType;
      if (edgeType !== 'taxi' && edgeType !== 'visio') {
        return;
      }
      const type = getType ? getType(id) : null;
      let other = type === 'fromNode' ? link.toNode : link.fromNode;
      // 首次渲染时 link.toNode/fromNode 可能尚未设置，尝试从 dataContainer 获取
      if (!other?.location) {
        const otherId = type === 'fromNode' ? link.toId : link.fromId;
        other = otherId ? dataContainer.getPipelineById?.(otherId) : null;
      }
      if (!other?.location) {
        return;
      }
      const side = other.location.y > node.location.y ? 'bottom' : 'top';
      if (side !== currentSide) {
        return;
      }
      candidates.push({ id, otherX: other.location.x });
    });
    if (candidates.length <= 1) {
      return 0;
    }
    candidates.sort((a, b) => a.otherX - b.otherX); // 按照otherX排序
    const index = candidates.findIndex((c) => c.id === linkId);
    if (index < 0) {
      return 0;
    }
    // 获取节点宽度
    const rect = node.getNodeRect?.();
    const width = rect?.width ?? node.size?.width ?? 0;
    const maxSpan = Math.max(0, width - 16); // 默认端口间距8
    // 获取自定义端口间距，默认8
    const customGapRaw = (this.parentLink as any)?.styles?.portGap;
    const customGap = Number(customGapRaw);
    const baseGap = Number.isFinite(customGap) && customGap > 0 ? customGap : 8;
    // 计算允许的最大间距，防止越界
    const limit = maxSpan / Math.max(1, candidates.length - 1); // 允许最大的间距
    const gap = limit > 0 ? Math.min(baseGap, limit) : 0;
    return (index - (candidates.length - 1) / 2) * gap;
  }
  // 基于节点 bundleLinks （同侧 left/right 的多条边），按对端 y 排序后，计算当前边的端点 (y) 偏移
  private getNodePortOffsetY(node, otherNode) {
    const linkId = this.parentLink?.getId?.() || this.parentLink?.id;
    const bundleLinkIds = node?.getBundleLinks?.() || [];
    const getType = node?.getBundleLinkType?.bind(node);
    const dataContainer = node?.networkManager?.extendParam?.dataContainer;
    if (!linkId || !dataContainer || bundleLinkIds.length <= 1) {
      return 0;
    }
    const currentSide = otherNode?.location?.x > node?.location?.x ? 'right' : 'left';
    const candidates = [];
    bundleLinkIds.forEach((id) => {
      const link = dataContainer.getPipelineById?.(id);
      if (!link) {
        return;
      }
      const edgeType = link.styles?.edgeType;
      if (edgeType !== 'taxi' && edgeType !== 'visio') {
        return;
      }
      const type = getType ? getType(id) : null;
      let other = type === 'fromNode' ? link.toNode : link.fromNode;
      // 首次渲染时 link.toNode/fromNode 可能尚未设置，尝试从 dataContainer 获取
      if (!other?.location) {
        const otherId = type === 'fromNode' ? link.toId : link.fromId;
        other = otherId ? dataContainer.getPipelineById?.(otherId) : null;
      }
      if (!other?.location) {
        return;
      }
      const side = other.location.x > node.location.x ? 'right' : 'left';
      if (side !== currentSide) {
        return;
      }
      candidates.push({ id, otherY: other.location.y });
    });
    if (candidates.length <= 1) {
      return 0;
    }
    candidates.sort((a, b) => a.otherY - b.otherY); // 按照otherY排序
    const index = candidates.findIndex((c) => c.id === linkId);
    if (index < 0) {
      return 0;
    }
    // 获取节点高度
    const rect = node.getNodeRect?.();
    const height = rect?.height ?? node.size?.height ?? 0;
    const maxSpan = Math.max(0, height - 16); // 默认端口间距8
    // 获取自定义端口间距，默认8
    const customGapRaw = (this.parentLink as any)?.styles?.portGap;
    const customGap = Number(customGapRaw);
    const baseGap = Number.isFinite(customGap) && customGap > 0 ? customGap : 8;
    // 计算允许的最大间距，防止越界
    const limit = maxSpan / Math.max(1, candidates.length - 1); // 允许最大的间距
    const gap = limit > 0 ? Math.min(baseGap, limit) : 0;
    return (index - (candidates.length - 1) / 2) * gap;
  }
  // 获取重叠缩短步长，默认步长8
  private getOverlapShrinkStep() {
    const raw = (this.parentLink as any)?.styles?.overlapShrinkStep;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : 8;
  }

  // 收集同侧候选链路的通用方法
  private collectSameSideCandidates(
    node,
    otherNode,
    nodePortVal: number,
    isVertical: boolean
  ): { candidates: any[]; linkId: string } | null {
    const linkId = this.parentLink?.getId?.() || this.parentLink?.id;
    const bundleLinkIds = node?.getBundleLinks?.() || [];
    const getType = node?.getBundleLinkType?.bind(node);
    const dataContainer = node?.networkManager?.extendParam?.dataContainer;

    if (!linkId || !dataContainer || bundleLinkIds.length <= 1) {
      return null;
    }

    const nodeX = node?.location?.x;
    const nodeY = node?.location?.y;
    const otherLoc = otherNode?.location;

    // 确定当前侧：垂直布局用y判断top/bottom，水平布局用x判断left/right
    const currentSide = isVertical
      ? (otherLoc?.y > nodeY ? 'bottom' : 'top')
      : (otherLoc?.x > nodeX ? 'right' : 'left');

    const candidates = [];
    bundleLinkIds.forEach((id) => {
      const link = dataContainer.getPipelineById?.(id);
      if (!link) return;
      const edgeType = link.styles?.edgeType;
      if (edgeType !== 'taxi' && edgeType !== 'visio') return;

      const type = getType ? getType(id) : null;
      let other = type === 'fromNode' ? link.toNode : link.fromNode;
      // 首次渲染时 link.toNode/fromNode 可能尚未设置，尝试从 dataContainer 获取
      if (!other?.location) {
        const otherId = type === 'fromNode' ? link.toId : link.fromId;
        other = otherId ? dataContainer.getPipelineById?.(otherId) : null;
      }
      if (!other?.location) return;

      // 判断是否同侧
      const side = isVertical
        ? (other.location.y > nodeY ? 'bottom' : 'top')
        : (other.location.x > nodeX ? 'right' : 'left');
      if (side !== currentSide) return;

      // 获取对端端口
      const otherPortSide = isVertical
        ? (currentSide === 'bottom' ? 'top' : 'bottom')
        : (currentSide === 'right' ? 'left' : 'right');
      const otherPortPoint = this.getNodeSideCenter(other, otherPortSide);
      const otherPortVal = isVertical ? otherPortPoint?.y : otherPortPoint?.x;
      if (!Number.isFinite(otherPortVal)) return;

      const baseMid = (nodePortVal + otherPortVal) / 2;
      const distanceToNode = Math.abs(baseMid - nodePortVal);
      // 中间节点：垂直布局检查x相同，水平布局检查y相同
      const isMiddleNode = isVertical
        ? Math.abs(other.location.x - nodeX) < 1
        : Math.abs(other.location.y - nodeY) < 1;
      // otherCoord：垂直布局用otherX，水平布局用otherY
      const otherCoord = isVertical ? other.location.x : other.location.y;

      candidates.push({
        id,
        otherCoord,
        otherPortVal,
        baseMid,
        distanceToNode,
        isMiddleNode,
      });
    });

    return candidates.length > 1 ? { candidates, linkId } : null;
  }

  // 边界裁剪
  private clampMid(mid: number, nodePortVal: number, otherPortVal: number, minPad: number): number {
    const minVal = Math.min(nodePortVal, otherPortVal) + minPad;
    const maxVal = Math.max(nodePortVal, otherPortVal) - minPad;
    return minVal < maxVal ? Math.min(maxVal, Math.max(minVal, mid)) : mid;
  }

  // 计算偏移后的 mid 值（情况1：有中间节点时的拉回逻辑）
  private calcMidWithMiddleNode(
    candidates: any[],
    currentCandidate: any,
    linkId: string,
    nodeCoord: number,
    nodePortVal: number,
    otherPortVal: number,
    defaultStep: number
  ): { mid: number; overlapCount: number } | null {
    const minPad = 4;
    const totalRange = Math.abs(otherPortVal - nodePortVal) - minPad * 2;
    const middleNodes = candidates.filter((c) => c.isMiddleNode);
    if (middleNodes.length === 0) return null;

    // 找距离 nodePort 最近的中间节点
    middleNodes.sort((a, b) => a.distanceToNode - b.distanceToNode
      || Math.abs(a.otherCoord - nodeCoord) - Math.abs(b.otherCoord - nodeCoord));
    const closestMiddle = middleNodes[0];
    const anchorMid = closestMiddle.baseMid;

    // 当前链路就是基准中间节点
    if (currentCandidate.isMiddleNode && currentCandidate.id === closestMiddle.id) {
      return { mid: anchorMid, overlapCount: candidates.length };
    }

    // 分组：根据 otherCoord 相对于 nodeCoord 分为两侧
    const negSideLinks = candidates.filter((c) => !c.isMiddleNode && c.otherCoord < nodeCoord);
    const posSideLinks = candidates.filter((c) => !c.isMiddleNode && c.otherCoord > nodeCoord);
    const currentSideLinks = currentCandidate.otherCoord < nodeCoord ? negSideLinks : posSideLinks;

    if (currentSideLinks.length === 0) {
      return { mid: anchorMid, overlapCount: candidates.length };
    }

    // 排序：靠近 nodeCoord 的先处理
    if (currentCandidate.otherCoord < nodeCoord) {
      currentSideLinks.sort((a, b) => b.otherCoord - a.otherCoord);
    } else {
      currentSideLinks.sort((a, b) => a.otherCoord - b.otherCoord);
    }

    const pullBackIndex = currentSideLinks.findIndex((c) => c.id === linkId);
    if (pullBackIndex < 0) {
      return { mid: anchorMid, overlapCount: candidates.length };
    }

    // 计算步长
    const availableSpace = Math.abs(anchorMid - nodePortVal) - minPad;
    let step = defaultStep;
    const totalPullBackCount = negSideLinks.length + posSideLinks.length;
    const requiredSpace = totalPullBackCount * step;

    if (requiredSpace > availableSpace) {
      const adjustedAnchor = nodePortVal + (anchorMid - nodePortVal) * (4 / 3);
      const adjustedSpace = Math.abs(adjustedAnchor - nodePortVal) - minPad;
      if (!(requiredSpace <= adjustedSpace && Math.abs(adjustedAnchor - nodePortVal) <= totalRange / 2)) {
        step = Math.max(1, availableSpace / Math.max(1, totalPullBackCount));
      }
    }

    const pullDir = otherPortVal > nodePortVal ? -1 : 1;
    let mid = anchorMid + pullDir * (pullBackIndex + 1) * step;
    mid = this.clampMid(mid, nodePortVal, otherPortVal, minPad);

    return { mid, overlapCount: candidates.length };
  }

  // 计算偏移后的 mid 值（情况2：无中间节点时的推出/拉回逻辑）
  private calcMidWithoutMiddleNode(
    candidates: any[],
    currentCandidate: any,
    linkId: string,
    nodeCoord: number,
    nodePortVal: number,
    otherPortVal: number,
    defaultStep: number,
    baseMid: number
  ): { mid: number; overlapCount: number } {
    const minPad = 4;

    // 分组
    const negSideLinks = candidates.filter((c) => c.otherCoord < nodeCoord);
    const posSideLinks = candidates.filter((c) => c.otherCoord > nodeCoord);
    const currentSideLinks = currentCandidate.otherCoord < nodeCoord ? negSideLinks : posSideLinks;

    if (currentSideLinks.length === 0) {
      return { mid: baseMid, overlapCount: candidates.length };
    }

    // 找基准：distanceToNode 最小，次选 otherCoord 最靠近 nodeCoord
    currentSideLinks.sort((a, b) => a.distanceToNode - b.distanceToNode
      || Math.abs(a.otherCoord - nodeCoord) - Math.abs(b.otherCoord - nodeCoord));
    const anchorCandidate = currentSideLinks[0];
    const anchorMid = anchorCandidate.baseMid;

    if (currentCandidate.id === anchorCandidate.id) {
      return { mid: anchorMid, overlapCount: candidates.length };
    }

    // 分类：比基准更靠近 nodeCoord = 推出，更远离 = 拉回
    const anchorDist = Math.abs(anchorCandidate.otherCoord - nodeCoord);
    const pushOutLinks = currentSideLinks.filter((c) => c.id !== anchorCandidate.id
      && Math.abs(c.otherCoord - nodeCoord) < anchorDist);
    const pullBackLinks = currentSideLinks.filter((c) => c.id !== anchorCandidate.id
      && Math.abs(c.otherCoord - nodeCoord) > anchorDist);

    const pullDir = otherPortVal > nodePortVal ? -1 : 1;
    const pushDir = -pullDir;
    let step = defaultStep;

    // 检查当前链路属于哪个分组并计算偏移
    // 对齐 v2 1cc186de：推出方向(isPush=true)将可用空间限制在 2 * distanceToNode 以内，
    // 防止把非中间链路推得离基准节点过远导致视觉紊乱；拉回方向(isPush=false)不做限制。
    const calcOffset = (
      links: any[],
      dir: number,
      spaceFromAnchor: number,
      sortAsc: boolean,
      isPush: boolean,
    ): number | null => {
      const idx = links.findIndex((c) => c.id === linkId);
      if (idx < 0) return null;
      links.sort((a, b) => sortAsc
        ? Math.abs(a.otherCoord - nodeCoord) - Math.abs(b.otherCoord - nodeCoord)
        : Math.abs(b.otherCoord - nodeCoord) - Math.abs(a.otherCoord - nodeCoord));
      const sortedIdx = links.findIndex((c) => c.id === linkId);
      // 推出方向：可用空间限制在 2 * distanceToNode 范围内，防止推出太远
      let effectiveSpace = spaceFromAnchor;
      if (isPush) {
        const maxPushRange = anchorCandidate.distanceToNode * 2;
        effectiveSpace = Math.min(spaceFromAnchor, maxPushRange);
      }
      const availableSpace = effectiveSpace - minPad;
      const requiredSpace = links.length * step;
      if (requiredSpace > availableSpace && links.length > 0) {
        step = Math.max(1, availableSpace / links.length);
      }
      const mid = anchorMid + dir * (sortedIdx + 1) * step;
      return this.clampMid(mid, nodePortVal, otherPortVal, minPad);
    };

    // 推出：限制在 2 * distanceToNode 范围内
    const pushMid = calcOffset(pushOutLinks, pushDir, Math.abs(otherPortVal - anchorMid), true, true);
    if (pushMid !== null) {
      return { mid: pushMid, overlapCount: candidates.length };
    }

    // 拉回：不限制范围
    const pullMid = calcOffset(pullBackLinks, pullDir, Math.abs(anchorMid - nodePortVal), false, false);
    if (pullMid !== null) {
      return { mid: pullMid, overlapCount: candidates.length };
    }

    return { mid: anchorMid, overlapCount: candidates.length };
  }

  // 统计 midY 重叠的同侧链路组，避免链路被大尺寸节点覆盖
  private getVerticalMiddleYWithOverlapAvoidInfo(node, otherNode, nodePort, otherPort, baseMidY) {
    const defaultStep = this.getOverlapShrinkStep();
    if (!Number.isFinite(defaultStep) || defaultStep <= 0) {
      return { midY: baseMidY, overlapCount: 0 };
    }

    const result = this.collectSameSideCandidates(node, otherNode, nodePort?.y, true);
    if (!result) {
      return { midY: baseMidY, overlapCount: 0 };
    }

    const { candidates, linkId } = result;
    const currentCandidate = candidates.find((c) => c.id === linkId);
    if (!currentCandidate) {
      return { midY: baseMidY, overlapCount: 0 };
    }

    const nodeX = node?.location?.x;
    const nodePortY = nodePort?.y;
    const otherPortY = otherPort?.y;

    // 情况1：有中间节点
    const middleResult = this.calcMidWithMiddleNode(
      candidates, currentCandidate, linkId, nodeX, nodePortY, otherPortY, defaultStep,
    );
    if (middleResult) {
      return { midY: middleResult.mid, overlapCount: middleResult.overlapCount };
    }

    // 情况2：无中间节点
    const noMiddleResult = this.calcMidWithoutMiddleNode(
      candidates, currentCandidate, linkId, nodeX, nodePortY, otherPortY, defaultStep, baseMidY,
    );
    return { midY: noMiddleResult.mid, overlapCount: noMiddleResult.overlapCount };
  }

  // 统计 midX 重叠的同侧链路组，避免链路被大尺寸节点覆盖
  private getHorizontalMiddleXWithOverlapAvoidInfo(node, otherNode, nodePort, otherPort, baseMidX) {
    const defaultStep = this.getOverlapShrinkStep();
    if (!Number.isFinite(defaultStep) || defaultStep <= 0) {
      return { midX: baseMidX, overlapCount: 0 };
    }

    const result = this.collectSameSideCandidates(node, otherNode, nodePort?.x, false);
    if (!result) {
      return { midX: baseMidX, overlapCount: 0 };
    }

    const { candidates, linkId } = result;
    const currentCandidate = candidates.find((c) => c.id === linkId);
    if (!currentCandidate) {
      return { midX: baseMidX, overlapCount: 0 };
    }

    const nodeY = node?.location?.y;
    const nodePortX = nodePort?.x;
    const otherPortX = otherPort?.x;

    // 情况1：有中间节点
    const middleResult = this.calcMidWithMiddleNode(
      candidates, currentCandidate, linkId, nodeY, nodePortX, otherPortX, defaultStep,
    );
    if (middleResult) {
      return { midX: middleResult.mid, overlapCount: middleResult.overlapCount };
    }

    // 情况2：无中间节点
    const noMiddleResult = this.calcMidWithoutMiddleNode(
      candidates, currentCandidate, linkId, nodeY, nodePortX, otherPortX, defaultStep, baseMidX,
    );
    return { midX: noMiddleResult.mid, overlapCount: noMiddleResult.overlapCount };
  }

  calculateLines = () => {
    let points = [];
    let labelPoint;
    const rankdir = this.rankdir;
    const fromCenter = {
      x: this.fromNode.location.x,
      y: this.fromNode.location.y,
    };
    const toCenter = {
      x: this.toNode.location.x,
      y: this.toNode.location.y,
    };
    let fromPoint = { ...fromCenter };
    let toPoint = { ...toCenter };
    // 前置条件：
    // - visio + content 节点：端点修正到节点边中心点 + 端口偏移
    // - collapsed 节点：即使不是 content 节点，也需要端点多端口分散，避免"多条链路在中间汇聚成一条"
    // 规则：
    // - 水平布局(LR/RL)：左/右边出线
    // - 垂直布局(TB/BT)及默认布局：上/下边出线
    // - shouldAdjustForVisioContent为true时，默认垂直布局
    const fromHasContent = !!(this.fromNode as any)?.getData?.()?.content;
    const toHasContent = !!(this.toNode as any)?.getData?.()?.content;
    const fromCollapsed = this.isNodeCollapsed(this.fromNode);
    const toCollapsed = this.isNodeCollapsed(this.toNode);
    const shouldAdjustForVisioContent = this.curveStyle === 'visio' && fromHasContent && toHasContent;
    const isHorizontal = this.isHorizontalLayout(rankdir, fromPoint, toPoint, shouldAdjustForVisioContent);

    const shouldAdjustFrom = shouldAdjustForVisioContent || fromCollapsed;
    const shouldAdjustTo = shouldAdjustForVisioContent || toCollapsed;

    if (shouldAdjustFrom || shouldAdjustTo) {
      if (isHorizontal) {
        const toOnRight = toCenter.x >= fromCenter.x;
        if (shouldAdjustFrom) {
          fromPoint = this.getNodeSideCenter(this.fromNode, toOnRight ? 'right' : 'left');
          fromPoint.y += this.getNodePortOffsetY(this.fromNode, this.toNode);
        }
        if (shouldAdjustTo) {
          toPoint = this.getNodeSideCenter(this.toNode, toOnRight ? 'left' : 'right');
          toPoint.y += this.getNodePortOffsetY(this.toNode, this.fromNode);
        }
      } else {
        const toOnBottom = toCenter.y >= fromCenter.y;
        if (shouldAdjustFrom) {
          fromPoint = this.getNodeSideCenter(this.fromNode, toOnBottom ? 'bottom' : 'top');
          fromPoint.x += this.getNodePortOffsetX(this.fromNode, this.toNode);
        }
        if (shouldAdjustTo) {
          toPoint = this.getNodeSideCenter(this.toNode, toOnBottom ? 'top' : 'bottom');
          toPoint.x += this.getNodePortOffsetX(this.toNode, this.fromNode);
        }
      }
    }
    if (checkPoint(fromPoint) && checkPoint(toPoint)) {
      labelPoint = scale(vectorAdd(fromPoint, toPoint), 0.5);
    }
    if (isHorizontal) {
      // 如果from节点和to节点在同一水平线上，直接绘制直线
      if (fromPoint.y === toPoint.y) {
        points = [fromPoint, toPoint];
      } else {
        // 不在一个水平线的情况下，找中间点，和另外一个竖直的中间点
        let midX = (fromPoint.x + toPoint.x) / 2;
        if (shouldAdjustForVisioContent || fromCollapsed || toCollapsed) {
          // 垂直段重叠时：根据"重叠更明显的一端"(from/to) 计算 midX
          const fromInfo = this.getHorizontalMiddleXWithOverlapAvoidInfo(
            this.fromNode, this.toNode, fromPoint, toPoint, midX,
          );
          const toInfo = this.getHorizontalMiddleXWithOverlapAvoidInfo(
            this.toNode, this.fromNode, toPoint, fromPoint, midX,
          );
          midX = toInfo.overlapCount > fromInfo.overlapCount ? toInfo.midX : fromInfo.midX;
        }
        const fromMiddlePoint = { x: midX, y: fromPoint.y };
        const toMiddlePoint = { x: midX, y: toPoint.y };
        points = [fromPoint, fromMiddlePoint, toMiddlePoint, toPoint];
        labelPoint = scale(vectorAdd(fromMiddlePoint, toMiddlePoint), 0.5);
      }
    } else {
      // 如果from节点和to节点在同一竖直线上，直接绘制直线
      if (fromPoint.x === toPoint.x) {
        points = [fromPoint, toPoint];
      } else {
        // 不在一个水平线的情况下，找中间点，和另外一个竖直的中间点
        let midY = (fromPoint.y + toPoint.y) / 2;
        if (shouldAdjustForVisioContent || fromCollapsed || toCollapsed) {
          // 水平段重叠时：根据"重叠更明显的一端"(from/to) 计算 midY
          const fromInfo = this.getVerticalMiddleYWithOverlapAvoidInfo(
            this.fromNode, this.toNode, fromPoint, toPoint, midY,
          );
          const toInfo = this.getVerticalMiddleYWithOverlapAvoidInfo(
            this.toNode, this.fromNode, toPoint, fromPoint, midY,
          );
          midY = toInfo.overlapCount > fromInfo.overlapCount ? toInfo.midY : fromInfo.midY;
        }
        const fromMiddlePoint = { y: midY, x: fromPoint.x };
        const toMiddlePoint = { y: midY, x: toPoint.x };
        points = [fromPoint, fromMiddlePoint, toMiddlePoint, toPoint];
        labelPoint = scale(vectorAdd(fromMiddlePoint, toMiddlePoint), 0.5);
      }
    }
    return { points, labelPoint };
  };

  calculateSize() {
    const result = this.calculateLines();
    this.points = result.points;
    this.labelPoint = result.labelPoint;
    this.needCalculate = false;
  }

  getRect() {
    if (this.needCalculate) {
      this.calculateSize();
    }
    let rect = calculateRect(this.points);
    const padding = (this.width || 2) + (this.selected ? 2 : 0);
    if (validateRect(rect)) {
      rect = rectAddPaddings(rect, {
        paddingTop: padding,
        paddingBottom: padding,
        paddingLeft: padding,
        paddingRight: padding,
      });
    }
    return mergeRect(rect, this.getArrowRect());
  }

  getLinkLineCenter = (): PrimitivePoint => {
    if (!checkPoint(this.labelPoint)) {
      const result = this.calculateLines();
      return result.labelPoint;
    }
    return this.labelPoint;
  };

  draw(ctx: CanvasRenderingContext2D) {
    if (this.points?.length > 1) {
      ctx.save();
      ctx.strokeStyle = this.selected ? this.selectedColor : this.color;
      ctx.lineWidth = this.selected ? this.width + 2 : this.width;
      ctx.beginPath();
      this.buildPath(ctx);
      ctx.stroke();
      ctx.restore();
    }
  }
  getArrowRect() {}
  buildPath = (ctx: CanvasRenderingContext2D) => {
    if (this.points?.length > 1) {
      const notOk = quicklyFindInArray(this.points, (p) => {
        if (!checkPoint(p)) {
          return true;
        }
      });
      if (!notOk) {
        if (this.useRoundedCorner()) {
          // 判断是否使用圆角折线
          this.buildRoundedTaxiPath(ctx);
        } else {
          const start = this.points[0];
          ctx.moveTo(start.x, start.y);
          for (let i = 1; i < this.points.length; i++) {
            const p = this.points[i];
            ctx.lineTo(p.x, p.y);
          }
        }
      }
    }
  };
  private useRoundedCorner() {
    return this.curveStyle === 'visio' && this.cornerRadius > 0;
  }
  // 使用二次贝塞尔曲线构建圆角折线
  private buildRoundedTaxiPath(ctx: CanvasRenderingContext2D) {
    const points = this.points;
    if (!points?.length) {
      return;
    }
    const start = points[0];
    if (!checkPoint(start)) {
      return;
    }
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.moveTo(start.x, start.y);
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const current = points[i];
      if (!checkPoint(current) || !checkPoint(prev)) {
        continue;
      }
      const next = points[i + 1];
      if (!next || !checkPoint(next)) {
        ctx.lineTo(current.x, current.y);
        continue;
      }
      const prevLen = distance(prev, current);
      const nextLen = distance(current, next);
      if (prevLen === 0 || nextLen === 0) {
        ctx.lineTo(current.x, current.y);
        continue;
      }
      const prevDir = { x: (current.x - prev.x) / prevLen, y: (current.y - prev.y) / prevLen };
      const nextDir = { x: (next.x - current.x) / nextLen, y: (next.y - current.y) / nextLen };
      if (Math.abs(prevDir.x) === Math.abs(nextDir.x) && Math.abs(prevDir.y) === Math.abs(nextDir.y)) {
        ctx.lineTo(current.x, current.y);
        continue;
      }
      const radius = Math.min(this.cornerRadius, prevLen / 2, nextLen / 2);
      if (radius <= 0) {
        ctx.lineTo(current.x, current.y);
        continue;
      }
      const startPoint = {
        x: current.x - prevDir.x * radius,
        y: current.y - prevDir.y * radius,
      };
      const endPoint = {
        x: current.x + nextDir.x * radius,
        y: current.y + nextDir.y * radius,
      };
      ctx.lineTo(startPoint.x, startPoint.y);
      // 使用二次贝塞尔曲线绘制圆角
      ctx.quadraticCurveTo(current.x, current.y, endPoint.x, endPoint.y);
    }
    const lastPoint = points[points.length - 1];
    if (checkPoint(lastPoint)) {
      ctx.lineTo(lastPoint.x, lastPoint.y);
    }
  }
  isIntersect = (point: PrimitivePoint, canvas: HTMLCanvasElement = null, lineAppendWidth?: number) => {
    const offlineCanvas = canvas ? canvas : document.createElement('canvas');
    const offlineCtx = getCtx(offlineCanvas);
    offlineCtx.lineWidth = lineAppendWidth ?? DEFAULT_LINE_APPEND_WIDTH;
    offlineCtx.beginPath();
    this.buildPath(offlineCtx);
    return offlineCtx.isPointInStroke?.(point.x, point.y);
  };
  private getRealTaxiLinkPoint(fromPoint, toPoint) {
    const dx = fromPoint.x - toPoint.x;
    const dy = fromPoint.y - toPoint.y;
    // 如果dx为0， 为计算简单，偏移一个像素
    const angle = Math.atan2(dy, dx !== 0 ? dx : 1);
    const x1 = fromPoint.x - (this.fromNode.size.width / 2) * Math.cos(angle);
    const y1 = fromPoint.y - (this.fromNode.size.width / 2) * Math.sin(angle);
    const x2 = toPoint.x + (this.toNode.size.width / 2) * Math.cos(angle);
    const y2 = toPoint.y + (this.toNode.size.width / 2) * Math.sin(angle);
    return { fromPointTaxi: { x: x1, y: y1 }, toPointTaxi: { x: x2, y: y2 } };
  }
  buildTextRender = (label, font) => {
    if (label) {
      if (this.needCalculate) {
        this.calculateSize();
      }
      const centerTextRender = new RotateTextRender();
      centerTextRender.setColor(this.color);
      centerTextRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
      centerTextRender.setText(label);
      centerTextRender.setFont(font);
      if (this.selected) {
        centerTextRender.setFont(`normal bold ${12}px ${DEFAULT_FONT_FAMILY}`);
      } else {
        centerTextRender.setFont(`${12}px ${DEFAULT_FONT_FAMILY}`);
      }
      centerTextRender.calculateSize();
      centerTextRender.setPosition(this.labelPoint.x, this.labelPoint.y, 'middle', 'middle');
      return centerTextRender;
    }
  };
}
