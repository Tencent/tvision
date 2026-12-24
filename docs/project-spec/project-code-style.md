# 项目代码偏好

> 记录跨目录、长期稳定，且无法完全交给格式化或静态检查工具的编码惯例。
> 编写或评审代码，且周边代码不足以判断惯例时读取。新增或修改图表配置项、tooltip、点击事件时必须读取「总体原则」中的前三条。

## 总体原则

- **类型优先：** 新增代码使用 TypeScript，避免用 `any` 或类型断言绕过检查。对外配置的变化要同步到 `packages/tvision-charts/src/export/` 下的类型定义。
- **配置与 ECharts 保持一致：** 新增图表配置项时，优先采用 ECharts 中对应配置的名称、结构和取值方式，让熟悉 ECharts 的用户可以沿用原有写法。已有配置项保持用法兼容，不改名、不改变含义；确需调整时，先说明原因并征得用户确认。
- **单个图表的功能放在图表自己的目录：** 某种图表独有的功能，例如提示框（tooltip）和点击事件的处理，放在 `packages/tvision-charts/src/widget/<图表名>/` 目录下，不写进 `chart-core.ts` 等公共代码。处理类（`TooltipHandler`、`ClickHandler`）由图表的 `*Component.createChart` 创建，并以图表类型为 key 登记到公共的控制类（`TooltipControl.registerHandler`、`ClickEventControl.registerHandler`）。运行时依赖通过参数传入：`createChart(optionManager, serie, eventHandler, otherParam)` 接收 `optionManager` 和 `eventHandler`，处理类的方法通过 `params` 参数取得所需对象。不要在处理类里自行 import 或创建全局实例。登记用的 key 要在全部图表中唯一，新增前先搜索 `registerHandler(` 确认没有重名。
- **复用现有工具：** 优先使用 `packages/tvision-charts/src/utils/` 和 `commonUtil.ts` 里已有的函数，例如 `assignEx`、`get`、`clone`，不要另写一套相似逻辑。
- **命名与注释：** 跟随所在文件的风格。核心包源码使用单引号；测试文件里单引号和双引号都有，跟随所在文件的写法。注释多为中文，说明「为什么这样做」而不是复述代码。
- **相等判断：** 核心包的 ESLint 规则放开了 `eqeqeq`，历史代码中存在 `==`。新写的代码使用 `===` 和 `!==`。
- **测试：** 测试文件放在与 `src/` 同级的 `_tests_/` 下，沿用源码目录结构，命名为 `<源码文件名>.test.ts`。依赖浏览器 DOM 的用例在文件首行添加 `// @vitest-environment jsdom`。

## 推荐模式

| 场景 | 推荐做法 | 可参考的位置 |
|---|---|---|
| 为图表类型提供默认配置 | 在图形类上声明静态属性 `defaultSerie`，由 `defaultsManager.register` 登记 | `packages/tvision-charts/src/widget/chartGauge/chartGauge.ts` |
| 新增内置图表 | 在 `widget/` 下实现绘制器，并加入 `chart.ts` 的登记列表 | `packages/tvision-charts/src/widget/chartGauge/chartGaugeComponent.ts` |
| 新增或扩展图表配置项 | 参照 ECharts 中对应配置的写法，并同步更新 `packages/tvision-charts/src/export/` 下的类型定义 | `packages/tvision-charts/src/export/series/line.ts` |
| 为图表添加提示框或点击事件 | 在图表目录下新增处理类，由绘制器创建并登记到对应的控制类 | `packages/tvision-charts/src/widget/chartHBar/`（`TooltipHandler.ts`、`ClickHandler.ts`、`chartHBarComponent.ts`） |
| 新增主题预设 | 在 `theme/presets/` 下新增文件并在主题管理器中登记，按图表类型区分的配置放在 `chartSeries` | `packages/tvision-charts/src/theme/presets/tcloud3/tCloud3.ts` |
| 新增站点示例 | 在 `site/src/demos/<分类>/<示例名>/` 下提供原生、React、Vue 三个入口，共用 `options.ts` | `site/README.md` 的「图表示例」一节 |

## 易混淆示例

百分比的字符串与数字含义不同。例如仪表盘的 `radius: [75, '100%']` 表示内半径固定为 75 像素；`radius: ['75%', '100%']` 表示内半径是外半径的 75%。配置中的尺寸写数字还是百分比字符串，要以对应组件的换算逻辑为准。

## 维护约定

- 同一风格分歧第二次出现后再补充到本文件。
- 能由 ESLint 或类型检查自动保证的规则，不在这里重复。
