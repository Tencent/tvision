# global/coding-style Specification

## Purpose

约定图表业务源码的类型和比较方式。项目脚本沿用 Node.js 模块格式。用于跨图表实现和审查时确定输入类型处理方式。优先复用 `utils/commonUtil.ts` 的 `assignEx`、`get`、`clone` 等工具。沿用所在文件的命名与引号风格，注释说明设计原因。

## Requirements

### Requirement: 类型与比较

新增图表业务代码 SHALL 使用 TypeScript，避免通过 any 或类型断言跳过检查，使用严格相等比较。

#### Scenario: 输入类型不确定

- **WHEN** 外部数据可能为数字、字符串或空值
- **THEN** 先收窄类型再处理，比较时区分数值 0 和字符串 "0"
