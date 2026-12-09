# 待确认的组件行为

以下 5 例可以复现当前行为，但缺少足够的接口约定，暂不认定为组件 bug。测试文件中保留带标识的 `test.todo`，不会作为通过或预期失败计数。确认语义后，再写普通契约测试或按已确认缺陷的方式复现。

| 标识 | 当前现象 | 待确认事项 |
| --- | --- | --- |
| `liquid-fill-null-wave` | 波浪数组包含 `null` 时，初始化读取 `null.value` 并抛出 TypeError。 | 公开数据类型不含 null。是否扩展为空项容错，还是拒绝无效数据？ |
| `line-series-peak-after-zoom` | 系列 `type: 'max'` 标线在缩放排除旧最大值后消失。缩放前峰值为 A 的 18，缩放到 B–D 后 C 的 7.25 没有标记。 | max 依据全量数据还是当前可见窗口？ |
| `bar-click-empty-category` | 点击只有空值的柱图类目时，`click('bar')` 仍发送一次事件，回调中的柱点和矩形均为空。 | 空类目点击是否应派发 bar 事件？还是仅派发类目级事件？ |
| `sankey-missing-link-endpoint` | 只要一条链路指向未声明节点，`setOption` 读取该节点的 ID 时抛出 TypeError，其他有效链路也无法建立。 | 链路引用未声明节点时，应拒绝输入还是跳过该链路？ |
| `gauge-zero-span-angle` | 仪表盘的最小值、最大值和当前值都为 10 时，进度角度为非有限值。 | min === max 是否允许？若不允许，应明确拒绝，而不是要求渲染有限角度。 |

## 复现入口

下列代码保留原审计场景；它们表达待讨论的预期，不代表已经确定的组件契约。

### `bar-click-empty-category`

测试文件：`packages/tvision-charts/src/widget/chartBar/__tests__/chartBarComponent.test.ts`。

```ts
test('[bar-click-empty-category] 点击空值类目不发送柱子点击事件', () => {
    const { chart, bars } = renderBars({
      tooltip: { triggerOn: 'none' },
      series: [{ type: 'bar', name: '计划', data: [3, null, 2, 4, 2] }],
    }, false, 1);
    const onBar = vi.fn();
    chart.on('click', 'bar', onBar);
    try {
      const { x, y } = pointMultiplyMatrix({ x: 1, y: 1 }, bars[0].matrix);
      expect(bars[0].pickOutPointInfo()[0][1].getPoint()).toBeNull();
      chart.handleMouseClickListener({ offsetX: x, offsetY: y, stopPropagation: vi.fn() });
      expect(onBar).not.toHaveBeenCalled();
    } finally {
      chart.off('click', onBar);
    }
  });
```

### `gauge-zero-span-angle`

测试文件：`packages/tvision-charts/src/widget/chartGauge/__tests__/chartGaugeComponent.test.ts`。

```ts
test('[gauge-zero-span-angle] 相同的最小值和最大值不会生成 NaN 弧度', () => {
    const { gauge, context } = renderGauge({ min: 10, max: 10, data: [{ value: 10 }] });
    gauge.draw(context);
    expect(Number.isFinite(gauge.getAngle())).toBe(true);
  });
```

### `line-series-peak-after-zoom`

测试文件：`packages/tvision-charts/src/widget/chartLine/__tests__/chartLine.test.ts`。

```ts
test('[line-series-peak-after-zoom] 窗口排除旧峰值时标记当前峰值', () => {
    const markLine: MarkLineOption = { data: [{ type: 'max' }], lineStyle: markStyle, precision: 1 };
    const { chart, context, lines: [line] } = renderLines(zoomOptions, [{ markLine }]);
    recordSeriesMarkLine(line, context);
    expect(context.fillText.mock.calls.some(([text]) => String(text).includes('(A, 18.0)'))).toBe(true);

    chart.changeProgress(0.25, 0.75);
    flushChartZoom(chart);
    expect(line.getPointInfoList().map(point => point.getXValue())).toEqual(['B', 'C', 'D']);
    recordSeriesMarkLine(line, context);
    expect(context.fillText.mock.calls.some(([text]) => String(text).includes('(C, 7.3)'))).toBe(true);
  });
```

### `liquid-fill-null-wave`

测试文件：`packages/tvision-charts/src/widget/chartLiquidFill/__tests__/chartLiquidFill.test.ts`。

```ts
test('[liquid-fill-null-wave] 空值与有效液位混合时跳过空值', () => {
    const chart = createChart({});
    chart.initWaves({ data: [null, { value: 0.5 }] });
    expect(chart.waveDatas.map(({ value }) => value)).toEqual([0.5]);
  });
```

### `sankey-missing-link-endpoint`

测试文件：`packages/tvision-charts/src/widget/chartSankey/__tests__/ChartSankeyComponent.test.ts`。

```ts
test('[sankey-missing-link-endpoint] 忽略无效链路时保留其他有效链路', () => {
    const option = {
      ...series, links: [...series.links, { source: '输入', target: '未声明节点', value: 2 }],
    };
    harness = createChartHarness('sankey');
    const { chart } = harness;
    expect(() => chart.setOption({ animation: false, series: [option] }, 'tvision')).not.toThrow();
    chart.eventHandler.batchRun();
    const links = chart.dataContainer.getPipelines().filter(item => item instanceof SankeyLink);
    expect(links).toHaveLength(3);
  });
```
