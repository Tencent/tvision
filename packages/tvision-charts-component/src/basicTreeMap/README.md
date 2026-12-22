# BasicTreeMap 矩形树图

用矩形面积表示各分类的数值大小。用 `children` 嵌套子分类，叶子节点通过 `value` 指定数值。

## 基础用法

```jsx
import React from 'react';
import { BasicTreeMap } from 'tvision-charts-component';

export default function BasicTreeMapExample() {
  const dataSource = [
    {
      type: 'treemap',
      data: [
        { name: '文档', value: 30 },
        {
          name: '媒体',
          children: [
            { name: '图片', value: 20 },
            { name: '视频', value: 50 },
          ],
        },
      ],
    },
  ];

  return <BasicTreeMap height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [多层分类矩形树图](../../../../site/legacy/src/component/gallery/treemap-demo.tsx)

## 组件属性

[Interface: TreeMapProps](./basicTreeMap.tsx)
