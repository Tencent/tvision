import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const packageRoot = fileURLToPath(new URL('../../', import.meta.url));
const outputRoot = path.join(packageRoot, 'node_modules', '.cache', 'build-output-test');
const outputFile = {
  umd: path.join(outputRoot, 'umd', 'index.js'),
  cjs: path.join(outputRoot, 'cjs', 'index.js'),
  esm: path.join(outputRoot, 'esm', 'index.js'),
};

function runWebpack(config: any) {
  const compiler = require('webpack')(config);
  return new Promise<void>((resolve, reject) => {
    compiler.run((error: Error | null | undefined, stats: { hasErrors: () => boolean; toString: (options: object) => string } | undefined) => {
      if (error) {
        reject(error);
      } else if (stats?.hasErrors()) {
        reject(new Error(stats.toString({ all: false, errors: true })));
      } else {
        compiler.close(() => resolve());
      }
    });
  });
}

// 用正式的 Vite 构建脚本输出到隔离目录，不覆盖开发者的 dist。
function buildOutputs() {
  execFileSync(process.execPath, ['../../common/build-library.mjs', '--test'], {
    cwd: packageRoot,
  });
}

/**
 * 按浏览器环境加载 UMD：没有 module / exports / define，UMD 会把所有导出挂到 self（即 window）上。
 * 加载的是本测试刚构建出的产物，不含外部输入。
 */
// eslint-disable-next-line no-new-func
const loadUmd = () => new Function('module', 'exports', 'define', readFileSync(outputFile.umd, 'utf8'))(undefined, undefined, undefined);

describe('构建产物导出', () => {
  beforeAll(buildOutputs, 300_000);
  afterAll(() => {
    rmSync(outputRoot, { recursive: true, force: true });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('UMD 挂载原有全局变量，且不覆盖页面已有的 window.default', () => {
    const root: Record<string, unknown> = { default: '页面已有值' };
    vi.stubGlobal('self', root);
    vi.stubGlobal('window', root);

    loadUmd();

    expect(typeof root.ChartCore).toBe('function');
    expect(typeof root.Chart).toBe('function');
    expect(root.TCharts).toBe(root.Chart);
    expect(root.UWChart).toBe(root.Chart);
    expect(root.default).toBe('页面已有值');
    expect(Object.prototype.toString.call(root)).toBe('[object Object]');
  });

  it('CJS 导出完整命名空间，require 后可具名读取 ChartCore', () => {
    vi.stubGlobal('self', globalThis);
    vi.stubGlobal('window', globalThis);

    const exported = require(outputFile.cjs);

    expect(exported).toBeTypeOf('object');
    expect(typeof exported.ChartCore).toBe('function');
    expect(exported.default).toBe(exported.Chart);

    expect(Object.keys(exported.ChartCore.prototype)).toContain('setOption');
  });

  it.each(['ChartCore', 'Chart'])('下游编译到 ES5 的子类可调用 %s 构造函数', (name) => {
    vi.stubGlobal('self', globalThis);
    vi.stubGlobal('window', globalThis);
    const { ChartCore, [name]: Parent } = require(outputFile.cjs);
    const instance = Object.create(Parent.prototype);
    const chart = Parent.call(instance, 'line', null) || instance;

    expect(chart.instanceId).toBeTypeOf('string');
    expect(chart.constructor).toBe(Parent);
    expect(chart).toBeInstanceOf(ChartCore);
    expect(chart.setOption).toBeTypeOf('function');
  });

  it('webpack 下游通过 main 字段消费 CJS 时，具名导入可用', async () => {
    const consumerDir = path.join(outputRoot, 'consumer');
    mkdirSync(consumerDir, { recursive: true });
    writeFileSync(path.join(consumerDir, 'entry.js'), [
      "import { ChartCore, Chart } from 'tvision-charts';",
      'export { ChartCore, Chart };',
    ].join('\n'));
    await runWebpack({
      mode: 'development',
      devtool: false,
      target: 'node',
      entry: path.join(consumerDir, 'entry.js'),
      output: { path: consumerDir, filename: 'bundle.js', libraryTarget: 'commonjs2' },
      resolve: {
        // 等价于下游把 tvision-charts 解析到 main 字段（dist/cjs/index.js）的效果
        alias: { 'tvision-charts': outputFile.cjs },
      },
      optimization: { minimize: false },
    });

    vi.stubGlobal('self', globalThis);
    vi.stubGlobal('window', globalThis);
    const bundle = require(path.join(consumerDir, 'bundle.js'));

    expect(typeof bundle.ChartCore).toBe('function');
    expect(bundle.Chart).toBeTypeOf('function');
  }, 120_000);

  it('ESM 同时提供具名导出和默认导出', () => {
    // Node 按文件扩展名 / package.json 判定模块类型，复制为 .mjs 保证按 ESM 加载
    const entry = path.join(path.dirname(outputFile.esm), 'index.mjs');
    writeFileSync(entry, readFileSync(outputFile.esm));
    const script = [
      'globalThis.window = globalThis;',
      `const m = await import(${JSON.stringify(pathToFileURL(entry).href)});`,
      'console.log(JSON.stringify({ names: Object.keys(m).sort(), defaultIsChart: m.default === m.Chart }));',
    ].join('\n');

    const result = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' }));

    expect(result.names).toContain('ChartCore');
    expect(result.names).toContain('default');
    expect(result.defaultIsChart).toBe(true);
  }, 60_000);
});
