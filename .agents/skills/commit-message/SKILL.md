---
name: commit-message
description: 用户要求编写 Git 提交信息或将本地改动提交到当前分支时使用。
---

按[提交规范](../../../CONTRIBUTING.md#提交代码)和 [commitlint 配置](../../../commitlint.config.js)用中文概括改动，必要时说明背景和方案。可选 scope 用小写英文和连字符表示所属包或图表，跨模块时可省略。不添加自动署名。仅要求编写提交信息时，直接返回文案，不暂存或提交。

用户授权本地提交后，核实[工作分支](../../../CONTRIBUTING.md#分支规范)、暂存区和未跟踪文件。保留已有工作，每次只提交一个逻辑变更，排除无关改动、凭证、内网信息、调试代码和意外产物。锁文件由包管理器更新。

按[验证矩阵](../../../openspec/specs/global/testing/spec.md#requirement-验证矩阵)执行适用检查，核对暂存差异后提交，不用 `--no-verify` 绕过钩子。报告提交号及剩余改动。仅在用户授权推送或操作 PR 时继续使用 [Pull Request Skill](../pull-request/SKILL.md)。
