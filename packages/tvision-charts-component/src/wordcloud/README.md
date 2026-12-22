# Wordcloud 词云

用字号突出权重较高的关键词。在 `wordcloud` 系列中用 `name` 指定词语，用 `value` 指定权重。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { Wordcloud } from 'tvision-charts-component';

export default function WordcloudExample() {
  const dataSource = [
    {
      name: '热门搜索',
      type: 'wordcloud',
      data: [
        { name: '图表', value: 90 },
        { name: '数据', value: 75 },
        { name: '地图', value: 60 },
        { name: '交互', value: 42 },
        { name: '分析', value: 35 },
        { name: '趋势', value: 24 },
      ],
    },
  ];

  return <Wordcloud height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [基础词云](../../../../site/legacy/src/component/examples/wordcloud/Basic.jsx)
- [从中心重新计算各单词位置](../../../../site/legacy/src/component/examples/wordcloud/CenterBasic.jsx)
- [配置词云色值](../../../../site/legacy/src/component/examples/wordcloud/ColorsBasic.jsx)

## 组件属性

[Interface: WordcloudProps](./index.tsx)
