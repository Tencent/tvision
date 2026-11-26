/* eslint-disable max-len */
import TopoNode from './TopoNode';
import { unionRect, equalRect, comparePoint, normalValue } from '../../utils/commonUtil';
import { vectorCross } from '../../utils/vectorUtil';
import ScrollView from '../../view/scrollView';
/**
 * 动态调整画布的大小，实现无界画布
 * 先合并innerViewRect和网元的rect，如果合并后的rect和innerVIewRect相比发生变化就修改innerViewRect，然后手动调用notifyChange方法重绘。
 */
export function changeViewRect(scrollView: ScrollView, node) {
  // 动态调整画布的大小，实现无界画布
  if (scrollView) {
    const nodeRect = node.getRect();
    const innerViewRect = scrollView.getInnerViewRect();
    const unitRectNew = unionRect(nodeRect, innerViewRect);
    if (!equalRect(unitRectNew, innerViewRect)) {
      scrollView.setInnerViewRect(unitRectNew);
      scrollView.notifyChange();
    }
  }
}

/**
 * 动态调整画布的大小，实现无界画布
 * 先合并innerViewRect和网元的rect，如果合并后的rect和innerVIewRect相比发生变化就修改innerViewRect，然后手动调用notifyChange方法重绘。
 */
export function changeViewRectBatch(scrollView: ScrollView, nodes) {
  if (scrollView) {
    const nodeCount = nodes.length;

    const innerViewRect = scrollView.getInnerViewRect();
    let unitRectNew = innerViewRect;
    for (let i = 0; i < nodeCount; i++) {
      // 动态调整画布的大小，实现无界画布
      const node = nodes[i];
      const nodeRect = node.getRect();
      unitRectNew = unionRect(nodeRect, unitRectNew);
    }
    if (!equalRect(unitRectNew, innerViewRect)) {
      scrollView.setInnerViewRect(unitRectNew);
      scrollView.notifyChange();
    }
  }
}

/**
 * 已知一条线段和一个点，求点到线段的垂直距离
 * @param x0 线起点
 * @param y0 线起点
 * @param x1 线终点
 * @param y1 线终点
 * @param lineWidth  线宽
 * @param x 鼠标的位置
 * @param y 鼠标的位置
 * @returns 是否选中线
 */
export function containStroke(x0, y0, x1, y1, lineWidth, x, y) {
  if (lineWidth === 0) {
    return false;
  }
  const line = lineWidth;
  let a = 0;
  let b = x0;
  // Quick reject
  if (
    (y > y0 + line && y > y1 + line)
    || (y < y0 - line && y < y1 - line)
    || (x > x0 + line && x > x1 + line)
    || (x < x0 - line && x < x1 - line)
  ) {
    return false;
  }

  if (x0 !== x1) {
    a = (y0 - y1) / (x0 - x1);
    b = (x0 * y1 - x1 * y0) / (x0 - x1);
  } else {
    return Math.abs(x - x0) <= line / 2;
  }
  const tmp = a * x - y + b;
  const s = (tmp * tmp) / (a * a + 1);
  return s <= ((line / 2) * line) / 2;
}
export function copy(o: any[] | TopoNode, _isObj: { (v: any): boolean; (arg0: any): any; (v: any): boolean }) {
  // eslint-disable-next-line no-param-reassign
  _isObj = _isObj || isObj;

  let out;

  if (Array.isArray(o)) out = o.map(v => copy(v, _isObj));
  else if (_isObj(o)) {
    out = {};
    for (const k in o) out[k] = copy(o[k], _isObj);
  } else out = o;

  return out;
}
export function isObj(v: { constructor: any }) {
  let is = false;

  if (v != null) {
    const c = v.constructor;
    is = c == null || c == Object;
  }

  return is;
}
/**
 * 选择最佳方案（解决方案从最小点数到最大点数）
 * 1. 去掉所有不正交的解（主要是s0解）
 * 2. 删除所有倒退的解决方案（我们永远不需要它们）
 * 3. 删除所有有交集的解决方案
 * 4. 选择具有相同点数的第一类解决方案（例如：2）
 * 5. 选择第一个 90 度角的解决方案（更少的周转）
 */
