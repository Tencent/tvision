---
name: commit-message
description: >-
  按本仓库的 Conventional Commits 约定生成 git 提交信息。当用户要求提交代码、commit、
  生成 commit message、写提交信息时使用。覆盖场景包括："帮我提交"、"commit"、
  "生成提交信息"、"写 commit message"、"提交代码"。
user-invocable: true
argument-hint: "[commit message 或留空自动生成]"
---

根据当前变更范围和[协作与提交要求](../../../openspec/specs/global/collaboration/spec.md)生成提交信息。
