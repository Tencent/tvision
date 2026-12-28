## ADDED Requirements

### Requirement: 浏览器和框架支持范围

图表库 SHALL 支持现代浏览器，不再支持 IE 11。React 封装 SHALL 保持 React 和 React DOM 16.3.2 的最低版本要求。

#### Scenario: 旧版 React 在现代浏览器中运行

- **WHEN** 使用 React 和 React DOM 16.3.2 加载 React 封装
- **THEN** 图表可以挂载、更新和卸载

#### Scenario: 下游使用降级后的类继承

- **WHEN** 下游子类通过 `ChartCore.call(this, ...)` 初始化
- **THEN** 父构造函数仍可调用，原型方法仍可访问，不要求派生类的 `prototype.constructor` 可枚举

#### Scenario: 预览构建产物

- **WHEN** 在仓库根目录运行 `pnpm dev:dist`
- **THEN** 先构建四个包，再按包入口加载图表，常规 `pnpm dev:site` 继续使用源码
