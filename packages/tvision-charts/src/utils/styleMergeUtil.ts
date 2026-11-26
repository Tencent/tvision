import IRenderItem from '../interface/iRenderItem';
import { TextStyle } from './FontProperty';
import { checkPoint, checkSize, cloneArray, convertPercent, convertToNum, extractObjByKeys, getByPath, getKeepScale, getMax, getMin, isNoneValue, isNum, isPercent, isString, quicklyFindInArray, quicklyForEach, simpleFilter, trim } from './commonUtil';
import { ALL_SUPPORT_PROPERTIES, STYLE_STR, INHERIT_STYLE_STR, HEIGHT_STR, MIN_HEIGHT_STR, MAX_HEIGHT_STR, WIDTH_STR, MIN_WIDTH_STR, MAX_WIDTH_STR, PADDING_STR, PADDING_STYLE_PROPERTIES, BORDER_RADIUS_PROPERTIES, BORDER_TOP_LEFT_RADIUS_STR, BORDER_TOP_RIGHT_RADIUS_STR, BORDER_BOTTOM_RIGHT_RADIUS_STR, BORDER_BOTTOM_LEFT_RADIUS_STR, BORDER_RADIUS_STR, COMPUTED_STYLE_STR, NodeStyleStatus, INHERIT_HOVER_STYLE_STR, HOVER_STYLE_STR, INHERIT_SELECTED_STYLE_STR, SELECTED_STYLE_STR, INHERITABLE_PROPERTIES, BACKGROUND_POSITION_STR, BACKGROUND_SIZE_STR, BACKGROUND_POSITION_X, BACKGROUND_POSITION_Y } from './constant';
import { calculatePosition, getPaddingFromArray } from './drawUtil';
import Rect, { RectSize } from '../interface/Rect';

export type TChartCSSProperty = TextStyle;

// export function getStyleMergeByKeys(
//   parentStyle: TChartCSSProperty,
//   style: TChartCSSProperty,
//   keys: string[],
// ): any {
//   const result = {};
//   quicklyForEach(keys, (key) => {
//     if (key) {
//       const value = style?.[key];
//       const pValue =  parentStyle?.[key];
//       if (!isNoneValue(value)) {
//         result[key] = value;
//       } else if (!isNoneValue(pValue)) {
//         result[key] = pValue;
//       }
//     }
//   });
//   return result;
// }

export function mergeStyleProperty(keys: string[], ...objectArray: any[]): any {
  const result = {};
  const newArray = cloneArray(objectArray);
  newArray.reverse();
  quicklyForEach(keys, (key) => {
    quicklyFindInArray(newArray, (item) => {
      const v = item?.[key];
      if (!isNoneValue(v)) {
        result[key] = v;
        return true;
      }
    });
  });
  return result;
}

export function cssMinMaxRule(data: {
  min?: number;
  max?: number;
  value?: number;
}) {
  const { min, max, value } = data;
  if (!isNum(max)) {
    return getMax(value, min, 0) as number;
  }
  if (!isNum(min)) {
    return getMin(value, max, 0) as number;
  }
  if (value > max && max > min) {
    return max;
  }
  if (value > min && min > max) {
    return min;
  }
  if (min > value && value > max) {
    return min;
  }
  if (min > max && max > value) {
    return min;
  }
  if (max > value && value > min) {
    return value;
  }
  if (max > min && min  > value) {
    return min;
  }

  return value > 0 ? value : 0;
}


export function getCSSSize(style: any, isHorizontal: boolean): {
  min?: number | string;
  max?: number | string;
  value?: number | string;
} {
  let m = {
    min: MIN_HEIGHT_STR,
    max: MAX_HEIGHT_STR,
    value: HEIGHT_STR,
  };

  if (isHorizontal) {
    m = {
      min: MIN_WIDTH_STR,
      max: MAX_WIDTH_STR,
      value: WIDTH_STR,
    };
  }
  const result = {};
  Object.keys(m).forEach((k) => {
    const key = m[k];
    const value = getByPath(style, [key]);
    result[k] = value;
  });
  return result;
}

export function computeCSSize<T>(style: any, max, computeWidth: boolean, defaultValue: T): number | T {
  const cssSize = getCSSSize(style, computeWidth);
  const all = convertToNum(max, 0);
  const data = {};
  Object.keys(cssSize).forEach((k) => {
    const value = cssSize[k];
    const num = convertPercent(all, value) as number;
    if (isNum(num)) {
      data[k] = num;
    }
  });

  return cssSizeHasValue(style, computeWidth) ?  cssMinMaxRule(data) : defaultValue;
}

export function cssSizeHasValue(style, computeWidth: boolean) {
  const cssSize = getCSSSize(style, computeWidth);
  const values: Array<number | string | undefined> = Object.keys(cssSize).map(key => cssSize[key]);
  const hasValue = quicklyFindInArray(values, (value) => {
    if (isPercent(value)) {
      return true;
    }
    if (isNum(value)) {
      return true;
    }
  }) || false;
  return hasValue;
}

