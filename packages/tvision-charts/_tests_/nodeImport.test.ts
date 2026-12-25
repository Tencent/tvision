import { describe, expect, test } from 'vitest';

// 覆盖率模式下首次导入入口需要对整个包的源码做插桩，全量运行且机器负载高时会超过默认的 5 秒
const IMPORT_TIMEOUT = 60_000;

describe('非浏览器环境导入', () => {
  test('没有 window 时导入入口不抛 ReferenceError，也不会在全局对象上创建实例表', async () => {
    expect(typeof window).toBe('undefined');

    const entry = await import('../src/index');

    expect(typeof entry.ChartCore.getInstance).toBe('function');
    expect((globalThis as any).__tcharts_map__).toBeUndefined();
    expect(entry.ChartCore.getInstance('not-exist')).toBeUndefined();
    expect(entry.ChartCore.getInstanceByDom(undefined)).toBeUndefined();
  }, IMPORT_TIMEOUT);

  test('没有 window 时导入 umd 入口（CJS/ESM 产物经过）不抛错，也不向全局挂载变量', async () => {
    const umdEntry = await import('../src/umd');

    expect(typeof umdEntry.Chart).toBe('function');
    expect(typeof umdEntry.ChartCore.getInstance).toBe('function');
    expect((globalThis as any).TCharts).toBeUndefined();
    expect((globalThis as any).themeManager).toBeUndefined();
  }, IMPORT_TIMEOUT);
});
