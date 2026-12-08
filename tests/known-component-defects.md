# 组件测试发现的缺陷

下列用例断言预期行为。运行时缺陷用 `test.fails` 复现，类型缺陷用 `@ts-expect-error` 记录。修复后相应检查会提示移除标记。

| 标识 | 触发条件和现象 | 预期 |
| --- | --- | --- |
| `scatter-plot-clipping` | 绘图区为 100 × 100，散点在 (150, 150)。共享的 `clipPath` 创建了裁剪路径，但没有调用 Canvas 的 `clip()`。混合折线的柱形预绘制也使用该路径。 | 绘制前应用绘图区裁剪。 |
| `data-zoom-zero-end` | ProgressBar 用 `[0, 0]` 初始化，右端点被替换成 1。 | 保留显式传入的 0。 |
| `picked-mark-default-style` | 选中标记索引和数值范围有效时，未设置 `shadowStyle` 会在读取 `shadowColor` 时抛出 TypeError。 | 使用默认填充并完成绘制。 |
| `treemap-palette-cycle` | 11 色的同色系色板使用索引 11 时返回 `undefined`。矩形树图用节点值选择同色系颜色。 | 在色板长度处循环到首色。 |
| `hex-mixed-length` | `convertHexToRgb('#1234567')` 接受无效的七位十六进制字符串并返回颜色。 | 与其他无效十六进制输入一样回退为 `[0, 0, 0]`。 |
| `tooltip-sort-other-chart` | 页面上同时展示两个可排序 Tooltip，点击第二个的值列无效。排序监听使用全局 ID 选择器，两个表头使用同一个 ID。 | 点击只切换所属 Tooltip 的排序。 |
| `tooltip-formatter-mutates-row` | 默认格式化函数用 `pop()` 读取末列。同一份 `[['延迟', '12ms']]` 连续格式化两次时，第二次丢失 `12ms`。 | 格式化应保留传入的行数据，重复调用得到相同结果。 |
| `liquid-fill-wave-direction` | 调用 `setWaveDirection('left')` 后，`getWaveDirection()` 返回波浪样式对象。 | 返回 `'left'`。 |
| `liquid-fill-null-wave` | 波浪数组包含 `null` 时，初始化读取 `null.value` 并抛出 TypeError。 | 跳过空项，仍绘制有效液位。 |
| `liquid-fill-transparent-wave` | 波浪配置 `opacity: 0` 时，填充仍使用画布当前透明度（默认 1）。 | 波浪填充应用传入的 0。 |
| `line-fill-gap-after-zoom` | 折线使用 `fullNulls` 且缩放窗口起始下标大于 0 时，补零点使用原始数组下标换算横坐标。复现中画到了 x=30，正确位置是 x=20。 | 补零点使用当前窗口内的相对下标。 |
| `line-null-mode-types` | 折线配置的 `connectNulls` 和 `fullNulls` 运行时支持 `true`，公开 TypeScript 类型只接受字面量 `false`。 | 类型接受布尔值。 |
| `line-area-solid-color` | 面积图将字符串 `areaStyle.color: '#345678'` 传给渐变构造函数。填充使用起止坐标重合的渐变对象。 | 将颜色字符串直接赋给 Canvas 的 `fillStyle`。 |
| `line-step-null-point` | `step: true` 且序列含空点时，阶梯路径读取空点的 `x` 并抛出 TypeError。 | 跳过空点，分别绘制两侧路径。 |
| `line-gradient-area-null-point` | `areaStyle.gradient: true` 且序列含空点时，查找渐变范围读取空点的 `y` 并抛出 TypeError。 | 用有效点计算渐变，分别填充空点两侧面积。 |
| `line-connect-area-canvas-state` | `connectNulls: true` 时，首段面积在尚无前一段可连接的情况下多调用一次 Canvas `save()`。 | 每次绘制结束后，`save()` 和 `restore()` 配对。 |
| `bar-horizontal-category-axis-inverse` | 纵向分组柱将横向类目轴设为 `inverse: true` 后，柱子仍按原类目顺序排列。 | 柱子按反转后的类目顺序排列。 |
| `bar-value-axis-inverse` | 柱状图的数值轴设为 `inverse: true` 后，纵向正值仍向上、横向正值仍向右，负值也保留原有方向。 | 以零线为基准，正负柱的伸展方向随数值轴反转。 |
| `line-series-peak-after-zoom` | 系列 `type: 'max'` 标线在缩放排除旧最大值后消失。缩放前峰值为 A 的 18，缩放到 B–D 后 C 的 7.25 没有标记。 | 在当前可见窗口重新取峰值并绘制标线。 |
| `line-series-zero-mark-line` | 折线系列 `markLine.data: [{ yAxis: 0 }]` 未绘制线段，因为数值 0 未通过存在性判断。 | 在零刻度绘制水平标线。 |
| `line-series-horizontal-mark-line-formatter` | 水平标线配置 `label.formatter` 时，绘制读取不存在的类目点 `xValue` 并抛出 TypeError。 | 可以格式化并绘制水平标线标签。 |
| `line-series-category-mark-line-duplicate` | 折线系列为类目 C 配置一条标线时，同一个横坐标被绘制两次，第二条线还伸到绘图区外。 | 只绘制一条标线、一组端点和一个标签。 |
| `bar-global-category-mark-line` | 柱图全局标线的 `xAxis: '三月'` 与实际类目匹配，但没有生成绘制线段。 | 字符串类目与数值类目一样能定位全局标线。 |
| `bar-global-peak-mark-line` | 分组柱配置全局 `markLine.data: [{ type: 'max' }]` 后未生成峰值投影线。 | 选择所有可见系列中的最大值，并绘制到坐标轴的投影线。 |
| `bar-click-empty-category` | 点击只有空值的柱图类目时，`click('bar')` 仍发送一次事件，回调中的柱点和矩形均为空。 | 该点击可通知类目监听器，柱子监听器只收到存在柱子的点击。 |
| `bar-min-max-group-offset` | `min_max` 插件在分组柱中偏移两条端线，但中间连线使用偏移前的坐标。 | 两条端线和中间连线使用同一个分组偏移。 |
| `bar-retro-negative-baseline` | 竖向 Retro LCD 柱为负值时，条纹从矩形底边向上排列。测试中条纹出现在 y=6、y=1，零基线位于 y=0。 | 条纹从零基线开始沿负值方向排列。 |
| `bar-retro-stripe-count-type` | Retro LCD 运行时支持 `plugin.config.stripeCount`，公开的 `RetroLCDPluginConfig` 缺少该字段。 | 调用方能直接在类型检查通过的配置中指定条纹数。 |
| `line-click-first-series-null` | 首系列在当前类目为空时，点中其他有效折线仍会把空系列当作点击结果。 | 从有效坐标中选取离鼠标最近的系列。 |
| `line-visual-map-null-segment` | 折线启用按值分段，数据为 `[2, null, 9, null, 2]` 时，值 9 的标记丢失所配置的高值段颜色。 | 相邻空点不改变有效点所属分段的颜色。 |
| `bar-dashboard-null-point` | 仪表盘标签遇到空值柱时，读取空点的 `x` 并抛出 TypeError，导致同系列其他标签也无法生成。 | 跳过空点，只生成有效柱子的标签。 |
| `bar-negative-animation-baseline` | 竖向负柱在动画半程从矩形外端向零基线回填，柱子和基线之间留有空隙。 | 动画始终锚定零基线并向负值方向延伸。 |
| `line-memory-priority-points` | 折线启用 `memoryPriority` 后，绘制仍成功，但随后 `getPointInfoList()` 返回空数组。复现窗口的原始下标为 1–3。 | 查询时按当前可见窗口重建像素点。 |
| `line-mixed-bar-animation-window` | 普通折线位列柱形折线前，且前者动画进度为 100%、后者为 50% 时，柱形折线提前绘制了索引 3、4。 | 每条柱形折线只绘制自身动画进度对应的窗口。 |
| `sankey-initial-link-opacity` | 新建桑基链路尚未悬停时，继承的 `isHover()` 方法被当作真值，链路透明度为 0.25。 | 初始透明度为 0.15，命中后再提高到 0.25。 |
| `sankey-right-alignment-endpoint` | 调用桑基布局的右对齐分支，沿入边读取不存在的 `node1`，下一层回溯时抛出 TypeError。 | 沿入边的源节点回溯并计算右对齐层级。 |
| `sankey-zero-flow-geometry` | 所有链路值为 0 时，纵向缩放因子失效，节点几何出现非有限值。 | 节点坐标保持有限，零流量链路宽度为 0。 |
| `sankey-unlinked-nodes-geometry` | 图中只有无链路节点时，横向布局按零层级差计算比例，产生非有限的横坐标。 | 将节点布局到一列并生成有限坐标。 |
| `sankey-missing-link-endpoint` | 只要一条链路指向未声明节点，`setOption` 读取该节点的 ID 时抛出 TypeError，其他有效链路也无法建立。 | 跳过无效链路，保留有效链路和节点。 |
| `sankey-hover-cursor-last-item` | 鼠标命中不可选节点时，最后遍历的可选链路覆盖命中结果，光标仍为 `pointer`。 | 根据实际命中元素的可选状态决定光标。 |
| `treemap-series-option-type` | 矩形树图注册并处理了 `type: 'treemap'`，但 `setOption` 接收的公开系列联合类型缺少该类型。 | TypeScript 允许传入合法的矩形树图系列。 |
| `treemap-zero-total-percentage` | 矩形树图总值为 0 时，零值叶节点的提示百分比返回 `NaN`。 | 提示百分比为 0。 |
| `gauge-zero-span-angle` | 仪表盘的最小值、最大值和当前值都为 10 时，进度角度为非有限值。 | 绘制使用有限角度。 |
| `wordcloud-tooltip-duplicate` | 悬停单个词语时，一次提示回调收到了两组相同词语的数据。 | 每个命中的词语产生一条提示数据。 |
| `swim-lane-series-option-type` | 泳道图运行时接受含时间、泳道标签和状态的三项数据，但 `setOption` 的公开系列类型不接受该数据格式。 | 类型定义接受运行时支持的泳道图配置。 |
| `pie-zero-total-percentage` | 饼图所有扇区值为 0 时，直接构建提示数据会让各扇区的百分比返回 `NaN`。 | 各扇区的百分比为 0。 |
| `map-multipolygon-interior-ring` | GeoJSON 多多边形包含内环时，地图只转换外环坐标，内环中的点仍被判定为命中。 | 内环应留空，处于内环的点不命中该区域。 |
| `topo-add-link-type` | `network.add` 运行时支持添加和更新分组、添加链路，公开类型只声明了节点和节点数组。 | 类型定义允许传入节点、分组和链路。 |
| `map-initial-bubble-visual-map` | 地图配置分段视觉映射时，同值区域首帧获得分段色，气泡的视觉映射颜色仍为 `undefined`。 | 首帧将匹配的分段色同步应用到同值区域和气泡。 |
| `topo-link-hidden-target` | 起点可见、终点已隐藏时，新建链路仍被标为可见。 | 任一端点隐藏时，新建链路也处于隐藏状态。 |
| `wordcloud-shape-hidden-word-drawn` | 核心词宽度超过遮罩且缩小后仍无法放置，布局将词标为 `visible: false`，绘制仍调用 Canvas 的 `fillText`。 | 只绘制布局标为可见的词。 |
| `wordcloud-shape-auto-font-minimum` | 未指定 `fontSize` 时，同一宽裕圆形遮罩中的短词都被设成 `minInitFontSize: 2`。缺省字段被包装成函数，导致自动计算固定字号的分支未执行。 | 未指定字号映射时，按遮罩面积和词语长度计算合适的固定字号。 |
| `legend-right-alignment-hit` | 右对齐换行后命中图例项时，`Legend.getInnerWidth()` 调用 `legendLines.forEach` 抛出 TypeError。 | 换行排布后仍可正确命中鼠标所在的图例项。 |
| `wordcloud-shape-right-edge-wrap` | 遮罩宽度为 64，字形横跨 x=63 和 x=64 时，x=64 仍通过边界判断。字形被标为已放置，越界像素写入下一行首位。 | 拒绝超出右边界的字形，下一行的位图保持原值。 |
| `topo-rectangle-node-vertical-offset` | 拓扑矩形节点宽 64、高 20 时，绘制路径的顶边比命中矩形高 22 px。绘制起点的纵坐标使用了节点宽度。 | 绘制边框与命中矩形共用节点宽高对应的边界。 |
| `wordcloud-shape-css-color-interpolation` | 色阶端点含 `rgb()`、`rgba()`、`hsl()` 或 `hsla()` 时，格式解析提前结束，插值回退到数值转换并得到 `NaN`。 | 支持这些 CSS 格式并生成有效的中间颜色和透明度。 |
| `wordcloud-shape-text-mask-scale-order` | 文字遮罩超过画布宽度时，Canvas 在绘制后才缩放，已绘制的字形被裁切。 | 缩放在绘制前生效，文字能保留在遮罩范围内。 |
| `wordcloud-shape-empty-image-crop` | 移除全透明图片边距时会向 `getImageData` 传入宽高均为 0 的矩形，触发 `IndexSizeError`。 | 对无有效像素的图片安全结束裁边。 |
| `topo-curve-direction-type` | 拓扑树形链路支持 `link.curve.direction: { x: 1, y: 0 }`，对应类型把水平和垂直两个互斥字面量声明成了交集，实际推导为 `never`。 | 类型允许使用运行时支持的水平或垂直方向。 |
| `topo-compact-reverse-rankdir` | Dagre 布局使用 `rankdir: 'RL'` 并启用 `compactTree` 时，布局完成回调照常触发，节点却保留布局前的坐标。紧凑分组目前只处理 LR 和 TB。 | 紧凑布局应用 Dagre 的反向层级位置。 |
| `topo-parent-id-type` | 拓扑节点可通过 `data.parentId` 加入分组，但 `ITopoNodeData` 没有这个字段，内联传参时会报 TS2353。 | 节点类型声明支持分组关联字段。 |
| `topo-expanded-group-child-move` | 展开的分组中，成员已移动到新位置，常规重绘后分组边框仍使用移动前的成员范围。 | 分组随成员移动重新计算边框。 |
| `topo-link-label-update-stale` | `network.updateLink` 更新 `data.name` 后链路对象保存了新名称，普通重绘仍使用已缓存的旧标签。 | 局部更新名称时使文本布局缓存失效。 |
| `topo-link-selectable-true` | 链路显式配置 `selectable: true` 时可通过可选性检查，选中操作却总把选中状态置为 false。 | 显式允许交互和省略配置时，链路都能进入选中态。 |
| `wordcloud-shape-cropped-mask-redrawn` | 图片启用 `removeWhiteBorder` 时，裁边正确找出 8×4 像素区域，随后遮罩被缩成该区域尺寸，而且又使用原来的 16×12 图片绘制。 | 将裁边后的图像按其实际宽高等比绘制到用户设置的 32×32 遮罩。 |
| `wordcloud-shape-rotation-not-painted` | 核心词设置 `rotateList: [90]` 后布局输出的角度为 π/2，Canvas 绘制仍使用 0 角度。 | 绘制采用与字形布局一致的旋转角度。 |
| `topo-link-label-keeps-dark-color` | 链路标签切换到深色主题文字色后，再切回未设置 `link.textStyle` 的浅色主题，重绘仍使用深色主题的白色标签。 | 切回浅色主题时，清除链路缓存的深色标签样式并恢复默认颜色。 |
| `wordcloud-shape-temp-context-pending` | 临时 Canvas 的 `getContext('2d')` 返回 `null` 时，布局提前返回，渐进任务始终报告未完成且没有输出。 | 无临时画布时结束布局，返回空结果。 |
| `wordcloud-shape-image-context-progressive-error` | 图片已加载但遮罩 Canvas 没有 2D 上下文时，渐进任务仍将该画布传给分区，抛出缺少像素数据的异常。 | 结束任务并返回空结果，不提交无效遮罩。 |

## 框架封装的类型切换缺陷

以下问题由 React/Vue 封装与真实 Chart 的集成用例复现，仅替换 Canvas、字体测量和容器尺寸；组件源码保持不变。修复后应移除对应的 `test.fails`。

| 标识 | 触发条件和现象 | 预期 | 复现用例 |
| --- | --- | --- | --- |
| `react-type-switch-loses-options` | 只把 `chartType` 从 line 改为 bar，options 和 theme 引用保持不变。React 重建了 Chart，但没有再调用更新，新实例没有系列数据。 | 重建实例后应用原有 options 和 theme。 | `packages/tvision-charts-react/tests/integration/chartWrapperRealChart.test.ts` |
| `vue-type-switch-retains-old-chart` | 把 `chartType` 从 line 改为 bar 后，watch 只调用 updateChart，ready 实例仍是原 line 图表。 | 销毁旧实例，创建匹配类型的新实例并应用现有 options。 | `packages/tvision-charts-vue-next/tests/integration/chartWrapperRealChart.test.ts` |
