/* eslint-disable no-param-reassign */
import { quicklyForEach, uuid } from '../../utils/commonUtil';
import { getDefaultFlameTheme } from '../../theme';
import { FlameItemStyle, Hue } from '../../export/series/flame';
import { FlameRectItem } from './chartFlame';

/**
 * 根据火焰图数据以及rectHeight，计算火焰图本身所需大小
 * @param {*} data 火焰图数据
 * @param {*} flameHeight 火焰图每个方块大小 rectHeight + rectPadding
 */
export const calculateFlameHeight = (data, flameHeight) => {
  if (!data) return 0;
  const layers = calculateFlameMaxLayers(data);
  return layers * flameHeight;
};

/**
 * 根据火焰图数据以及图层高度，计算火焰图中每个方块实际大小
 * @param {*} data 火焰图数据
 * @param {*} height 火焰图大小（除去padding）
 * @param {*} rectHeight 火焰图设定每个方块大小
 * @param {*} minHeight 火焰图设定每个方块最小高度
 */
export const calculateRectHeight = (data, height, { rectHeight, rectPadding, minHeight }) => {
  if (!data) return 0;
  const layers = calculateFlameMaxLayers(data);
  return Math.min(rectHeight, Math.max(minHeight, (height - layers * rectPadding) / layers));
};


/**
 * 根据火焰图数据计算层数
 * @param {*} data 火焰图数据
 */
export const calculateFlameMaxLayers = (data) => {
  if (!data) return 0;
  generateFlameId(data);
  // 计算层数
  let layer = 1;
  const layers: number[] = [];
  const calculated = {
    [data.id]: true,
  };
  const calculateLayer = (c) => {
    if (!calculated[c?.parentId])  {
      layer = layer + 1;
      calculated[c?.parentId] = true;
    }
    if (!c.children?.length) {
      // 已至尾节点
      calculated[c?.id] = true;
      layers.push(layer);
      return;
    }
    quicklyForEach(c?.children, (d, i) => {
      calculateLayer(d);
      // 此层已结束，回归上层计算，layer - 1
      if (i === c?.children.length - 1) {
        layer = layer - 1;
      }
    });
  };
  data?.children?.forEach((c) => {
    layer = 1;
    calculateLayer(c);
  });
  return Math.max(...layers) + 1;
};

/**
 * 根据火焰图数据生成id，并生成parentMap
 * @param {*} data 火焰图数据
 */
export const generateFlameId = ((data) => {
  // child: [parentIds]
  const parentMap = {};
  // 为data生成id
  const generateId = ((current) => {
    if (!current) return;
    if (!current.id) {
      current.id = uuid();
    }
    if (!parentMap[current.id]) {
      parentMap[current.id] = [];
    }
    parentMap[current.id].push(current.parentId);
    current?.children?.forEach((child) => {
      child.parentId = current.id;
      generateId(child);
    });
  });
  generateId(data);
  return { parentMap };
});


function generateHash(name) {
  // Return a vector (0.0->1.0) that is a hash of the input string.
  // The hash is computed to favor early characters over later ones, so
  // that strings with similar starts have similar vectors. Only the first
  // 6 characters are considered.
  const MAX_CHAR = 6;

  let hash = 0;
  let maxHash = 0;
  let weight = 1;
  const mod = 10;

  if (name) {
    for (let i = 0; i < name.length; i++) {
      if (i > MAX_CHAR) {
        break;
      }
      hash += weight * (name.charCodeAt(i) % mod);
      maxHash += weight * (mod - 1);
      weight *= 0.50;
    }
    if (maxHash > 0) {
      hash = hash / maxHash;
    }
  }
  return hash;
}

export function generateColorVector(name) {
  let vector = 0;
  if (name) {
    const nameArr = name.split('`');
    if (nameArr.length > 1) {
      name = nameArr[nameArr.length - 1]; // drop module name if present
    }
    name = name.split('(')[0]; // drop extra info
    vector = generateHash(name);
  }
  return vector;
}

/**
 *
 * @param rect 当前矩形对象
 * @param color 自定义色值序列
 * @param hue 色调
 * @param itemStyle 自定义样式
 * @param isDark 深浅主题
 * @returns
 */
// eslint-disable-next-line max-len
export function calculateColor(rect: FlameRectItem, color: Array<string>, hue: Hue, itemStyle: FlameItemStyle, isDark: boolean) {
  const vector = generateColorVector(rect.name);
  const theme = getDefaultFlameTheme();
  const colors = hue === 'cold' ? theme.coldColors : theme.defaultColors;
  // 优先采用options中配置的color
  // eslint-disable-next-line max-len
  const actColors = color?.length ? color : (isDark ? colors?.slice(0, colors.length - 2) : colors?.slice(2));
  // 深色模式由于从最浅色值开始，这里flag + 1
  const flag = 4 + (+isDark);
  const index = Math.floor((vector * actColors.length)) % actColors.length;

  return {
    fillColor: actColors[index],
    labelColor: rect.labelColor || itemStyle?.calcLabelColor?.(rect, index) || (index > flag ? '#fff' : ''),
  };
}
