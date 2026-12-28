# TVision AI 阅读入口

按下表选择任务入口。通过 [OpenSpec 索引](openspec/README.md) 定位相关能力规格和已确认的变更。

| 任务                    | 读取入口                                                   |
| ----------------------- | ---------------------------------------------------------- |
| 需求分析                | [分析角色](.agents/roles/requirement-analyzer.md)          |
| 开始变更                | [Start Skill](.agents/skills/start/SKILL.md)               |
| 实现                    | [实现角色](.agents/roles/implementer.md)                   |
| 排障                    | [排障角色](.agents/roles/debug-investigator.md)            |
| 本地审查或 PR 评审      | [Review Skill](.agents/skills/code-review-skill/SKILL.md)  |
| 独立复核                | [复核角色](.agents/roles/quality-gate-keeper.md)           |
| 编写提交信息或本地提交  | [Commit Skill](.agents/skills/commit-message/SKILL.md)     |
| 推送分支、创建或更新 PR | [Pull Request Skill](.agents/skills/pull-request/SKILL.md) |

角色是共享阅读指引。支持委派时可将对应文件交给子 Agent；否则在当前会话直接读取。工具未自动发现 Skill 时，按链接读取其 `SKILL.md`。
