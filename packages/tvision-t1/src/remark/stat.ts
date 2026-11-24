import BasicRenderItem from '../render/BasicRenderItem';
import RotateTextRender from '../render/rotateTextRender';
import { DEFAULT_FONT_FAMILY } from '../utils/constant';
import { getTextSize, getTextWidth, mergeRect } from '../utils/drawUtil';
import { get } from '../utils/commonUtil';
import DataContainer from '../dataContainer';
import { OptionManager } from '../option/optionManager';
import CoordinateControl from '../coordinate/coordinateControl';

// 最小图表宽度：极窄容器下 horizontalLimit 可能被减成负数，兜底一个下限，
// 避免字号被一路压到 0（对齐 v2 f9c03ace「fix(stat): 修复宽扁卡片右侧留白时数值字号被压小的问题」）
const MIN_CHART_WIDTH = 20;


export class StatRenderItem extends BasicRenderItem {
  centerTextRender: RotateTextRender;
  unitTextRender: RotateTextRender;
  titleTextRender: RotateTextRender;
  dataContainer: DataContainer;
  optionManager: OptionManager;
  coordinateControl: CoordinateControl;
  constructor(dataContainer: DataContainer, optionManager: OptionManager, coordinateControl: CoordinateControl) {
    super();
    this.dataContainer = dataContainer;
    this.optionManager = optionManager;
    this.coordinateControl = coordinateControl;
  }
  public calculateStat() {
    // 绘制统计信息
    const stat = this.optionManager.getFromOption('stat');
    const label = get(stat, 'label.value');
    if (label === undefined) {
      return;
    }

    const pipelines = this.dataContainer.getPipelines();
    const color =  get(pipelines, '0.color'); // const color = pipelines?.[0].color;
    // 统计文本水平对齐方式：'center' 居中（默认）| 'left' 左对齐
    // （对齐 v2 b33c3204「feat: stat增加支持配置项textAlign」：
    //  v2 此段位于 chart.ts 的 drawStatTextAction，master 已随 stat 重构迁移到本文件）
    const textAlign = get(stat, 'textAlign') || 'center';
    const statInfo = {
      title: get(stat, 'title.value'),
      value: get(stat, 'label.value'),
      labelFontSize: get(stat, 'label.size'),
      formatter: get(stat, 'label.formatter'),
      color: get(stat, 'label.color') || color,
      showArea: get(stat, 'showArea'),
      unit: get(stat, 'unit'),
      titleColor: get(stat, 'title.color'),
      // title 字号：定制值优先，未配置时兜底 14
      // （对齐 v2 90c7b0a4「fix: 修复title定制的逻辑错误」：v2 此段在 chart.ts，
      //  master 已随 stat 重构迁移到本文件，改动位置不同、意图一致）
      // 原为 `get(stat, 'title.size') && 14`：定制 size（如 20）时求值恒为 14 —— 定制被丢弃；
      // 未配置时反而得到 undefined，走不到兜底 —— 与意图正好相反，故改为 ||
      titleFontSize: get(stat, 'title.size') || 14,
      // 文本 padding（对齐 v2 02ab0a92：stat.label.padding 定制大数字文本的留白，
      // 仅 padding[0] 作为 paddingTop 生效，其余方向仍为 0）
      padding: get(stat, 'label.padding'),
      textAlign,
    };
    const coordinate = this.coordinateControl.getCoordinate();
    if (!coordinate) {
      return;
    }
    const drawRect = coordinate.getCoordinateRect();
    // 左对齐时文本距坐标区域左边界的留白（对齐 v2 b33c3204「feat: stat增加支持配置项textAlign」）
    const leftPadding = 16;
    let labelRect;
    // showArea 默认为 true（未配置时走本分支），只有显式 false 才走小尺寸分支
    // （对齐 v2 eebaa904「优化数字统计组件的显示效果」）
    if (statInfo.showArea !== false) {
      labelRect = {
        x: textAlign === 'left' ? drawRect.x + leftPadding : drawRect.x + drawRect.width / 2,
        y: drawRect.y + drawRect.height / 2,
        height: (drawRect.height / 3) * 2,
        width: drawRect.width > drawRect.height ? (drawRect.height / 3) * 2 : (drawRect.width / 3) * 2,
      };
    } else {
      labelRect = {
        x: textAlign === 'left' ? drawRect.x + leftPadding : drawRect.x + drawRect.width / 2,
        y: drawRect.y + drawRect.height / 2,
        height: drawRect.height,
        width: drawRect.width > drawRect.height ? drawRect.height : drawRect.width,
      };
    }
    this.calculateText(labelRect, statInfo, drawRect);
    const titleRect = this.titleTextRender?.getRect();
    const unitRect = this.unitTextRender?.getRect();
    const centerRect = this.centerTextRender?.getRect();
    this.rect = mergeRect(mergeRect(titleRect, unitRect), centerRect);
  }

