import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const projectRoots = {
  '@tvision-charts': './packages/tvision-charts',
  '@tvision-charts-react': './packages/tvision-charts-react',
  '@tvision-charts-vue-next': './packages/tvision-charts-vue-next',
  '@tvision-site': './site',
  '@tvision-specs': './openspec',
};

export default defineConfig({
  resolve: {
    alias: [
      ...Object.entries(projectRoots).map(([find, root]) => ({
        find,
        replacement: fileURLToPath(new URL(root, import.meta.url)),
      })),
      {
        find: /^tvision-charts$/,
        replacement: fileURLToPath(new URL('./packages/tvision-charts/src/index.ts', import.meta.url)),
      },
    ],
  },
  test: {
    allowOnly: false,
    clearMocks: true,
    projects: Object.entries(projectRoots).map(([name, root]) => ({
      extends: true,
      root: fileURLToPath(new URL(root, import.meta.url)),
      test: {
        name,
        include: ['_tests_/**/*.test.ts'],
      },
    })),
    server: {
      // tvision-token publishes ESM files under a package without type: module.
      deps: { inline: ['tvision-token'] },
    },
    coverage: {
      provider: 'istanbul',
      include: ['packages/tvision-charts/src/**/*.ts'],
    },
  },
});
