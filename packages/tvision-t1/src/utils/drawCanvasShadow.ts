import Rect from '../interface/Rect';
import { convertToNum, getPxReg, getRectCenter, isNum, moveRectCenter, trim } from './commonUtil';
import { H_SHADOW_STR, SHADOW_BLUR_STR, SHADOW_COLOR_STR, SHADOW_INST_STR, SHADOW_SPREAD_STR, V_SHADOW_STR } from './constant';
import { mergeRect, rectAddPaddings, validateRect } from './drawUtil';

export interface CSSShadowStyle {
  [H_SHADOW_STR]?: number;
  [V_SHADOW_STR]?: number;
  [SHADOW_BLUR_STR]?: number;
  [SHADOW_SPREAD_STR]?: number;
  [SHADOW_COLOR_STR]?: string;
}

export function buildCSSShadowStyle(boxShadow: string): CSSShadowStyle {
  const numArr = [];
  const shadowStyle: CSSShadowStyle = {};
  if (typeof boxShadow === 'string') {
    const temp = boxShadow.split(' ');
    let isInset = false;
    for (let i = 0; i < temp.length; i++) {
      let str = trim(temp[i]);
      if (getPxReg().test(str)) {
        str = str.replace(/(\s)(px)/i, '');
        numArr.push(convertToNum(str, 0));
      } else if (isNum(str)) {
        numArr.push(str);
      } else if (str === SHADOW_INST_STR) {
        isInset = false;
        console.log('inset', isInset);
      } else {
        shadowStyle[SHADOW_COLOR_STR] = str;
      }
    }
    if (numArr.length > 3) {
      shadowStyle[H_SHADOW_STR] = numArr[0];
      shadowStyle[V_SHADOW_STR] = numArr[1];
      shadowStyle[SHADOW_BLUR_STR] = numArr[2];
      shadowStyle[SHADOW_SPREAD_STR] = numArr[3];
    }
  }

  return shadowStyle;
}

export function computeRectOfShadow(rect: Rect, style: CSSShadowStyle): Rect | undefined {
  let padding = 0;
  if (validateRect(rect)) {
    const oldCenter = getRectCenter(rect);
    const newCenter = { ...oldCenter };
    if (isNum(style[SHADOW_BLUR_STR])) {
      padding = style[SHADOW_BLUR_STR];
    }
    const xOffset = style[H_SHADOW_STR];
    const yOffset = style[V_SHADOW_STR];
    if (isNum(xOffset)) {
      newCenter.x = newCenter.x + xOffset;
    }
    if (isNum(yOffset)) {
      newCenter.y = newCenter.y + yOffset;
    }
    const newRect = rectAddPaddings(rect, padding);
    moveRectCenter(newRect, newCenter);
    return newRect;
  }
}

export function getRectShadowRect(rect: Rect, style: CSSShadowStyle): Rect | undefined {
  return mergeRect(rect, computeRectOfShadow(rect, style));
}


export function setCanvasShadow(ctx: CanvasRenderingContext2D, style?: CSSShadowStyle) {
  if (ctx && style) {
    if (isNum(style[H_SHADOW_STR])) {
      ctx.shadowOffsetY = style[H_SHADOW_STR];
    }

    if (isNum(style[V_SHADOW_STR])) {
      ctx.shadowOffsetX = style[V_SHADOW_STR];
    }

    if (isNum(style[SHADOW_BLUR_STR])) {
      ctx.shadowBlur = style[SHADOW_BLUR_STR];
    }
    if (style[SHADOW_COLOR_STR]) {
      ctx.shadowColor = style[SHADOW_COLOR_STR];
    }
  }
}
