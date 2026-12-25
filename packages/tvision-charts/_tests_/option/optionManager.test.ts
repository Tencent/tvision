// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';
import { OptionManager } from '@tvision-charts/src/option/optionManager';

describe('OptionManager', () => {
  let optionManager: OptionManager;

  beforeEach(() => {
    optionManager = new OptionManager();
    optionManager.destroy();
  });

  test('rawOption', () => {
    expect(optionManager.getRawOption()).toBeUndefined();
    optionManager.setRawOption({ title: '测试标题' });
    expect(optionManager.getRawOption().title).toEqual('测试标题');
  });

  test('option', () => {
    optionManager.setOption({ title: '测试标题' });
    expect(optionManager.getOption().title).toEqual('测试标题');
    expect(optionManager.getOption().series).toBeUndefined();
    optionManager.setOption({ title: '测试标题2', series: [{ name: '' }] });
    expect(optionManager.getOption().title).toEqual('测试标题2');
    expect(optionManager.getOption().series).toBeTruthy();
    expect(optionManager.getOption().series[0].name).toEqual('');
    optionManager.setOption({ series: [{ name: '测试' }] });
    expect(optionManager.getOption().series[0].name).toEqual('测试');

    optionManager.destroy();
    expect(optionManager.getOption().title).toBeUndefined();
    expect(optionManager.getOption().series).toBeUndefined();
  });

  test('series type 归一为标准写法（忽略大小写）', () => {
    optionManager.setOption({ series: [{ name: '分区使用情况', type: 'hBar' }] });
    expect(optionManager.getOption().series[0].type).toEqual('HBar');
    optionManager.setOption({ series: [{ type: 'line' }] });
    expect(optionManager.getOption().series[0].type).toEqual('line');
  });

  test('自定义 series type 归一为绘制器的注册名，未注册的类型原样保留', () => {
    optionManager.setOption({ series: [{ type: 'myTopo' }] });
    expect(optionManager.getOption().series[0].type).toEqual('myTopo');

    optionManager.setRegisteredChartTypes(['line', 'myTopo']);
    optionManager.setOption({ series: [{ type: 'MYTOPO' }, { type: 'topo' }, { type: 'LINE' }, { name: '无 type' }] });
    const series = optionManager.getOption().series;
    expect(series.map((serie) => serie.type)).toEqual(['myTopo', 'topo', 'line', undefined]);
    // 没写 type 的 series 不会多出 type 键
    expect('type' in series[3]).toBe(false);
  });

  test('与内置类型仅大小写不同的自定义类型，精确命中注册名时保持原样', () => {
    optionManager.setRegisteredChartTypes(['Line']);
    optionManager.setOption({ series: [{ type: 'Line' }, { type: 'line' }, { type: 'LINE' }] });
    expect(optionManager.getOption().series.map((serie) => serie.type)).toEqual(['Line', 'line', 'line']);
  });

  test('isCategory', () => {
    expect(OptionManager.isCategory({ type: 'category' })).toBeTruthy();
    expect(OptionManager.isCategory({ data: [] })).toBeTruthy();
    expect(OptionManager.isCategory({ type: 'value' })).toBeFalsy();
  });
  test('theme', () => {
    optionManager.setOption({});
    expect(optionManager.getTheme()).toEqual('default');
    optionManager.setTheme('dark');
    expect(optionManager.getTheme()).toEqual('dark');
    optionManager.setTheme('unknow');
    expect(optionManager.getTheme()).toEqual('default');
    optionManager.setOption({}, 'dark');
    expect(optionManager.getTheme()).toEqual('dark');
    expect(optionManager.isDarkTheme()).toBeTruthy();
  });
  test('tvision.dark markLine 使用深色主题默认线色并保留用户自定义颜色', () => {
    optionManager.setOption({
      series: [{ type: 'line', data: [1, 2, 3] }],
      markLine: {
        lineStyle: { width: 2, type: 'dashed', opacity: 0.5 },
        data: [{ type: 'max', yAxisIndex: 0 }],
      },
    }, 'tvision.dark');
    let markLine = optionManager.getFromOption('markLine');
    expect(markLine.lineStyle.normal.color).toEqual('rgba(255, 255, 255, 0.5)');
    expect(markLine.bubble.fontColor).toEqual('rgba(255, 255, 255, 0.6)');

    optionManager.setOption({
      series: [{ type: 'line', data: [1, 2, 3] }],
      markLine: {
        lineStyle: { normal: { color: '#e54545' } },
        data: [{ type: 'max', yAxisIndex: 0 }],
      },
    }, 'tvision.dark');
    markLine = optionManager.getFromOption('markLine');
    expect(markLine.lineStyle.normal.color).toEqual('#e54545');
  });
  test('getPointSelectedAnimation', () => {
    expect(optionManager.getPointSelectedAnimation()).toBeFalsy();
    const pointSelectedAnimation = {};
    optionManager.setOption({ pointSelectedAnimation });
    expect(optionManager.getPointSelectedAnimation()).toEqual(
      pointSelectedAnimation
    );
  });
  test('getLineSelectedAnimation', () => {
    expect(optionManager.getLineSelectedAnimation()).toBeFalsy();
    const lineSelectedAnimation = {};
    optionManager.setOption({ lineSelectedAnimation });
    expect(optionManager.getLineSelectedAnimation()).toEqual(
      lineSelectedAnimation
    );
  });
  test('clickEvent', () => {
    expect(optionManager.getClickEvent()).toBeNull();
    expect(optionManager.getClickAttachmentEvent()).toBeNull();
    expect(optionManager.getDBClickEvent()).toBeNull();
    expect(optionManager.getClickBlankEvent()).toBeNull();
    const onEvent = {
      click: () => {},
      clickAttachment: () => {},
      dbclick: () => {},
      clickBlank: () => {},
    };
    optionManager.setOption({ onEvent });
    expect(optionManager.getClickEvent()).toBeTruthy();
    expect(optionManager.getClickAttachmentEvent()).toBeTruthy();
    expect(optionManager.getDBClickEvent()).toBeTruthy();
    expect(optionManager.getClickBlankEvent()).toBeTruthy();
    Object.keys(onEvent).forEach((key) =>
      expect(optionManager.getOnEvent(key)).toBeTruthy()
    );
  });
  test('indexRange', () => {
    expect(optionManager.getIndexRange().startIndex).toEqual(-1);
    expect(optionManager.getIndexRange().endIndex).toEqual(-1);
    optionManager.setIndexRange(1, 2);
    expect(optionManager.getIndexRange().startIndex).toEqual(1);
    expect(optionManager.getIndexRange().endIndex).toEqual(2);
  });
  test('size', () => {
    const size = { width: 100, height: 200 };
    expect(optionManager.getSize()).toBeUndefined();
    optionManager.setSize(size);
    expect(optionManager.getSize().width).toEqual(size.width);
    expect(optionManager.getSize().height).toEqual(size.height);
  });
  test('xAxis', () => {
    expect(optionManager.getXAxis()).toBeUndefined();
    const data = ['a', 'b', 'c'];
    optionManager.setOption({
      xAxis: {
        type: 'category',
        data,
      },
    });
    expect(optionManager.getXAxisCount()).toEqual(data.length);
    expect(optionManager.getXAxis(1)).toBeUndefined();
    expect(optionManager.getXAxisData()).toEqual(data);
    expect(optionManager.getXAxisData(1).length).toEqual(0);
  });
  test('getBackgroundImage', () => {
    expect(optionManager.getBackgroundImage()).toBeUndefined();
    optionManager.setOption({ backgroundImage: 'test' });
    expect(optionManager.getBackgroundImage()).toEqual('test');
  });
  test('getTitle', () => {
    expect(optionManager.getTitle()).toBeUndefined();
    optionManager.setOption({ title: 'test' });
    expect(optionManager.getTitle()).toEqual('test');
  });
  test('getGrid', () => {
    expect(optionManager.getGrid()).toBeNull();
    const grid = {
      top: 10,
      bottom: 10,
      left: 10,
      right: '10%',
    };
    optionManager.setOption({ grid });
    expect(optionManager.getGrid().paddingTop).toEqual(grid.top);
    expect(optionManager.getGrid().paddingBottom).toEqual(grid.bottom);
    expect(optionManager.getGrid().paddingLeft).toEqual(grid.left);
    expect(optionManager.getGrid().paddingRight).toEqual(grid.right);
    expect(optionManager.getGrid(100).paddingLeft).toEqual(grid.left);
    expect(optionManager.getGrid(100).paddingRight).toEqual(10);
    expect(optionManager.getGrid(null, 100).paddingTop).toEqual(grid.top);
    expect(optionManager.getGrid(null, 100).paddingBottom).toEqual(grid.bottom);
    expect(optionManager.getGrid(100, 100).paddingTop).toEqual(grid.top);
    expect(optionManager.getGrid(100, 100).paddingBottom).toEqual(grid.bottom);
  });
  test('series', () => {
    expect(optionManager.getSeriesDataByIndex(0).length).toEqual(0);
    const item = {
      name: 'test',
      data: [1, 2, 3],
    };
    const series = [item];
    optionManager.setOption({ series });
    expect(optionManager.getSeries().length).toEqual(1);
    expect(optionManager.getSeries()[0].data.length).toEqual(3);
    expect(optionManager.getSeriesDataByIndex(0).length).toEqual(3);
    expect(optionManager.getSeriesNameByIndex(0).name).toEqual(item.name);
    expect(optionManager.getTwoSeriesMap().xFirstMap[0][0][0].name).toEqual(
      item.name
    );
    expect(optionManager.getTwoSeriesMap().yFirstMap[0][0][0].name).toEqual(
      item.name
    );
    expect(optionManager.getValuesArray().length).toEqual(1);
    expect(optionManager.getValuesArray()[0].length).toEqual(3);
  });
  test('color', () => {
    optionManager.setOption({});
    expect(optionManager.getColorByIndex(0)).toEqual('#0052D9');
    expect(optionManager.getPieColorByIndex(0)).toEqual('#0052D9');
    optionManager.setOption({ color: ['red'] });
    expect(optionManager.getColorByIndex(0)).toEqual('red');
    expect(optionManager.getPieColorByIndex(0)).toEqual('red');
  });
  test('dataZoom', () => {
    expect(optionManager.getDataZoom()).toBeUndefined();
    expect(optionManager.getDataZoomResetLabel()).toEqual('重置');
    // 默认不展示缩放重置按钮，仅当 dataZoom[1] 显式配置 showResetBtn 时按其值展示（对齐 v2 a9b318ba / master c76199c7）
    expect(optionManager.showResetBtn()).toEqual(false);
    optionManager.setOption({
      dataZoom: [
        { start: 0, end: 101 },
        { type: 'inside', show: true, resetText: '测试' },
      ],
    });
    expect(optionManager.getDataZoom().start).toEqual(0);
    expect(optionManager.getDataZoom().end).toEqual(1);
    expect(optionManager.getDataZoomResetLabel()).toEqual('测试');
    // dataZoom[1] 未显式配置 showResetBtn 时仍不展示
    expect(optionManager.showResetBtn()).toEqual(false);
    optionManager.setOption({
      dataZoom: [{}, { showResetBtn: false }],
    });
    expect(optionManager.showResetBtn()).toEqual(false);
    optionManager.setOption({
      dataZoom: [{}, { showResetBtn: true }],
    });
    expect(optionManager.showResetBtn()).toEqual(true);
  });
  test('formatter', () => {
    expect(optionManager.getXAxisLabelFormatter()).toBeUndefined();
    expect(optionManager.getYAxisLabelFormatter()).toBeUndefined();
    const formatter = () => {};
    optionManager.setOption({
      yAxis: [
        { type: 'category', data: ['a', 'b', 'c'], axisLabel: { formatter } },
      ],
    });
    expect(optionManager.getYAxisLabelFormatter()).toEqual(formatter);
  });
  test('getTooltip', () => {
    expect(optionManager.getTooltip()).toBeUndefined();
    optionManager.setOption({ tooltip: 'test' });
    expect(optionManager.getTooltip()).toEqual('test');
  });
  test('getFromOption', () => {
    expect(optionManager.getFromOption('title')).toBeUndefined();
    expect(optionManager.getFromOption('title', 'test')).toEqual('test');
    optionManager.setOption({ title: 'test2' });
    expect(optionManager.getFromOption('title')).toEqual('test2');
  });
  test('mergeOption', () => {
    expect(optionManager.mergeOption({ title: 'test' }, 'dark').title).toEqual(
      'test'
    );
    expect(optionManager.mergeOption({ title: 'test2' }, 'dark').title).toEqual(
      'test2'
    );
  });
  test('getSerieMaxDataLength', () => {
    expect(optionManager.getSerieMaxDataLength()).toEqual(0);
    const series = [
      {
        name: 'test',
        data: [1, 2, 3],
      },
    ];
    optionManager.setOption({ series });
    expect(optionManager.getSerieMaxDataLength()).toEqual(3);
  });
});
