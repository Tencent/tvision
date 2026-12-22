# BasicMap 地图

用地图对比各区域的数据。先调用核心包的 `Chart.registerMap` 注册地理数据，再在 `map` 系列中引用相同的地图名。

## 基础用法

示例使用 `tvision-charts` 注册地图。请在项目中直接声明该依赖，并与组件包使用同一版本的核心库。

```jsx
import React from 'react';
import { Chart } from 'tvision-charts';
import { BasicMap } from 'tvision-charts-component';

// 用两个相邻的矩形模拟园区，无需加载外部地图文件。
function zone(name, x) {
  return {
    type: 'Feature',
    properties: { name, cp: [x + 0.5, 30.5] },
    geometry: {
      type: 'Polygon',
      coordinates: [[[x, 30], [x + 1, 30], [x + 1, 31], [x, 31], [x, 30]]],
    },
  };
}

Chart.registerMap('demo-zones', {
  type: 'FeatureCollection',
  features: [zone('西区', 110), zone('东区', 111)],
});

export default function BasicMapExample() {
  const dataSource = [
    {
      type: 'map',
      mapType: 'demo-zones',
      label: { show: true },
      data: [{ name: '西区', value: 32 }, { name: '东区', value: 68 }],
    },
  ];

  return (
    <BasicMap
      height={320}
      visualMap={{ min: 0, max: 100, text: ['高', '低'], inRange: { color: ['#e0f2fe', '#0052d9'] } }}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [香港地图](../../../../site/legacy/src/component/examples/basicMap/Basic.jsx)
- [中国地图（含南海诸岛）](../../../../site/legacy/src/component/examples/basicMap/ChinaMapEx.jsx)
- [带节点和连线的中国地图](../../../../site/legacy/src/component/examples/basicMap/ChinaMapNodeLink.jsx)
- [中国地图](../../../../site/legacy/src/component/examples/basicMap/ChinaMap.jsx)
- [世界地图](../../../../site/legacy/src/component/examples/basicMap/WorldMap.jsx)

## 组件属性

[Interface: MapProps](./index.tsx)