/**
 *
 * @param value
 * @param paddingKey 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'
 * @returns
 */
export function getPadding(value: any, paddingKey: string): string | number | undefined {
  const v = getByPath(value, [paddingKey]);
  if (!isNoneValue(v)) {
    return v;
  }
  return getByPath(getPaddingFromArray(value), paddingKey);
}

export function queryTargetStyle(target: IRenderItem) {
  return target?.getProps?.([COMPUTED_STYLE_STR]) || {};
}

export function getInitStyleFromConfig(parent: IRenderItem, styleConfig) {
  const style =  extractObjByKeys(getByPath(styleConfig, [STYLE_STR]), ALL_SUPPORT_PROPERTIES);
  const inheritStyle = mergeStyleProperty(
    INHERITABLE_PROPERTIES,
    parent?.getProps?.([INHERIT_STYLE_STR]), style,
  );

  const selectedStyleOrigin = extractObjByKeys(getByPath(styleConfig, [SELECTED_STYLE_STR]), ALL_SUPPORT_PROPERTIES);
  const selectedStyle = mergeStyleProperty(ALL_SUPPORT_PROPERTIES, style, selectedStyleOrigin);
  const inheritSelectedStyle = mergeStyleProperty(
    INHERITABLE_PROPERTIES,
    parent?.getProps?.([INHERIT_SELECTED_STYLE_STR]),
    selectedStyle,
  );

  const hoverStyleOrigin = extractObjByKeys(getByPath(styleConfig, [HOVER_STYLE_STR]), ALL_SUPPORT_PROPERTIES);
  const hoverStyle = mergeStyleProperty(ALL_SUPPORT_PROPERTIES, style, hoverStyleOrigin);
  const inheritHoverStyle = mergeStyleProperty(
    INHERITABLE_PROPERTIES,
    parent?.getProps?.([INHERIT_HOVER_STYLE_STR]),
    hoverStyle,
  );

  const result = {
    style,
    inheritStyle,
    selectedStyle,
    inheritSelectedStyle,
    hoverStyle,
    inheritHoverStyle,
  };

  return result;
}

export  function  setTargetInitStyle(target: IRenderItem, {
  style = null,
  inheritStyle = null,
  selectedStyle = null,
  inheritSelectedStyle = null,
  hoverStyle = null,
  inheritHoverStyle = null,
} = {}) {
  if (target) {
    target.setProps([STYLE_STR], style);
    target.setProps([INHERIT_STYLE_STR], inheritStyle);
    target.setProps([SELECTED_STYLE_STR], selectedStyle);
    target.setProps([INHERIT_SELECTED_STYLE_STR], inheritSelectedStyle);
    target.setProps([HOVER_STYLE_STR], hoverStyle);
    target.setProps([INHERIT_HOVER_STYLE_STR], inheritHoverStyle);
  }
}

export function computeTargetStyle(target: IRenderItem, status: NodeStyleStatus = NodeStyleStatus.Normal) {
  if (target) {
    let inheritStyle;
    let style;
    inheritStyle = target.getProps([INHERIT_STYLE_STR]);
    style = target.getProps([STYLE_STR]);
    if (status === NodeStyleStatus.Hover) {
      inheritStyle = target.getProps([INHERIT_HOVER_STYLE_STR]);
      style = target.getProps([HOVER_STYLE_STR]);
    } else if (status === NodeStyleStatus.Selected) {
      inheritStyle = target.getProps([INHERIT_SELECTED_STYLE_STR]);
      style = target.getProps([SELECTED_STYLE_STR]);
    }
    return mergeStyleProperty(ALL_SUPPORT_PROPERTIES, inheritStyle, style);
  }
}

export function setTargetComputedStyle(target: IRenderItem, resultStyle = {}) {
  target?.setProps?.([COMPUTED_STYLE_STR], resultStyle);
}

export function getTargetComputedStyle(target: IRenderItem) {
  return target?.getProps?.([COMPUTED_STYLE_STR]);
}


export function mergerPadding(style) {
  const arrayPadding = getByPath(style, [PADDING_STR]);
  const mapPadding1: any = getPaddingFromArray(arrayPadding);
  const mapPadding2 = extractObjByKeys(style, PADDING_STYLE_PROPERTIES);
  const result = mergeStyleProperty(PADDING_STYLE_PROPERTIES, mapPadding1, mapPadding2);
  return result;
}

