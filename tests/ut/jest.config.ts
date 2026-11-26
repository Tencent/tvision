/*
 * For a detailed explanation regarding each configuration property and type check, visit:
 * https://jestjs.io/docs/configuration
 */

export default {
  // Automatically clear mock calls, instances, contexts and results before every test
  clearMocks: true,

  // Indicates whether the coverage information should be collected while executing the test
  collectCoverage: true,

  // The directory where Jest should output its coverage files
  coverageDirectory: "coverage",

  // 默认支持 DOM 环境模拟
  testEnvironment: "jsdom",

  // A preset that is used as a base for Jest's configuration
  preset: "ts-jest",

  // The root directory that Jest should scan for tests and modules within
  rootDir: "../../",

  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "tests/ut/tsconfig.json",
      },
    ],
  },

  // 单测覆盖目标
  collectCoverageFrom: ["packages/tvision-charts/src/**/*.ts"],

  // tvision-token 的 esm 产物不经 transform，jest 无法解析其 export 语法。
  // 该包同时提供了内容一致的 cjs 产物，测试环境下改走 cjs。
  moduleNameMapper: {
    "^tvision-charts$": "<rootDir>/packages/tvision-charts/src/index.ts",
    "^tvision-token/esm/(.*)$": "tvision-token/cjs/$1",
  },

  globals: {
    // 设置小数比较精度
    toBeCloseTo: {
      decimalPlaces: 5,
    },
  },
};
