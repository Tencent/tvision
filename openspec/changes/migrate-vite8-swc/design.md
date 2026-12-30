## Context

React 版本和浏览器能力是独立约束。仍有下游代码用 ES5 风格的父构造函数调用。

## Decisions

- Vite 8 按 ES2015 输出库，Oxc 先处理 TypeScript 和类字段，SWC 仅为核心包降级类继承，辅助函数随包构建。原生类不能通过 `.call()` 调用。
- 封装包的模块入口引用核心包，独立 UMD 内联核心源码。Component 按文件输出并保留不含源码的映射。
- 开发时使用源码别名。产物预览先构建，再按包入口加载，独立缓存避免两种模式互相干扰。

## Risks

只依赖原型枚举来复制构造函数的下游需要显式读取 `prototype.constructor`。仅保留 Webpack 消费端测试，防止 CJS 具名导出回归。