export function computeBorderRadius(styleOrNumberOrPercent: any = {}, rectSize: RectSize): {
  [BORDER_TOP_LEFT_RADIUS_STR]: number;
  [BORDER_TOP_RIGHT_RADIUS_STR]: number;
  [BORDER_BOTTOM_RIGHT_RADIUS_STR]: number;
  [BORDER_BOTTOM_LEFT_RADIUS_STR]: number;
} {
  const obj = extractObjByKeys(styleOrNumberOrPercent, BORDER_RADIUS_PROPERTIES);
  const all = getMin(rectSize.height, rectSize.width) || 0;
  const halfNum = all / 2;
  let oneRadius = 0;
  if (isNum(styleOrNumberOrPercent) || isPercent(styleOrNumberOrPercent)) {
    oneRadius = styleOrNumberOrPercent;
  } else {
    const oneRadiusFromObject = getByPath(styleOrNumberOrPercent, [BORDER_RADIUS_STR]);
    if (isNum(oneRadiusFromObject) || isPercent(oneRadiusFromObject)) {
      oneRadius = oneRadiusFromObject;
    }
  }

  const oneRadiusVal = convertPercent(all, oneRadius, 0);
  const oneRadiusValue = oneRadiusVal > halfNum ? halfNum : getMax(oneRadiusVal, 0) as number;

  const result1: any = {
    [BORDER_TOP_LEFT_RADIUS_STR]: oneRadiusValue,
    [BORDER_TOP_RIGHT_RADIUS_STR]: oneRadiusValue,
    [BORDER_BOTTOM_RIGHT_RADIUS_STR]: oneRadiusValue,
    [BORDER_BOTTOM_LEFT_RADIUS_STR]: oneRadiusValue,
  };

  const result2 = {};
  BORDER_RADIUS_PROPERTIES.forEach((key) => {
    const v = obj[key];
    const val = convertPercent(all, v, undefined);
    const value = val > halfNum ? halfNum : val;
    result2[key] = value;
  });
  const result = mergeStyleProperty(BORDER_RADIUS_PROPERTIES, result1, result2);
  return result;
}

export function getImageUrl(str: string): string | undefined {
  if (!isString(str)) {
    return;
  }
  if (/^\s*url\(.+\)\s*$/i.test(str)) {
    const tmpStr: string = trim(str);
    return tmpStr.substring(4, tmpStr.length - 1);
  }

  return str;
}

export interface BackgroundImagePosData{
  [BACKGROUND_POSITION_STR]: number[];
  [BACKGROUND_SIZE_STR]: number[];
}

export function getBackgroundImagePosData(style, imageSize: RectSize, parentRect: Rect) {
  if (!checkSize(imageSize)) {
    return;
  }
  const positionStr = trim(getByPath(style, [BACKGROUND_POSITION_STR]));
  const sizeStr = trim(getByPath(style, [BACKGROUND_SIZE_STR]));
  let positionXStr = getByPath(style, [BACKGROUND_POSITION_X]);
  if (isString(positionXStr)) {
    positionXStr = positionXStr.replace('px', '');
  }
  let positionYStr = getByPath(style, [BACKGROUND_POSITION_Y]);
  if (isString(positionYStr)) {
    positionYStr = positionYStr.replace('px', '');
  }
  let positionX;
  let positionY;
  const newPos = { x: parentRect.x, y: parentRect.y };
  let newSize = imageSize;

  if (isString(sizeStr)) {
    const sizeArray = simpleFilter(sizeStr.split(' ').map(item => trim(item)), (str) => {
      if (str) {
        return str;
      }
    });
    if (/^cover$/i.test(sizeArray[0])) {
      newSize =  getKeepScale(newSize, parentRect, true);
    } else if (/^contain$/i.test(sizeArray[0])) {
      newSize = getKeepScale(imageSize, parentRect, false);
    } else {
      const tempSize = { width: undefined, height: undefined };
      if (sizeArray.length === 1) {
        sizeArray.push(sizeArray[0]);
      }
      quicklyFindInArray(sizeArray, (str) => {
        if (isNoneValue(tempSize.width)) {
          tempSize.width = convertPercent(parentRect.width, str);
        } else {
          tempSize.height = convertPercent(parentRect.height, str);
        }
      });
      if (checkSize(tempSize)) {
        newSize = tempSize;
      }
    }
  }

  if (isString(positionStr)) {
    const posArray: string[] = positionStr.split(' ').map(item => trim(item));
    if (posArray?.length === 1) {
      posArray.push(posArray[0]);
    }
    if (['left', 'center', 'right'].includes(posArray[0])) {
      const align = {
        vertical: 'middle',
        horizontal: posArray[0],
      };
      newPos.x = convertToNum(calculatePosition(parentRect, newSize, align, align).x, parentRect.x);
    } else {
      positionX = convertPercent(parentRect.width, posArray[0].replace('px', ''));
    }

    if (['top', 'center', 'bottom'].includes(posArray[1])) {
      const align = {
        vertical: posArray[1],
        horizontal: 'middle',
      };
      newPos.y = convertToNum(calculatePosition(parentRect, newSize, align, align), parentRect.y);
    } else {
      positionY = convertPercent(parentRect.height, posArray[1].replace('px', ''));
    }
  }

  positionX = convertPercent(parentRect.width, positionXStr, positionX);
  positionY = convertPercent(parentRect.width, positionYStr, positionY);

  if (isNum(positionX)) {
    newPos.x = parentRect.x + positionX;
  }
  if (isNum(positionY)) {
    newPos.y = parentRect.y + positionY;
  }

  if (checkSize(newSize) && checkPoint(newPos)) {
    return {
      ...newSize,
      ...newPos,
    };
  }
}
