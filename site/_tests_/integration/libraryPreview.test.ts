import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfigFromFile } from 'vite';
import { expect, test } from 'vitest';

const site = fileURLToPath(new URL('../../', import.meta.url));
const packages = ['tvision-charts', 'tvision-charts-component', 'tvision-charts-react', 'tvision-charts-vue-next'];

async function previewConfig(mode: string) {
  const result = await loadConfigFromFile({ command: 'serve', mode }, path.join(site, 'vite.config.mjs'));
  return result.config;
}

test('源码预览使用本地别名，产物预览使用包入口，两者缓存隔离', async () => {
  const source = await previewConfig('development');
  const dist = await previewConfig('dist');
  expect(source.cacheDir).not.toBe(dist.cacheDir);
  for (const name of packages) {
    expect(source.resolve.alias[name]).toBe(path.resolve(site, '../packages', name, 'src'));
    expect(dist.resolve.alias[name]).toBeUndefined();
  }
  expect(dist.resolve.alias['tvision-charts/dist/types/export']).toBeUndefined();
  expect(dist.resolve.alias['@']).toBe(source.resolve.alias['@']);
});

test.each(packages.slice(1))('%s 保留按路径引用和内部构建入口', (name) => {
  const cwd = path.resolve(site, '../packages', name);
  const output = path.join(cwd, 'node_modules/.cache/build-output-test');
  try {
    execFileSync(process.execPath, ['../../common/build-library.mjs', '--test'], {
      cwd,
      env: { ...process.env, BUILD_TARGET: 'internal' },
    });
    const read = (file: string) => readFileSync(path.join(output, file), 'utf8');
    const files = readdirSync(output, { recursive: true, encoding: 'utf8' });
    expect(read('esm/index.js')).toMatch(/export /);
    if (name === 'tvision-charts-component') {
      expect(read('esm/basicBar/index.js')).toContain('tslib');
      expect(read('esm/basicStat/index.js')).not.toContain('@oxc-project/runtime');
      const entries = files.filter(file => file.endsWith('.js'));
      expect(files.filter(file => file.endsWith('.map'))).toHaveLength(entries.length);
      for (const entry of entries) {
        const map = JSON.parse(read(entry + '.map'));
        expect(map.sources.length).toBeGreaterThan(0);
        expect(map.sourcesContent).toBeUndefined();
      }
    } else {
      expect(read('cjs/index.js')).toContain('module.exports');
      expect(files.filter(file => file.endsWith('.map'))).toEqual([]);
      for (const file of ['esm/component.js', 'cjs/component.js', name + '.js', name + '.min.js']) {
        expect(existsSync(path.join(output, file))).toBe(true);
      }
    }
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}, 60_000);