export function pickBestSolution(solutionArrs, { fromPoint, toPoint, fromBoundingBox, toBoundingBox }) {
  let solutions = [...solutionArrs];
  // 过滤不正交的解（剔除存在斜线的解决方案）
  const orthogonalSolution = [];
  for (let i = 0; i < solutions.length; i++) {
    const solution = solutions[i][2];
    if (orthogonalPath(solution)) {
      orthogonalSolution.push(solutions[i]);
    }
  }
  solutions = orthogonalSolution;

  // 过滤落后的解决方案（确保各连线无重合路径）且不允许起点和终点重合
  if (!comparePoint(fromPoint, toPoint)) {
    const forwardSolutions = [];
    for (let i = 0; i < solutions.length; i++) {
      const solution = solutions[i][2];
      if (forwardPath(solution)) {
        forwardSolutions.push(solutions[i]);
      }
    }
    solutions = forwardSolutions;
  }

  // 过滤不相交的解决方案
  const nonIntersectionSolutions = [];
  for (let i = 0; i < solutions.length; i++) {
    const solution = solutions[i][2];
    let intersect = false;
    let innerLines = [...solution];
    // 剔除起始&终点节点，仅需判断槽点以及插值点
    if (toBoundingBox || fromBoundingBox) {
      innerLines = innerLines.slice(1, innerLines.length - 1);
    }
    // 测试是否存在交叉点
    if (fromBoundingBox) {
      intersect = intersect || polylineIntersectsRectangle(innerLines, fromBoundingBox);
    }
    if (toBoundingBox) {
      intersect = intersect || polylineIntersectsRectangle(innerLines, toBoundingBox);
    }
    if (!intersect) {
      nonIntersectionSolutions.push(solutions[i]);
    }
  }

  // 如果存在不相交的解决方案则使用不相交数据，如果所有解决方案都相交，则忽略相交过滤器
  if (nonIntersectionSolutions.length) {
    solutions = nonIntersectionSolutions;
  }

  if (!solutions?.length) return [];

  // 获得具有相同点数的第一种解决方案
  const firstSolution = solutions[0][2]; // pick first solution
  const nrOfPoints = firstSolution.length;
  const sameNrPointsSolution = [];
  for (let i = 0; i < solutions.length; i++) {
    const solution = solutions[i][2];
    // 选择相同点数的解决方案
    if (solution.length == nrOfPoints) {
      sameNrPointsSolution.push(solutions[i]);
    }
  }
  solutions = sameNrPointsSolution;

  // 选择第一个 90 度角的解决方案（分数越高，越少周转），解决出现多种解决方案情况
  let solIndex = 0;
  for (let i = 0; i < solutions.length; i++) {
    if (scorePath(solutions[solIndex][2]) < scorePath(solutions[i][2])) {
      solIndex = i;
    }
  }
  solutions = [solutions[solIndex]];
  return solutions;
}

/**
 * 正交判定。Visio 连接线上的每一段要么平行于 X 轴，要么平行于 Y 轴。
 */
function orthogonalPath(v) {
  if (v.length <= 1) {
    return true;
  }
  for (let i = 0; i < v.length - 1; i++) {
    if (v[i].x != v[i + 1].x && v[i].y != v[i + 1].y) {
      return false;
    }
  }
  return true;
}
/**
 * 测试点向量是否是有效路径，同一方向
 */
function forwardPath(v) {
  // 直线
  if (v.length <= 2) {
    return true;
  }
  for (let i = 0; i < v.length - 2; i++) {
    if (v[i].x == v[i + 1].x && v[i + 1].x == v[i + 2].x) {
      // 在同一竖直方向
      if (normalValue(v[i + 1].y - v[i].y) !== 0) {
        // 判断三点组成的两条线是否为同一方向
        if (normalValue(v[i + 1].y - v[i].y) == -1 * normalValue(v[i + 2].y - v[i + 1].y)) {
          return false;
        }
      }
    } else if (v[i].y == v[i + 1].y && v[i + 1].y == v[i + 2].y) {
      // 在同一水平方向
      if (normalValue(v[i + 1].x - v[i].x) != 0) {
        // 判断三点组成的两条线是否为同一方向
        if (normalValue(v[i + 1].x - v[i].x) == -1 * normalValue(v[i + 2].x - v[i + 1].x)) {
          return false;
        }
      }
    }
  }
  return true;
}

/**
 * 测试由一组点定义的折线是否与矩形相交
 * @param closedPolyline 可用于判断points组成闭合图形判断，如果折线是闭合图形则为真，否则为假
 */
