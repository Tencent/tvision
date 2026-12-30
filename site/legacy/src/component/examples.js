// 单独扫描 glob，避免依赖预构建将 JSX 入口按普通 JS 解析。
export default import.meta.glob('./examples/*/*.jsx')
