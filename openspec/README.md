# TVision 规格索引

`specs/<领域>/<能力>/spec.md` 保存现行约定。`changes/<变更名>/specs/` 中的增量沿用完整能力路径。使用 `openspec list --specs` 或查找 `specs/**/spec.md` 发现能力。以下是常用入口，新增图表无需登记。

## 按职责选择规格

| 目录         | 负责什么               | 示例                                                                                                                                                                                                                             |
| ------------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `global`     | 全仓库的开发约定       | [架构边界](specs/global/architecture/spec.md)、[编码规范](specs/global/coding-style/spec.md)、[兼容性](specs/global/compatibility/spec.md)                                                                                       |
| `core`       | 图表共享的引擎机制     | [绘制器注册](specs/core/registry/spec.md)、[配置合并](specs/core/option/spec.md)、[主题](specs/core/theme/spec.md)、[坐标系](specs/core/coordinate/spec.md)、[绘制](specs/core/canvas/spec.md)、[事件](specs/core/event/spec.md) |
| `charts`     | 某一种图表特有的行为   | [柱间距](specs/charts/bar/spec.md)、[折线空值](specs/charts/line/spec.md)、[仪表盘半径](specs/charts/gauge/spec.md)                                                                                                              |
| `components` | 多种图表复用的界面组件 | [提示框](specs/components/tooltip/spec.md)                                                                                                                                                                                       |

## 按任务阅读

- 开发前按[变更流程](specs/global/workflow/spec.md#requirement-选择变更路径)判断是否需要提案，按[验证矩阵](specs/global/testing/spec.md#requirement-验证矩阵)确认测试范围。排障参考[源码导航](specs/global/architecture/spec.md#源码导航)与[开发环境](../CONTRIBUTING.md#进行开发)。
- 本地复核和 PR 评审共用[审查标准](specs/global/code-review/spec.md)与受影响的能力规格。性能结论见[性能比较](specs/global/testing/spec.md#requirement-性能比较)。
- 提交和 PR 见[协作要求](specs/global/collaboration/spec.md)。需要归档时按[归档流程](specs/global/workflow/spec.md#requirement-归档流程)处理。
- AI 工具的任务入口见 [AGENTS.md](../AGENTS.md)。
