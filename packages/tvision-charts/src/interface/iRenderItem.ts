import List from '../utils/list';
import Rect from './Rect';
import { HorizontalAlign, VerticalAlign } from '../utils/constant';
import { LayoutConfig } from './layoutConfig';

export default interface IRenderItem {
  // 名字
  name: string;
  // 垂直方向的对齐方式
  verticalAlign: VerticalAlign;
  // 水平方向的对齐方式
  horizontalAlign: HorizontalAlign;
  // 计算布局
  doCalculateLayout: Function;
  // 计算布局
  calculateLayout: Function;
  // 获取矩形范围
  getRect: () => Rect | null;
  // 绘制方法
  draw: Function;
  // paint方法
  paint: Function;
  // fix me 用applySize getSize，
  getSize: Function;
  // 设置左白哦
  setPosition: Function;
  // 设置是否可见
  setVisible: Function;
  // 是否可见
  isVisible: Function;
  // 子元素
  children: List<IRenderItem>;
  // 获取子元素
  getChildren: Function;
  // 添加子节点
  adds: Function;
  // 添加子节点
  add: Function;
  // 设置父元素
  setParent: Function;
  // 获取父元素
  getParent: Function;
  // 移除子元素
  remove: Function;
  // 移除子元素
  removes: Function;
  // 获取具有relative属性的祖先节点
  getRelativeParent: Function;
  setLayoutConfig: (config) => void;
  getLayoutConfig: () => LayoutConfig;
  // 计算size（父布局可传入可用宽度，对齐 v2 11ad161a）
  applySize: (availableWidth?: number) => LayoutConfig;
  // 获取脏矩形
  getDirtyRect: Function;
  // 清除脏矩形
  clearDirtyRect: Function;
  // 设置脏矩形
  setDirtyRect: Function;
  // 增加脏矩形
  addDirtyRect: Function;
  // 获取图层
  getLayers: Function;
  // 设置图层
  addLayer: Function;
  leaveLayer: Function;
  dirtyItself: Function;
  getWidthGrow: Function;
  getHeightGrow: Function;
  getWidthShrink: Function;
  getHeightShrink: Function;
  getOriginWidth: Function;
  setRect: Function;
  // 根据坐标获取子元素
  getChildrenByPos: Function;
  isInElement: Function;
  inSelectSection: Function;
  inHandleSelection: Function;
  // 获取属性
  getProps: Function;
  // 设置属性
  setProps: Function;
  // 鼠标移出时的回调
  onMouseLeave: Function;
  // 设置hover状态
  setHover: Function;
  // 是否是hover状态
  isHover: Function;
  // 设置临时宽度
  setTempWidth: Function;
  // 设置临时最大宽度
  setTempMaxWidth: Function;
  // 设置临时高度
  setTempHeight: Function;
  // 设置临时最大高度
  setTempMaxHeight: Function;
  setRectForDraw: Function;
  getRectForDraw: Function;
}
