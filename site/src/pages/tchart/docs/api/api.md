## network

• `可选` **network**: `Object`

拓扑图相关API

下面是相关结构的类型定义。

- ITopoNode 的类型：
```js
interface ITopoNode {
  /** 拓扑节点类型*/
  group: 'nodes',
  /** 拓扑节点数据，id和name是必须输入的*/
  data: ITopoNodeData,
  /** 拓扑节点在画布中的位置 */
  position: IPointer,
  /** 拓扑节点的样式 */
  style: ITopoNodeStyle;
  /** 拓扑自定义labels */
  labels?: ITopoLabels[];
}

interface ITopoNodeData {
  /** 拓扑对象id，需要保持全局唯一 */
  id: string,
  /** 拓扑节点名称 */
  name: string,
  /** 节点是否可选中，默认是true */
  selectable?: boolean,
  /** 节点是否展示动画 */
  animation?: boolean,
  /** 节点是否可拖拽 */
  grabbable?: boolean,
}

interface IPointer {
  /** 画布的x轴坐标 */
  x: number,
  /** 画布的y轴坐标 */
  y: number
}

interface ITopoNodeStyle {
  /** 节点的宽度 */
  width: number,
  /** 节点的高度 */
  height: number,
  /** 图标的id。对应 id通过registerImages函数注册到图表中 */
  image?: string,
  /** 图标的大小与节点大小一致 */
  imageStyle?: 'auto',
  /** 定制节点的背景 */
  background?: IAttribute,
  /** 节点的颜色 */
  color?: string,
  /** 节点的边框 */
  border?: number,
  /** 用户自定义属性，点击或tooltip的时候可以获取到该属性 */
  property?: IAttribute,
}

interface ITopoLabels {
  /** 自定义label的文本 */
  text: string,
  /** 自定义label的样式 */
  textStyle?: TextStyle,
  /** 自定义label的颜色 */
  color?: string,
}
```

- IAttribute 的类型：
```js
interface IAttribute {
  [key: string]: string;
}
```

- IAlign 的类型：
```js
interface IAlign {
  alignHCenter: boolean;
  alignVCenter: boolean;
  onLayoutEnd: Function;
}
```

- ISvgPath 的类型：
```js
interface ISvgPath {
  /** 注册图标的id，用户自定义。注册的多个图表的id需要全局唯一 */
  id: string,
  /** svg图标的path，如果svg有多个path需要合并在一起 */
  path: string,
  /** 注册图标的颜色 */
  color?: string,
  /** 图标的宽度 */
  width?: number,
  /** 图标的高度 */
  height?: number,
  /** 图标的填充方式：evenodd等 */
  fillRule?: string,
}
```

___

### network.add

▸ **add**(`els`): `any`

Add elements to the graph.
els 可以为对象或者数组

**`样例`**

注册svg图片，添加节点和链路
```js
chart.network.registerImages([
  {
    id:'application',
    path:'M48.872727 446.836364C23.272727 446.836364 0 425.890909 0 397.963636v-349.090909C0 20.945455 20.945455 0 48.872727 0h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 446.836364c-25.6 0-48.872727-20.945455-48.872727-48.872728v-349.090909c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c27.927273 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091zM48.872727 1024C20.945455 1024 0 1003.054545 0 975.127273V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 1024c-25.6 0-48.872727-20.945455-48.872727-48.872727V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091z',
    color:'#AAAAAA',
  },
  {
    id:'database',
    path:'M170.666667 798.464V262.101333C170.666667 235.178667 192.512 213.333333 219.434667 213.333333h585.130666C831.488 213.333333 853.333333 235.178667 853.333333 262.101333v536.362667c0 26.922667-21.845333 48.768-48.768 48.768H219.434667A48.768 48.768 0 0 1 170.666667 798.464z m48.768-146.261333v146.261333h585.130666v-146.261333H219.434667z m0-48.768h585.130666v-146.304H219.434667v146.304z m0-195.072h585.130666V262.101333H219.434667V408.32z m73.130666-97.493334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 1 1 0-48.768z m0 195.029334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 0 1 0-48.768z m0 195.072h97.536a24.362667 24.362667 0 0 1 0 48.725333H292.565333a24.362667 24.362667 0 0 1 0-48.725333z',
    color:'#AAAAAA',
  }
]);
const nodeAndLink = [
  { group: 'nodes', data: { id: 'n0', name:'skywalking-watch', selectable: true, animation: false }, position: { x: 100, y: 100 }, style:{width:40, height:40, image:'application', color:'#D2514C', borer:2, imageStyle:'auto'} },
  { group: 'nodes', data: { id: 'n1', name:'skywalking-agent',  selectable:true }, position: { x: 300, y: 300 }, style:{width:60, height:60, image:'database', color:'#D2514C', border:2, imageStyle:'auto', background:{}} },
  { group: 'edges', data: { id: 'e0', source: 'n0', target: 'n1', selectable: true }, style:{ color:'#B22222', width:1}},
];
chart.network.add(nodeAndLink);

```

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `els` | `ITopoNode` \| `ITopoNode`[] |



##### 返回值

`any`

___

### network.layout

▸ **layout**(`type`, `attribute`, `align`): `any`

拓扑自动化布局

**`样例`**

自动布局
```js

 chart.network.layout('dagre', {rankDir:'LR'}, {alignHCenter: false, alignVCenter: true});

```

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `type` | `string` |
| `attribute` | `IAttribute` |
| `align` | `IAlign` |


##### 返回值

`any`

___

### network.registerImages

▸ **registerImages**(`images`): `any`

注册svg图片

##### 参数

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `images` | `ISvgPath`[] | 图标列表 |


##### 返回值

`any`

___

### network.remove

▸ **remove**(`id`): `any`

删除node或者link

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `id` | `string` |

##### 返回值

`any`

___

### network.removeAll

▸ **removeAll**(): `any`

删除所有的node和link

##### 返回值

`any`

___

### network.save

▸ **save**(): `any`

保存节点位置

##### 返回值

`any`

___

### network.updateNode

▸ **updateNode**(`els`): `any`

update elements to the graph.
els 可以为对象或者数组

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `els` | `ITopoNode` \| `ITopoNode`[] |

##### 返回值

`any`

___

## dispatchAction

▸ **dispatchAction**(`action`): `any`

向图表发送事件

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `action` | `IAction` |

IAction 的类型：
```js
interface IAction {
  /**
     * 事件类型
     * highlight 高亮某条曲线
     * downplay  恢复全部高亮
     * saveAsImage 保存图片
     */
  type: 'highlight' | 'downplay' | 'saveAsImage' | 'changeTheme' | 'select' | 'unselect',

  /**
     * 系列名称，可以是一个数组指定多个系列
     */
  seriesName?: string | string[],

  /**
      *  Axis.data的索引 dataIndex?: number
      *  目前是select事件使用
      */
  dataIndex?: number,
}
```

##### 返回值

`any`

___

## off

▸ **off**(`eventName`, `handler`): `any`

解绑事件处理

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `eventName` | `string` |
| `handler` | `Function` |

##### 返回值

`any`

___

## on

▸ **on**(`eventName`, `query`, `handler`): `any`

监听图表的事件, 绑定事件处理函数。

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `eventName` | `string` |
| `query` | `string` |
| `handler` | `Function` |

##### 返回值

`any`