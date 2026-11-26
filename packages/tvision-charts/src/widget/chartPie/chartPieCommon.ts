import { getPointsFromRect, quicklyForEach } from '../../utils/commonUtil';
import Rect from '../../interface/Rect';
// import RotateTextRender from '../../render/rotateTextRender';
import { ChartPie } from './chartPie';
import { LineJoinTextRender } from './chartPieGroupExtends';

export interface Id2TextRenderObjectItem {
  pie: ChartPie;
  angles: { center: number },
  render: LineJoinTextRender;
  visible: boolean;
  // text: string;
  radiusOuter: number;
  rect?: Rect;
  tempRect?: Rect;
  horizontal?: 'left'| 'right';
  vertical?: 'top' | 'bottom';
}

export type Id2TextRenderMap = Record<string, Id2TextRenderObjectItem>;

/**
 * bottomRect顶端距topRect底端y方向距离
 *
 * @param topRect
 * @param bottomRect
 */
export function getRectYDistance(topRect, bottomRect) {
  const height = topRect.height || 0;
  return bottomRect.y - topRect.y - height;
}

/**
 * 计算矩形数组构成的外接圆半径
 */
export function computeRadiusFromRect(centerX, centerY, rectArray) {
  let rSquare = 0;
  quicklyForEach(rectArray, (rect) => {
    const points = getPointsFromRect(rect);
    quicklyForEach(points, (p) => {
      const xLength = p.x - centerX;
      const yLength = p.y - centerY;
      const value = xLength * xLength + yLength * yLength;
      if (value > rSquare) {
        rSquare = value;
      }
    });
  });
  return Math.sqrt(rSquare);
}

function getHorizontal(pos, circle) {
  if (pos.x < circle.x) {
    // 在圆心左侧
    return 'left';
  }
  // 在圆心右侧
  return 'right';
}

export function normalAngle(angle) {
  while (angle < 0) {
    // eslint-disable-next-line no-param-reassign
    angle += Math.PI * 2;
  }
  while (angle > Math.PI * 2) {
    // eslint-disable-next-line no-param-reassign
    angle -= Math.PI * 2;
  }
  return angle;
}


function getQuadrant(angle) {
  // eslint-disable-next-line no-param-reassign
  angle = normalAngle(angle);
  if (angle >= Math.PI / 2 && angle < Math.PI) {
    return 2;
  }
  if (angle >= Math.PI && angle < (3 * Math.PI) / 2) {
    return 3;
  }
  if (angle >= (3 * Math.PI) / 2 && angle < Math.PI * 2) {
    return 4;
  }
  return 1;
}


export function calculateTextPosition(array: Array<Id2TextRenderObjectItem>, centerX, centerY, radius) {
  quicklyForEach(array, (ele) => {
    const item = ele;
    const angle = item.angles.center;
    const x = radius * Math.cos(angle) + centerX;
    const y = radius * Math.sin(angle) + centerY;
    const textRender = item.render;
    const horizontal = getHorizontal({ x, y }, { x: centerX, y: centerY });
    textRender.calculateSize();
    item.horizontal = horizontal;
    let textAlign;
    if (horizontal === 'left') {
      textAlign = 'right';
    } else {
      textAlign = 'left';
    }

    const quadrant = getQuadrant(item.angles.center);
    if (quadrant == 1 || quadrant == 2) {
      item.vertical = 'bottom';
    } else {
      item.vertical = 'top';
    }
    textRender.setPosition(x, y, textAlign, 'middle');
    item.rect = textRender.getRect();
  });
}
