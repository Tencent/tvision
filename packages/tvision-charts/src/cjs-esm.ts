// CJS / ESM 构建入口文件
// 复用 umd.ts 的全局变量初始化和导出，并补齐 default 导出。
// UMD 构建仍使用 umd.ts：UMD 会把所有导出挂到全局对象上，补齐 default 会覆盖页面已有的 window.default。
export * from './umd';
// `export *` 不会转发 default，需显式导出
export { default } from './index';
