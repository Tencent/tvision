import { readFileSync } from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import { transform } from '@swc/core';

const root = process.cwd();
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const outDir = process.argv.includes('--test') ? 'node_modules/.cache/build-output-test' : 'dist';
const internal = process.env.BUILD_TARGET === 'internal';

// 一次命令会分别生成三种格式，相同源码只转换一次。
const transformed = new Map();
const swcClasses = {
  name: 'tvision-swc-classes',
  enforce: 'post',
  transform: {
    filter: { id: /\/tvision-charts\/src\/.*\.[jt]sx?$/ },
    async handler(code, id) {
      const previous = transformed.get(id);
      if (previous?.source === code) return previous.output;
      const { code: output } = await transform(code, {
        configFile: false,
        swcrc: false,
        module: { type: 'es6' },
        jsc: { externalHelpers: true },
        // 用现代目标避免 SWC 重复降级其他语法，仅显式转换类以支持 .call() 继承。
        // 浏览器的最终语法目标由 Vite 的 build.target 控制。
        env: { targets: { chrome: '120' }, include: ['transform-classes'], loose: true },
      });
      transformed.set(id, { source: code, output });
      return output;
    },
  },
};

function bundle(lib, { external, output, alias, plugins, minify = true, sourcemap = false, clean = false } = {}) {
  return build({
    configFile: false,
    publicDir: false,
    plugins,
    resolve: { alias },
    // 核心库在 SWC 转换类之前需要先展开类字段和静态块。
    oxc: { target: pkg.name === 'tvision-charts' ? 'es2015' : undefined, jsx: { runtime: 'classic' } },
    build: {
      lib,
      outDir,
      emptyOutDir: clean,
      target: 'es2015',
      minify,
      sourcemap,
      rolldownOptions: { external, output },
    },
  });
}

const fileName = (format, name) => `${format === 'es' ? 'esm' : format}/${name}.js`;

async function core() {
  await bundle({ entry: 'src/cjs-esm.ts', formats: ['es', 'cjs'], fileName: format => fileName(format, 'index') }, {
    clean: true,
    plugins: [swcClasses],
    output: { exports: 'named', minify: true },
  });
  // 旧 UMD 将具名导出直接挂到 self，不能用 default 覆盖页面已有值。
  await bundle({ entry: 'src/umd.ts', formats: ['umd'], name: 'self', fileName: () => 'umd/index.js' }, {
    plugins: [swcClasses],
    output: { extend: true, exports: 'named', esModule: false, generatedCode: { symbols: false } },
  });
}

async function wrapper(framework, globalName) {
  const entry = 'src/index.ts';
  await bundle({ entry, formats: ['es', 'cjs'], fileName }, {
    clean: true,
    external: [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies || {}), framework],
    minify: !internal,
    output: internal ? { preserveModules: true, preserveModulesRoot: 'src' } : { minify: true },
  });
  // 独立 script 标签只需要框架全局变量，核心库随 UMD 一起分发。
  for (const minify of internal ? [true, false] : [true]) {
    const filename = pkg.name + (minify ? '.min.js' : '.js');
    await bundle({ entry, formats: ['umd'], name: 'TvisionCharts', fileName: () => filename }, {
      alias: { 'tvision-charts': path.resolve('../tvision-charts/src') },
      external: [framework],
      output: { exports: 'default', globals: { [framework]: globalName } },
      minify,
    });
  }
}

async function component() {
  // 延用组件包的 TS 降级和 tslib 助手，避免给按需加载的模块引入新的运行时依赖。
  const { default: ts } = await import('typescript');
  const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
  const { options, fileNames } = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const modules = new Map();
  const transpile = {
    name: 'component-typescript',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.tsx?$/.test(id)) return;
      const result = ts.transpileModule(code, { fileName: id, compilerOptions: options });
      modules.set(id, result);
      return { code: result.outputText, map: result.sourceMapText };
    },
    generateBundle(_, files) {
      // 纯转导出和类型模块没有可映射的代码，Rolldown 会省略其映射文件。
      for (const chunk of Object.values(files)) {
        if (chunk.type !== 'chunk' || files[chunk.fileName + '.map']) continue;
        const source = modules.get(chunk.facadeModuleId);
        if (!source) continue;
        chunk.code = source.outputText;
        const map = JSON.parse(source.sourceMapText);
        const dir = path.dirname(path.resolve(outDir, chunk.fileName));
        map.sources = [path.relative(dir, chunk.facadeModuleId).split(path.sep).join('/')];
        this.emitFile({ type: 'asset', fileName: chunk.fileName + '.map', source: JSON.stringify(map) });
      }
    },
  };
  // 每个文件都是入口，保留按路径导入和仅含类型的空模块。
  const entry = {};
  for (const file of fileNames) {
    if (file.endsWith('.d.ts')) continue;
    const name = path.relative(options.rootDir, file).split(path.sep).join('/');
    entry[name.replace(/\.[jt]sx?$/, '')] = file;
  }
  await bundle({ entry, formats: ['es'], fileName: (_, name) => 'esm/' + name + '.js' }, {
    clean: true,
    minify: false,
    sourcemap: true,
    plugins: [transpile],
    external: ['react', ...Object.keys(pkg.dependencies)],
    output: { preserveModules: true, preserveModulesRoot: 'src', sourcemapExcludeSources: true },
  });
}

switch (pkg.name) {
  case 'tvision-charts': await core(); break;
  case 'tvision-charts-react': await wrapper('react', 'React'); break;
  case 'tvision-charts-vue-next': await wrapper('vue', 'Vue'); break;
  case 'tvision-charts-component': await component(); break;
  default: throw new Error('Unknown library: ' + pkg.name);
}
