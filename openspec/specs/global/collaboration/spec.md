# global/collaboration Specification

## Purpose

约定贡献者与 AI 协作时的提交范围、授权和发布边界。分支与提交操作见[贡献指南](../../../../CONTRIBUTING.md)，提交格式按 [commitlint 配置](../../../../commitlint.config.js)检查。

## Requirements

### Requirement: 保护工作区

AI SHALL 保留已有工作，提交、推送、创建 PR 与合并分别按授权执行。发布由维护者按[发布流程](../../../../PUBLISH.md)操作。

#### Scenario: 准备提交

- **WHEN** 用户要求提交
- **THEN** 核实工作分支和暂存范围，一个提交只包含一个逻辑变更。排除凭证、内网信息、调试代码和意外产物。锁文件由包管理器更新。执行[适用检查](../testing/spec.md#requirement-验证矩阵)，不得使用 `--no-verify` 绕过检查。

#### Scenario: 编写提交信息

- **WHEN** 用户要求生成提交信息
- **THEN** 遵循[提交规范](../../../../CONTRIBUTING.md#提交代码)。用中文概括改动，必要时说明背景和方案。可选 scope 用小写英文和连字符表示所属包或图表，例如 `fix(bar): 修复分组柱间距`。跨模块时可省略 scope，不添加自动署名。

#### Scenario: 准备 Pull Request

- **WHEN** 用户要求创建或更新 PR
- **THEN** 核实目标分支并遵循目标仓库的 [PR 模板](../../../../.github/PULL_REQUEST_TEMPLATE.md)，按受影响的包填写变更和更新日志选项。
