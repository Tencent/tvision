# 主题 ~src/theme/

> 默认主题为浅色主题

### 新增图表主题方法

1. 在 `src/utils/constant.ts` 中新增主题名常量，并加进 `LIGHT_THEMES`（浅色）或 `DARK_THEMES`（深色）。
   漏掉这一步的话，`setTheme()` 的白名单校验会把主题回退成 `default`，`isDarkTheme()` 也会恒为 `false`。
2. 在 [./presets/](./presets/) 下新建主题文件，导出 `{ name, options }`：
   `name` 用上一步的常量，`options` 用 `assign(getDefaultOption(), getXxxOptions())` 合并默认配置。
3. 在 [./presets/index.ts](./presets/index.ts) 中导出该主题文件。

`manager.ts` 会在模块加载时遍历 `presets` 按 `name` 自动注册，不需要再改动 `optionManager`。

### 新增图表的默认 Tooltip

1. 在 [./default.ts](./default.ts) 文件中搜索 `SERIES_WITH_TOOLTIP` 并添加新增图表的类型名
2. 修改 `getTipContent` 方法。