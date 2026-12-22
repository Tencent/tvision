# TVision Charts 发版与更新日志指南

## 维护者如何发版

1. **创建分支。** 从最新的 `develop` 创建 `release/x.y.z` 分支，将 `x.y.z` 替换为本次版本号。
2. **提交发版 PR。** 只修改根目录 `package.json` 的 `version`，提交并推送到本仓库，从 `release/x.y.z` 向 `develop` 发起 PR。机器人会将四个发布包的版本同步到根版本并提交到该分支。仅推送分支或从 fork 提交 PR 不会触发同步。
3. **确认发布日志。** 核对机器人评论中的各包日志，按需修改后删除首行提示，保存评论。机器人会更新各包的 `CHANGELOG.md` 并清理暂存日志。
4. **合并 PR。** 确认四个包的版本和日志正确，待检查和评审通过后合并。合并后 GitHub Actions 自动构建并发布到 npm，无需本地发布。

稳定版使用 `latest` 标签。有发布日志时，机器人会创建 GitHub Release，随后将 `develop` 合并到 `main` 更新官网。预发布版使用 `alpha`、`beta`、`rc` 等标签，不创建 GitHub Release。

## 普通 PR 如何填写更新日志

在 PR 模板的「📝 更新日志」中，按包填写用户能感知的变化，每条一行。核心包的日志会自动同步到三个封装包，只需写一次。

```md
#### tvision-charts

- feat(bar): 新增柱状图堆叠配置
- fix(line): 修复折线图数据为空时的报错
```

- 无需记录时，勾选「本条 PR 不需要纳入 Changelog」。
- 有权限的维护者批准 PR 或评论 `/changelog` 后，机器人会暂存日志。
- 合并后发现漏写时，补全原 PR 描述并请维护者评论 `/changelog`，机器人会创建补充日志的 PR。
