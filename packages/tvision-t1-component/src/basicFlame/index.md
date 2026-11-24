---
category: Charts
title: Flame
subtitle: 火焰图
cols: 1
type: 火焰图
author: qiuruolin
---
火焰图以一个全局的视野来看待时间分布，它从底部往顶部，列出所有可能导致性能瓶颈的调用栈。调用顺序从下至上，方块的大小代表了占用 CPU 使用的长短

---

## API

按钮的属性说明如下：

属性 | 说明 | 类型 | 默认值
-----|-----|-----|------
color | 定制火焰图颜色 | string[] | - | 
grid | 定制上下左右的边距 | object | - |
dataSource  | 数据列表 | array | - |


