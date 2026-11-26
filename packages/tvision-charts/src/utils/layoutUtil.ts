import BasicRenderItem from '../render/BasicRenderItem';
import { LayoutConfigItemNode } from '../interface/layoutConfig';
import { HorizontalFlexLayout, HorizontalLayout, VerticalFlexLayout, VerticalLayout, VirtualFlexLayout } from '../render/FlexLayout';
import { getByPath, hasProperty, quicklyFindInArray, quicklyForEach } from '../utils/commonUtil';
import List from '../utils/list';
import { ABSOLUTE_STR,  RELATIVE_STR, FLEX_ROW } from './constant';
import RotateTextRender from '../render/rotateTextRender';
import WrapperRotateRenderForBasicRender from '../render/wrapperRotateTextRenderForBasicRender';
import { getInitStyleFromConfig, setTargetInitStyle } from './styleMergeUtil';
import EventHandler from 'src/event/EventHandler';
/**
 * 判断title是否有定位参数
 * @param titleConfig
 * @returns
 */
function titleConfigHasPositionParam(titleConfig = {} as any) {
  const keys = Object.keys(titleConfig);
  const targets = ['x', 'y', 'left', 'right', 'top', 'bottom'];
  return quicklyFindInArray(keys, (key) => {
    if (targets.indexOf(key) >= 0) {
      return true;
    }
  }) || false;
}
/**
 * 默认布局配置
 * @param titleConfig
 * @returns
 */
export function getDefaultLayoutConfig(
  titleConfig = {} as any,
  legendConfig = {} as any,
) {
  // 最外层容器
  let outerContainer: LayoutConfigItemNode = {
    direction: 'vertical',
    children: [],
  };
  // 主容器配置
  const mainParent: LayoutConfigItemNode = {
    direction: 'horizontal',
    position: RELATIVE_STR,
    children: [
      { name: 'main' },
    ],
  };

  // 工具栏容器
  const toolbox: LayoutConfigItemNode =  {
    name: 'toolbox',
    horizontalAlign: 'left',
    maxHeight: 40,
  };
  const title: LayoutConfigItemNode = { name: 'title' };
  const toolboxParent: LayoutConfigItemNode  = {
    direction: 'horizontal',
    heightGrow: 0,
    children: [toolbox],
  };

  const innerContainer: LayoutConfigItemNode = {
    direction: 'vertical',
    children: [],
    widthGrow: 1,
    heightGrow: 1,
  };

  const progressBar: LayoutConfigItemNode = { name: 'progressBar' };
  const legend: LayoutConfigItemNode = { name: 'legend' };

  // 添加工具栏容器
  innerContainer.children.push(toolboxParent);
  // 添加主容器
  innerContainer.children.push(mainParent);


  if (legendConfig.align === 'right' || legendConfig.align === 'left') {
    outerContainer = {
      direction: 'horizontal',
      children: [],
    };
    legend.widthGrow = 0;
    if (legendConfig.align === 'right') {
      outerContainer.children.push(innerContainer);
      outerContainer.children.push(legend);
    } else {
      legend.widthGrow = 0;
      outerContainer.children.push(legend);
      outerContainer.children.push(innerContainer);
    }
    innerContainer.children.push(progressBar);
  } else if (legendConfig.align === 'top'  || legendConfig.align === 'bottom') {
    outerContainer = {
      direction: 'vertical',
      children: [],
    };
    if (legendConfig.align === 'top') {
      outerContainer.children.push(legend);
      outerContainer.children.push(innerContainer);
    } else {
      outerContainer.children.push(innerContainer);
      outerContainer.children.push(legend);
    }
    outerContainer.children.push(progressBar);
  } else {
  // 添加图例
    outerContainer.children.push(innerContainer);
    outerContainer.children.push(legend);
    outerContainer.children.push(progressBar);
  }


  if (titleConfig.x === 'center' && titleConfig.y === 'center') {
    // 饼图title居中
    title.position = ABSOLUTE_STR;
    mainParent.children.push(title);
  } else if (titleConfigHasPositionParam(titleConfig)) {
    // 绝对定位
    title.position = ABSOLUTE_STR;
    outerContainer.children.push(title);
  } else {
    // 左上角
    toolboxParent.children.unshift(title);
  }
  outerContainer.name = 'outerContainer';
  return outerContainer;
}

/**
 * 设置布局字段
 * @param target
 * @param config
 * @returns
 */
const setTargetField = (target, config) => {
  let containUserConfig = false;
  if (hasProperty(config, 'horizontalAlign')) {
    // 修改水平对齐方式
    target.horizontalAlign = config.horizontalAlign as any;
  }
  if (hasProperty(config, 'verticalAlign')) {
    // 修改垂直对齐方式
    target.verticalAlign = config.verticalAlign as any;
  }
  if (hasProperty(config, 'width')) {
    // 设置临时宽度
    target.setTempWidth(config.width);
    containUserConfig = true;
  }
  if (hasProperty(config, 'maxWidth')) {
    // 设置临时最大宽度
    target.setTempMaxWidth(config.maxWidth);
    containUserConfig = true;
  }
  if (hasProperty(config, 'height')) {
    // 设置临时高度
    target.setTempHeight(config.height);
    containUserConfig = true;
  }
  if (hasProperty(config, 'maxHeight')) {
    target.setTempHeight(config.maxHeight);
    containUserConfig = true;
  }
  if (hasProperty(config, 'position')) {
    // fix me
    target.setPosition(config.position);
    containUserConfig = true;
  }
  return containUserConfig;
};

