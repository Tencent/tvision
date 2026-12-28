## Why

四个包原先分别使用 Webpack、Rollup 和 TypeScript 构建，站点开发直接加载源码，无法通过同一套示例检查发布入口。旧版产物已有 IE 11 无法解析的语法。

## What Changes

- 站点和库使用 Vite 8，核心库使用 SWC 转换类，新增 `pnpm dev:dist`。
- **BREAKING** 不再支持 IE 11，不在核心库内注入面向 IE 的 Polyfill。
- 保留 React 和 React DOM 的最低版本 16.3.2、包入口、类型声明路径和 UMD 全局变量。

## Impact

依赖旧内置补丁的应用需按运行环境提供缺失的 API。派生类原型的 `constructor` 不再可枚举，直接访问和继承仍受支持。
