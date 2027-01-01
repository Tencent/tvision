
/**
 * Tvision风格默认tooltip
 * 单组数据：标记点 + 标签(x值、类目) + 数据(y值)
 * 多组数据：
 *  - 标题（x值）
 *  - 多行内容：标记点 + 标签(数据系列名称) + 数据(y值)
 */
import {
  CHART_FONT_FAMILY,
  LEGEND_ICON_CIRCLE_HEIGHT,
  LEGEND_ICON_CIRCLE_WIDTH,
  LEGEND_ICON_RECT_HEIGHT,
  LEGEND_ICON_RECT_WIDTH,
  LEGEND_ICON_SQUARE_HEIGHT,
  LEGEND_ICON_SQUARE_WIDTH,
  TOOLTIP_ICON_MARGIN,
  TOOLTIP_ITEM_MARGIN_VERTICAL,
  TOOLTIP_TEXT_COLOR,
  TOOLTIP_TEXT_FONT_SIZE,
  TOOLTIP_TEXT_MARGIN,
  TOOLTIP_TEXT_NUMBER_COLOR,
  TOOLTIP_TITLE_COLOR,
  TOOLTIP_TITLE_FONT_SIZE,
  TOOLTIP_TITLE_MARGIN,
} from 'tvision-token';

type DefaultTooltipFormatter = (style: {
  titleColor?: string;
  textColor?: string;
  valueColor?: string;
}, data: {
    header?: string;
    list: Array<string | string[]>;
  }) => string;

export const getDefaultTooltipFormatter: DefaultTooltipFormatter = (style, data) => {
  const fontFamily = CHART_FONT_FAMILY;
  const thead = data.header
    ? `<tr style="color:${style.titleColor};font-weight:600;line-height:1;font-size:${TOOLTIP_TITLE_FONT_SIZE}px;">
      <td colspan="${data.list[0]?.length || 0}" style="padding-bottom:${TOOLTIP_TITLE_MARGIN}px">
        <span style="vertical-align:middle;">${data.header}</span>
      </td>
    </tr>` : '';
  const tbody = data?.list?.map?.((data, index) => {
    if (typeof data === 'string') {
      return data;
    }
    if (!data.length) return '';
    const paddingTop = index > 0 ? TOOLTIP_ITEM_MARGIN_VERTICAL : 0;
    const value = data[data.length - 1];
    return `<tr style="font-size:${TOOLTIP_TEXT_FONT_SIZE}px;line-height:1;color:${style.textColor};vertical-align:bottom;">
      ${data.slice(0, -1).map(item => `<td style="vertical-align:middle;padding-top:${paddingTop}px">
        <span style="vertical-align:middle;">${item}</span>
      </td>`).join('')}
      <td style="vertical-align:middle;padding-top:${paddingTop}px;color:${style.valueColor}">
        <span style="vertical-align:middle;font-weight:700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>
      </td>
    </tr>`;
  }).join('');
  const content = tbody && `${thead}${tbody}`;
  return content
    ? `<table style="font-family:${fontFamily};border-collapse:collapse;">
      <tbody>
        ${content}
      </tbody>
    </table>` : '';
};
/** 浅色主题的tooltip formatter */
export const getDefaultLightTooltipFormatter = getDefaultTooltipFormatter.bind(null, {
  titleColor: TOOLTIP_TITLE_COLOR,
  textColor: TOOLTIP_TEXT_COLOR,
  valueColor: TOOLTIP_TEXT_NUMBER_COLOR,
});

const UNSAFE_CSS_COLOR_REG = /["'`<>;{}\\]|url\s*\(|expression\s*\(/i;

/**
 * 清洗将插入 style 属性的颜色：含注入字符返回空串，否则转义 &
 */
const sanitizeCssColor = (color: unknown): string => {
  if (!color) return '';
  const c = String(color);
  if (UNSAFE_CSS_COLOR_REG.test(c)) return '';
  return c.replace(/&/g, '&amp;');
};

/**
 * 获取tooltip默认的数据标记点html
 */
export const getDefaultTooltipMarker = ({ seriesType, color: rawColor }) => {
  let style = '';
  // 对齐 MR !417 code-review 2.2：颜色会被直接拼进 style 属性，
  // 含引号 / 尖括号 / 分号 / 花括号 / url() 等注入字符时丢弃，其余再做 & 转义
  const color = sanitizeCssColor(rawColor);
  if (!color) return '';
  switch (seriesType) {
    case 'line':
    case 'radar':
      style = `width:${
        LEGEND_ICON_RECT_WIDTH
      }px;height:${
        LEGEND_ICON_RECT_HEIGHT
      }px;margin-right:${TOOLTIP_ICON_MARGIN}px`;
      break;
    case 'pie':
    case 'scatter':
      style = `width:${
        LEGEND_ICON_CIRCLE_WIDTH
      }px;height:${
        LEGEND_ICON_CIRCLE_HEIGHT
      }px;border-radius:${
        LEGEND_ICON_CIRCLE_WIDTH
      }px;margin-right:${TOOLTIP_ICON_MARGIN}px`;
      break;
    default:
      style = `width:${
        LEGEND_ICON_SQUARE_WIDTH
      }px;height:${
        LEGEND_ICON_SQUARE_HEIGHT
      }px;margin-right:${TOOLTIP_ICON_MARGIN}px`;
      break;
  }
  return style ? `<span style="display:inline-block;vertical-align:middle;background-color:${color};${style}"></span>` : '';
};