const setGrowAndShrink = (element, config) => {
  if (hasProperty(config, 'heightGrow')) {
    // 设置高度拉伸权重
    element.setHeightGrow(config.heightGrow);
  }
  if (hasProperty(config, 'widthGrow')) {
    // 设置宽度的拉伸权重
    element.setWidthGrow(config.widthGrow);
  }
  if (hasProperty(config, 'heightShrink')) {
    // 设置高度的收缩权重
    element.setHeightShrink(config.heightShrink);
  }
  if (hasProperty(config, 'widthShrink')) {
    // 设置宽度的收缩权重
    element.setWidthShrink(config.widthShrink);
  }
};


function buildTextRender(text, config) {
  const textRender = new RotateTextRender(text);
  const wrapperText = new WrapperRotateRenderForBasicRender(textRender);
  setTargetField(wrapperText, config);
  wrapperText.name = config.name;
  return wrapperText;
}

/**
 * 创建HorizontalFlexLayout
 * @param config 、
 * @param eventHandler
 * @param imageFetchCallback
 * @returns
 */
export function createHorizontalFlexLayout(config, eventHandler: EventHandler, imageFetchCallback) {
  const layoutElement = new HorizontalFlexLayout({ eventHandler, imageFetchCallback }) as any;
  setFlexLayoutConfig(layoutElement, config);
  return layoutElement;
}

/**
 * 创建VerticalFlexLayout
 * @param config
 * @param eventHandler
 * @param imageFetchCallback
 * @returns
 */
export function createVerticalFlexLayout(config, eventHandler: EventHandler, imageFetchCallback) {
  const layoutElement = new VerticalFlexLayout({ eventHandler, imageFetchCallback }) as any;
  setFlexLayoutConfig(layoutElement, config);
  return layoutElement;
}

/**
 * 设置FlexLayout属性
 * @param layoutElement
 * @param config
 */
export function setFlexLayoutConfig(layoutElement, config) {
  // eslint-disable-next-line no-param-reassign
  layoutElement.name = config.name;
  const { children, ...otherConfig } = config;
  setGrowAndShrink(layoutElement, otherConfig);
  setTargetField(layoutElement, config);
  layoutElement.setLayoutConfig(config);
}

/**
 * 创建布局
 * @param config
 * @param parent
 * @param components
 * @param eventHandler
 * @returns
 */
export function buildLayout(
  config: LayoutConfigItemNode,
  parent: VirtualFlexLayout,
  components: List<BasicRenderItem>,
  eventHandler: EventHandler,
) {
  const direction = config?.direction;
  let layoutElement: VerticalFlexLayout;
  if (direction === 'horizontal') {
    // 是否是水平布局容器
    layoutElement = new HorizontalFlexLayout({ eventHandler }) as any;
  } else if (direction === 'vertical') {
    // 是否是垂直布局容器
    layoutElement = new VerticalFlexLayout({ eventHandler }) as any;
  } else if (config.name) {
    // 非容器
    const target: BasicRenderItem = components.quicklyFind((ele) => {
      if (ele.name === config.name) {
        return ele;
      }
    });
    let containUserConfig = false;
    if (target) {
      containUserConfig = setTargetField(target, config);
      setGrowAndShrink(target, config);
      components.remove(target);
      if (parent) {
        parent.add(target);
      }
      if (containUserConfig) {
        target.setLayoutConfig(config);
      }
    }
    return;
  }
  if (layoutElement) {
    layoutElement.name = config.name;
    const { children, ...otherConfig } = config;
    setGrowAndShrink(layoutElement, otherConfig);
    layoutElement.setLayoutConfig(otherConfig);
  }
  if (config.children && layoutElement) {
    if (parent) {
      parent.add(layoutElement);
    }
    quicklyForEach(config.children, (child) => {
      buildLayout(child, layoutElement, components, eventHandler);
    });
  }
  if (!parent) {
    return layoutElement;
  }
}

/**
 *创建布局
 * @param param
 * @returns
 */
export function buildDomLikeLayout(param: {
  config: LayoutConfigItemNode;
  parent: VirtualFlexLayout;
  eventHandler: EventHandler;
  imageFetchCallback?: () => void;
}) {
  const { config, parent, eventHandler, imageFetchCallback } = param;
  let layoutElement: VirtualFlexLayout;

  const initStyle = getInitStyleFromConfig(parent, config);

  if (config) {
    const direction = getByPath(config, ['direction']);
    if (config?.text) {
      const wrapperText = buildTextRender(
        config?.text,
        config,
      );
      setTargetInitStyle(wrapperText, initStyle);
      let newParent = parent;
      if (!newParent) {
        newParent = new VirtualFlexLayout({ eventHandler, imageFetchCallback });
      }
      newParent.add(wrapperText);
      return newParent;
    }

    if (config.direction === 'horizontal') {
      layoutElement = createHorizontalFlexLayout(config, eventHandler, imageFetchCallback);
    } else if (config.direction === 'vertical') {
      layoutElement = createVerticalFlexLayout(config, eventHandler, imageFetchCallback);
    } else if (direction === FLEX_ROW) {
      layoutElement = new HorizontalLayout({ eventHandler, imageFetchCallback });
    } else {
      layoutElement =  new VerticalLayout({ eventHandler, imageFetchCallback });
    }
  }
  if (layoutElement) {
    layoutElement.name = config?.name;

    setTargetInitStyle(layoutElement, initStyle);
    quicklyForEach(config.children, (child) => {
      buildDomLikeLayout({
        config: child,
        parent: layoutElement,
        eventHandler,
        imageFetchCallback,
      });
    });
  }
  if (parent) {
    parent.add(layoutElement);
  } else {
    return layoutElement;
  }
}