function polylineIntersectsRectangle(points, boundingRect, closedPolyline = false) {
  // 获取由 boundingRect 表示的 4 条线/线段
  const lines = [
    { fromPoint: { x: boundingRect.tl[0], y: boundingRect.tl[1] }, toPoint: { x: boundingRect.tr[0], y: boundingRect.tr[1] } }, // north
    { fromPoint: { x: boundingRect.tr[0], y: boundingRect.tr[1] }, toPoint: { x: boundingRect.br[0], y: boundingRect.br[1] } }, // east
    { fromPoint: { x: boundingRect.br[0], y: boundingRect.br[1] }, toPoint: { x: boundingRect.bl[0], y: boundingRect.bl[1] } }, // south
    { fromPoint: { x: boundingRect.bl[0], y: boundingRect.bl[1] }, toPoint: { x: boundingRect.tl[0], y: boundingRect.tl[1] } }, // west
  ];

  for (let k = 0; k < points.length - 1; k++) {
    // 从每 2 个连续点创建一条线
    const tempLine = { fromPoint: points[k], toPoint: points[k + 1] };
    // 查看该线是否与 boundingRect 边框上的任何线相交
    for (let i = 0; i < lines.length; i++) {
      if (lineIntersectsLine(tempLine, lines[i])) {
        return true;
      }
    }
  }
  // 检查封闭图形
  if (closedPolyline) {
    // 最后点-第一个点
    const tempLine1 = { fromPoint: points[points.length - 1], toPoint: points[0] };
    for (let j = 0; j < lines.length; j++) {
      if (lineIntersectsLine(tempLine1, lines[j])) {
        return true;
      }
    }
  }
  return false;
}
/**
 * 判断线是否相交
 */
function lineIntersectsLine(l1, l2) {
  // 如果两条线段相交,那么对于第一条线段来说(由p1和p2为端点)p3和p4必然是分别在它两边的.
  // 同时,对于第二条线段来说(由p3和p4为端点),p1和p2也必然是在第二条线段的两边的
  // 结论：判断线相交即只需证明两个点分别在一条直线的两边
  const p1 = l1.fromPoint;
  const p2 = l1.toPoint;
  const p3 = l2.fromPoint;
  const p4 = l2.toPoint;
  let v1 = { x: p1.x - p3.x, y: p1.y - p3.y };
  let v2 = { x: p2.x - p3.x, y: p2.y - p3.y };
  let v3 = { x: p4.x - p3.x, y: p4.y - p3.y };
  // 计算v1×v3和v2×v3的叉乘值，利用叉乘得出来的结果来指导夹角的方向
  // v1×v3和v2×v3两个结果如果是同号的,就说明,两个点在线段的同一侧,如果是异号的,说明,两个点在线段的不同侧
  const cross = vectorCross(v1, v3) * vectorCross(v2, v3);
  // 用同样的方式判断一下以p1->p2作为基准线,判断p3和p4是否在两边
  v1 = { x: p3.x - p1.x, y: p3.y - p1.y };
  v2 = { x: p4.x - p1.x, y: p4.y - p1.y };
  v3 = { x: p2.x - p1.x, y: p2.y - p1.y };
  const cross1 = vectorCross(v1, v3) * vectorCross(v2, v3);

  // 以两条线为基准计算出的 cross值均小于0（即异号），则两条线相交
  return cross <= 0 && cross1 <= 0;
}

/**
 * 对由点组成的正交路径进行评分，选择更少周转的解决方案
 * 3个点为一组进行对比
 */
function scorePath(v) {
  if (v.length <= 2) {
    return -1;
  }
  let score = 0;
  for (let i = 1; i < v.length - 1; i++) {
    if (v[i - 1].x == v[i].x && v[i].x == v[i + 1].x) {
      // 在同一个垂直方向
      // 判断三点y走向是否为同一方向
      if (normalValue(v[i + 1].y - v[i].y) == normalValue(v[i].y - v[i - 1].y)) {
        score += 1;
      } else {
        // 不同方向则直接废弃
        return -1;
      }
    } else if (v[i - 1].y == v[i].y && v[i].y == v[i + 1].y) {
      // 在同一水平线上
      // 判断三点x走向是否为同一方向
      if (normalValue(v[i + 1].x - v[i].x) == normalValue(v[i].x - v[i - 1].x)) {
        // 同一方向
        score += 1;
      } else {
        // // 不同方向则直接废弃
        return -1;
      }
    } else {
      // 不在同一垂直或水平，直接废弃
      score -= 1;
    }
  }
  return score;
}

/**
 * 计算与节点相交的矩形数据
 */
export function calculateBoundingBox(node: TopoNode) {
  const centerX = node.location.x;
  const centerY = node.location.y;
  const diffX = node.size.width / 2;
  const diffY = node.size.height / 2;
  return {
    bc: [centerX, centerY + diffY],
    bl: [centerX - diffX, centerY + diffY],
    br: [centerX + diffX, centerY + diffY],
    center: [centerX, centerY],
    lc: [centerX - diffX, centerY],
    rc: [centerX + diffX, centerY],
    tc: [centerX, centerY - diffY],
    tl: [centerX - diffX, centerY - diffY],
    tr: [centerX + diffX, centerY - diffY],
    diffY,
    diffX,
  };
}