  getRect() {
    if (!this.rect) {
      this.calculateStat();
    }
    return this.rect;
  }

  draw(ctx) {
    this.centerTextRender?.draw(ctx);
    this.unitTextRender?.draw(ctx);
    this.titleTextRender?.draw(ctx);
  }
  private calculateText(drawReact, statInfo, chartReact) {
    this.titleTextRender = null;
    this.unitTextRender = null;
    this.centerTextRender = null;
    // 绘制统计的值
    let detailRect;
    const chartWidth = chartReact.width;
    // 左右两侧的安全留白 / value 与 unit 之间的间距
    // （对齐 v2 f9c03ace「fix(stat): 修复宽扁卡片右侧留白时数值字号被压小的问题」）
    const horizontalPadding = 16;
    const unitGap = 10;
    // 左对齐模式开关（对齐 v2 b33c3204「feat: stat增加支持配置项textAlign」）
    const isLeft = statInfo.textAlign === 'left';
    // 横向可用宽度。此前用 drawReact.width 判断溢出，而 drawReact 实际是 labelRect ——
    // 宽扁卡片（width > height）下它的 width 被 clamp 成 (height / 3) * 2，
    // 于是右边明明还有大片留白，字号却被按「高度」压小。改用 chartReact.width（真实卡宽）计算。
    // 左对齐时还要减掉文本起点相对卡片左边界的偏移，得到的才是不越界的真实可用宽度。
    const leftOffset = isLeft ? drawReact.x - chartReact.x : 0;
    const horizontalLimit = isLeft
      ? Math.max(chartWidth - leftOffset - horizontalPadding, MIN_CHART_WIDTH)
      : Math.max(chartWidth - horizontalPadding * 2, MIN_CHART_WIDTH);
    let fontSize = 32;
    // 可选字体大小
    // eslint-disable-next-line max-len
    const sizeArr = [
      10, 14, 16, 18, 20, 22,
      24, 26, 28, 32, 36, 46,
      60, 70, 80, 100, 110, 120,
      160, 180, 200, 240, 280, 320,
    ];
    const centerTextRender = new RotateTextRender();

    // 处理stat的value值是否需要格式化
    let contentValue = 0;
    if (statInfo.formatter) {
      contentValue = isNaN(statInfo.value) ? '-' : statInfo.formatter(statInfo.value);
    } else {
      contentValue = isNaN(statInfo.value) ? '-' : statInfo.value;
    }
    // 设置stat的value值的渲染样式
    centerTextRender.setText(contentValue);
    centerTextRender.setColor(statInfo.color);
    centerTextRender.setPaddingByMap({ paddingTop: statInfo?.padding?.[0] || 0,
      paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });

    // 设置默认字体大小，遍历sizeArr中的每个元素，根据stat的value/unit文本的尺寸进行判断，如果满足条件（确保文本不溢出），则选择当前size值作为字体大小，否则选择上一个size值
    sizeArr.every((size, i) => {
      // 字重由 bold(700) 降为 500（对齐 v2 e2b4bed0「feat: 适配新的主题」）
      centerTextRender.setFont(`normal 500 ${size}px ${DEFAULT_FONT_FAMILY}`);
      centerTextRender.calculateSize();
      detailRect = centerTextRender.getSize();
      const unitWidth = statInfo.unit ? getTextSize(statInfo.unit, `${size / 2}px ${DEFAULT_FONT_FAMILY}`).width : 0;
      const extraUnitGap = statInfo.unit ? unitGap : 0;
      // 横向溢出改按 horizontalLimit（真实卡宽）判断；
      // 纵向仍以 labelRect 的尺寸为上限（showArea 时给下方曲线留 1/3 高度）
      if (detailRect?.width + unitWidth + extraUnitGap > horizontalLimit || detailRect?.height > drawReact.width) {
        fontSize = sizeArr[i > 0 ? i - 1 : 0];
        return false;
      }
      fontSize = size;
      return true;
    });
    // 外部设置的 label.size 语义由「强制字号」改为「期望/最大字号」：
    // 不溢出时严格使用该值（零回归），会溢出时向下 clamp 到自适应结果，避免破版
    // （对齐 v2 f9c03ace）
    if (statInfo.labelFontSize) {
      fontSize = Math.min(fontSize, statInfo.labelFontSize);
    }

    // 绘制stat的value值
    // 字重要和上面自适应测算时保持一致（normal 500），否则测算宽度与实际渲染宽度不符，
    // 边界情况下统计数字会溢出。对齐 v2 f51819a0「feat: 优化统计数字样式」
    centerTextRender.setFont(`normal 500 ${fontSize}px ${DEFAULT_FONT_FAMILY}`);
    centerTextRender.calculateSize();
    detailRect = centerTextRender.getSize();

    // 计算stat的value值和unit值总计的文本宽度，用于做整体居中处理
    let totalWidth = detailRect.width;

    // 统计数字的单位，如果有unit，绘制unit，并更新totalWidth
    if (statInfo.unit) {
      const unitTextRender = new RotateTextRender();
      unitTextRender.setText(statInfo.unit);
      unitTextRender.setColor(statInfo.color);
      unitTextRender.setFont(`${fontSize / 2}px ${DEFAULT_FONT_FAMILY}`);
      unitTextRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
      unitTextRender.calculateSize();
      const unitRect = unitTextRender.getSize();

      // totalWidth 加上 unit 文本宽度和间距，用于整体居中与溢出判断
      totalWidth += unitRect?.width + unitGap;

      // 处理文本溢出情况，当stat的value值和unit值的总文本宽度大于可用宽度，则value值和unit值分别独占一行
      if (totalWidth > horizontalLimit) {
        unitTextRender.setPosition(
          drawReact.x,
          drawReact.y + (detailRect.height / 2) + unitGap,
          // 左对齐时 unit 跟随 value 左对齐（对齐 v2 b33c3204）
          isLeft ? 'left' : 'middle',
          'middle',
        );
      } else if (isLeft) {
        // 左对齐：unit 紧跟在 value 文本右侧（对齐 v2 b33c3204）
        unitTextRender.setPosition(
          drawReact.x + detailRect.width + unitGap,
          drawReact.y + unitRect?.height / 4,
          'left',
          'middle',
        );
      } else {
        // 居中：补上 chartReact.x —— 卡片左边界未必是 0，漏掉会导致整体偏左（对齐 v2 f9c03ace）
        unitTextRender.setPosition(
          chartReact.x + (chartWidth - totalWidth) / 2 + detailRect.width + unitGap,
          drawReact.y + unitRect?.height / 4,
          'left',
          'middle',
        );
      }
      this.unitTextRender = unitTextRender;
    }

    // 处理文本溢出情况，当stat的value值和unit值的总文本宽度大于可用宽度，则value值和unit值分别独占一行
    if (totalWidth > horizontalLimit) {
      // 左对齐时 value 也靠左（对齐 v2 b33c3204）
      centerTextRender.setPosition(drawReact.x, drawReact.y, isLeft ? 'left' : 'middle', 'middle');
    } else if (isLeft) {
      // 左对齐：value 直接贴在 labelRect 左边界（drawReact.x 已是 drawRect.x + 16）
      centerTextRender.setPosition(drawReact.x, drawReact.y, 'left', 'middle');
    } else {
      // 居中：补上 chartReact.x（与 unit 定位同理，对齐 v2 f9c03ace）
      centerTextRender.setPosition(chartReact.x + (chartWidth - totalWidth) / 2, drawReact.y, 'left', 'middle');
    }
    this.centerTextRender = centerTextRender;
    // 统计数字的标题
    if (statInfo.title) {
      const titleTextRender = new RotateTextRender();
      // title 字号统一按 10 系数（对齐 v2 eebaa904：不再按 showArea 区分 10/16）
      const zoom = 10;
      const fontSize = statInfo.titleFontSize ? statInfo.titleFontSize : Math.max(drawReact.width / zoom, 10);
      titleTextRender.setText(getMeasureText(statInfo.title, chartWidth - 20, `${fontSize}px ${DEFAULT_FONT_FAMILY}`));
      // 标题默认色由 #888 改为半透明黑，对齐 v2 f51819a0「feat: 优化统计数字样式」
      titleTextRender.setColor(statInfo.titleColor || 'rgba(0, 0, 0, 0.5)');
      titleTextRender.setFont(`${fontSize}px ${DEFAULT_FONT_FAMILY}`);
      titleTextRender.setPaddingByMap({ paddingTop: 20, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
      titleTextRender.calculateSize();
      // let offsetY = statInfo.showArea ? detailRect?.height / 2 + 10 : detailRect?.height / 2 - 10;
      // let titleRect = titleTextRender.getSize();
      // 左对齐时 title 跟随 value 左对齐（v2 b33c3204 原文为
      // `isLeft ? drawReact.x : drawReact.x`，三目两分支同值，等价于直接取 drawReact.x）
      titleTextRender.setPosition(drawReact.x, chartReact.y, isLeft ? 'left' : 'middle', 'top');
      this.titleTextRender = titleTextRender;
    }
  }
}

/**
 * 绘制stat文字
 *
 * 注意：本函数是 StatRenderItem.calculateText() 的历史重复实现 —— 两者逻辑几乎逐行相同，
 * 但 StatRenderItem 走的是「先算后画」的 RenderItem 链路（由 chartLineComponent 挂载），
 * 而本函数是「边算边画」。目前本函数在仓库内**没有任何调用方**（仅此定义），是死代码。
 * 保留它只是为了不擅自删代码；改动 stat 样式时**两处要同步改**，否则两份实现会悄悄分叉。
 */
export function drawStatText(ctx, drawReact, statInfo, chartReact) {
  // 绘制统计的值
  let detailRect;
  const chartWidth = chartReact.width;
  // 左右两侧的安全留白 / value 与 unit 之间的间距
  // （对齐 v2 f9c03ace，与上面 StatRenderItem.calculateText 保持同步）
  const horizontalPadding = 16;
  const unitGap = 10;
  // 左对齐模式开关（对齐 v2 b33c3204，与上面 StatRenderItem.calculateText 保持同步）
  const isLeft = statInfo.textAlign === 'left';
  // 横向可用宽度（详见上面 calculateText 的同名注释）：
  // 不能再用 drawReact.width —— 宽扁卡片下它被 clamp 成高度，会把字号误判为溢出而压小
  const leftOffset = isLeft ? drawReact.x - chartReact.x : 0;
  const horizontalLimit = isLeft
    ? Math.max(chartWidth - leftOffset - horizontalPadding, MIN_CHART_WIDTH)
    : Math.max(chartWidth - horizontalPadding * 2, MIN_CHART_WIDTH);
  let fontSize = 32;
  // 可选字体大小
  // eslint-disable-next-line max-len
  const sizeArr = [
    10, 14, 16, 18, 20, 22,
    24, 26, 28, 32, 36, 46,
    60, 70, 80, 100, 110, 120,
    160, 180, 200, 240, 280, 320,
  ];
  const centerTextRender = new RotateTextRender();

  // 处理stat的value值是否需要格式化
  let contentValue = 0;
  if (statInfo.formatter) {
    contentValue = isNaN(statInfo.value) ? '-' : statInfo.formatter(statInfo.value);
  } else {
    contentValue = isNaN(statInfo.value) ? '-' : statInfo.value;
  }
  // 设置stat的value值的渲染样式
  centerTextRender.setText(contentValue);
  centerTextRender.setColor(statInfo.color);
  centerTextRender.setPaddingByMap({ paddingTop: statInfo?.padding?.[0] || 0,
    paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });

  // 设置默认字体大小，遍历sizeArr中的每个元素，根据stat的value/unit文本的尺寸进行判断，如果满足条件（确保文本不溢出），则选择当前size值作为字体大小，否则选择上一个size值
  sizeArr.every((size, i) => {
    centerTextRender.setFont(`normal 500 ${size}px ${DEFAULT_FONT_FAMILY}`);
    centerTextRender.calculateSize();
    detailRect = centerTextRender.getSize();
    const unitWidth = statInfo.unit ? getTextSize(statInfo.unit, `${size / 2}px ${DEFAULT_FONT_FAMILY}`).width : 0;
    const extraUnitGap = statInfo.unit ? unitGap : 0;
    // 横向溢出改按 horizontalLimit（真实卡宽）判断；纵向仍以 labelRect 尺寸为上限
    if (detailRect?.width + unitWidth + extraUnitGap > horizontalLimit || detailRect?.height > drawReact.width) {
      fontSize = sizeArr[i > 0 ? i - 1 : 0];
      return false;
    }
    fontSize = size;
    return true;
  });
  // 外部设置的 label.size 语义由「强制字号」改为「期望/最大字号」：
  // 不溢出时严格使用该值，会溢出时向下 clamp 到自适应结果，避免破版（对齐 v2 f9c03ace）
  if (statInfo.labelFontSize) {
    fontSize = Math.min(fontSize, statInfo.labelFontSize);
  }

  // 绘制stat的value值
  centerTextRender.setFont(`normal 500 ${fontSize}px ${DEFAULT_FONT_FAMILY}`);
  centerTextRender.calculateSize();
  detailRect = centerTextRender.getSize();

  // 计算stat的value值和unit值总计的文本宽度，用于做整体居中处理
  let totalWidth = detailRect.width;

  // 统计数字的单位，如果有unit，绘制unit，并更新totalWidth
  if (statInfo.unit) {
    const unitTextRender = new RotateTextRender();
    unitTextRender.setText(statInfo.unit);
    unitTextRender.setColor(statInfo.color);
    unitTextRender.setFont(`${fontSize / 2}px ${DEFAULT_FONT_FAMILY}`);
    unitTextRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
    unitTextRender.calculateSize();
    const unitRect = unitTextRender.getSize();

    // totalWidth 加上 unit 文本宽度和间距，用于整体居中与溢出判断
    totalWidth += unitRect?.width + unitGap;

    // 处理文本溢出情况，当stat的value值和unit值的总文本宽度大于可用宽度，则value值和unit值分别独占一行
    if (totalWidth > horizontalLimit) {
      unitTextRender.setPosition(
        drawReact.x,
        drawReact.y + (detailRect.height / 2) + unitGap,
        // 左对齐时 unit 跟随 value 左对齐（对齐 v2 b33c3204）
        isLeft ? 'left' : 'middle',
        'middle',
      );
    } else if (isLeft) {
      // 左对齐：unit 紧跟在 value 文本右侧（对齐 v2 b33c3204）
      unitTextRender.setPosition(
        drawReact.x + detailRect.width + unitGap,
        drawReact.y + unitRect?.height / 4,
        'left',
        'middle',
      );
    } else {
      // 居中：补上 chartReact.x（对齐 v2 f9c03ace）
      unitTextRender.setPosition(
        chartReact.x + (chartWidth - totalWidth) / 2 + detailRect.width + unitGap,
        drawReact.y + unitRect?.height / 4,
        'left',
        'middle',
      );
    }
    unitTextRender.draw(ctx);
  }

  // 处理文本溢出情况，当stat的value值和unit值的总文本宽度大于可用宽度，则value值和unit值分别独占一行
  if (totalWidth > horizontalLimit) {
    // 左对齐时 value 也靠左（对齐 v2 b33c3204）
    centerTextRender.setPosition(drawReact.x, drawReact.y, isLeft ? 'left' : 'middle', 'middle');
  } else if (isLeft) {
    // 左对齐：value 直接贴在 labelRect 左边界（drawReact.x 已是 drawRect.x + 16）
    centerTextRender.setPosition(drawReact.x, drawReact.y, 'left', 'middle');
  } else {
    // 居中：补上 chartReact.x（对齐 v2 f9c03ace）
    centerTextRender.setPosition(chartReact.x + (chartWidth - totalWidth) / 2, drawReact.y, 'left', 'middle');
  }
  centerTextRender.draw(ctx);

  // 统计数字的标题
  if (statInfo.title) {
    const titleTextRender = new RotateTextRender();
    // title 字号统一按 10 系数（对齐 v2 eebaa904，与上面 StatRenderItem 保持同步）
    const zoom = 10;
    const fontSize = statInfo.titleFontSize ? statInfo.titleFontSize : Math.max(drawReact.width / zoom, 10);
    titleTextRender.setText(getMeasureText(statInfo.title, chartWidth - 20, `${fontSize}px ${DEFAULT_FONT_FAMILY}`));
    titleTextRender.setColor(statInfo.titleColor || 'rgba(0, 0, 0, 0.5)');
    titleTextRender.setFont(`${fontSize}px ${DEFAULT_FONT_FAMILY}`);
    titleTextRender.setPaddingByMap({ paddingTop: 20, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
    titleTextRender.calculateSize();
    // let offsetY = statInfo.showArea ? detailRect?.height / 2 + 10 : detailRect?.height / 2 - 10;
    // let titleRect = titleTextRender.getSize();
    // 左对齐时 title 跟随 value 左对齐（对齐 v2 b33c3204，与上面 calculateText 保持同步）
    titleTextRender.setPosition(drawReact.x, chartReact.y, isLeft ? 'left' : 'middle', 'top');
    titleTextRender.draw(ctx);
  }
}
/**
 * 如果label过长，省略展示
 * @param labelStr label内容
 * @param labelLength label的长度
 * @param fontSize 字体大小
 * @returns
 */
function getMeasureText(labelStr, labelLength, fontSize) {
  let isCutContent = false;
  let label = labelStr;
  let length = getTextWidth(label, fontSize);
  while (length > labelLength) {
    isCutContent = true;
    label = label.substring(0, label.length - 1);
    length = getTextWidth(label, fontSize);
  }
  return isCutContent ? `${label}...` : label;
}
