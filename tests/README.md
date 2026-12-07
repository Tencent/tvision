# TVision 测试规范

## 目录与命名

单测跟随所属模块，放在源码旁边的 `__tests__/` 中。跨组件流程和框架封装的挂载、更新、卸载测试集中在所属子项目的 `tests/integration/`，由该子项目的 Vitest 项目运行。

| 类型 | 示例 |
| --- | --- |
| 图表单测 | `packages/tvision-charts/src/widget/chartLine/__tests__/chartLine.test.ts` |
| 通用组件单测 | `packages/tvision-charts/src/component/tooltip/__tests__/TooltipControl.test.ts` |
| 站点模块单测 | `site/src/tvision-site-components/config/__tests__/navigation.test.ts` |
| 跨图表集成测试 | `packages/tvision-charts/tests/integration/chartLifecycle.test.ts` |
| 框架封装生命周期 | `packages/tvision-charts-react/tests/integration/chartWrapper.test.ts`，Vue 封装使用同样的目录结构 |

单测文件名使用 `<源码文件名>.test.ts`，保留源码文件名的大小写。跨组件测试按流程命名，例如 `chartLifecycle.test.ts`。跨文件共享的静态数据和辅助代码放在所属项目的 `tests/fixtures/` 与 `tests/support/`。单个用例文件独用的辅助逻辑保留在该文件内。

测试工具集中放在根目录 `scripts/testing/`，本地与 CI 共用同一实现：

```text
scripts/testing/
├── run-report.mjs
├── coverage/
│   ├── report.mjs
│   └── write-ci-summary.mjs
└── pr-quality/
    ├── report.mjs
    ├── publish.mjs
    └── __tests__/
        └── pr-quality.test.mjs
```

`run-report.mjs` 编排本地合并报告；`coverage/report.mjs` 汇总组件覆盖率，`coverage/write-ci-summary.mjs` 写入 CI 摘要；`pr-quality/report.mjs` 渲染评论，`pr-quality/publish.mjs` 读取历史报告并更新原评论。工具自身的测试放在相邻的 `__tests__/`。CI 和本地可运行 `node --test scripts/testing/pr-quality/__tests__/*.test.mjs tests/performance/__tests__/*.test.mjs` 检查评论发布和性能辅助逻辑。

浏览器性能测试、计时与诊断脚本、基准管理及固定基准继续整体保留在 `tests/performance/`。发布脚本保留在 `scripts/release/`，各包构建脚本保留在所属包的 `scripts/`。所有现有 `pnpm test:*` 命令及报告输出位置不变。

## 运行测试

在仓库根目录使用 Node.js 22.12+ 和 pnpm。

| 命令 | 用途 |
| --- | --- |
| `pnpm test` | 一次性运行全部测试项目 |
| `pnpm test --project tvision-charts-react` | 只运行指定子项目，可替换为 `tvision-charts`、`tvision-charts-vue-next` 或 `tvision-site` |
| `pnpm test:watch` | 开发时监听文件变化 |
| `pnpm test:typecheck` | 检查测试、配置和导入源码的类型 |
| `pnpm test:lint` | 检查各子项目的测试代码 |
| `pnpm test:coverage` | 运行全部用例并在根目录 `coverage/` 生成覆盖率报告 |
| `pnpm test:coverage:components` | 从现有报告汇总组件行与分支覆盖率，无需重跑测试 |
| `pnpm test:perf` | 在本机 Chrome 测量各图表的代表场景 |
| `pnpm test:perf:baseline` | 跑两次性能测试，保存报告并预览固定基准 |
| `pnpm test:perf:baseline:write` | 用已保存的报告更新固定基准 |
| `pnpm test:report` | 顺序运行覆盖率、代表场景性能和压力测试，输出合并报告 |

CI 运行测试 lint、类型检查，并用 Istanbul 统计 `packages/tvision-charts/src/**/*.ts` 的覆盖率，排除 `__tests__/`。核心包的声明构建也排除 `__tests__/`。在本地运行 `pnpm test:coverage` 后，可在终端或 `coverage/index.html` 查看结果。Vitest 禁止提交带 `.only` 的用例。

## 合并输出覆盖率和压力测试

运行 `pnpm test:report`，在 `test-results/latest.md` 查看全仓和各组件覆盖率，以及代表场景和压力场景的首版基准、上次通过和本次结果。每次运行在 `test-results/runs/` 单独归档 Istanbul HTML、Vitest JSON、浏览器原始采样和命令日志。

三项顺序运行，避免互相影响浏览器计时。任一项失败时仍生成汇总并返回非零退出码。性能基准和上次通过结果仍保存在原来的浏览器配置目录。

## 本地渲染性能测试

安装 Google Chrome 后运行 `pnpm test:perf`。指定其他 Chromium 可执行文件时，用 `PERF_CHROME_PATH`。默认按图表种类跑代表场景，`pnpm test:perf --stress` 运行 10 万点、100 万点折线和万节点拓扑，`--scenario <名称>` 可以筛选场景。每个场景都在独立页面里预热，然后重复采样取中位数。

测试使用真实 Canvas，先检查图表已经绘制有效像素，再记录配置或添加耗时、首次有效绘制和 Canvas 绘制耗时。折线和拓扑另外测量缩放重绘。首次有效绘制指图表的绘制调用返回，浏览器最终呈现时间未计入。数据准备单列，不计入首次绘制。

报告写到 `tests/performance/results/`。不同 Chrome 版本、机器、样本数、场景或夹具对应独立目录。第一次整组通过会写入 `baseline.json`，之后更新 `last-pass.json`，同时保留每次的原始样本。打开 `latest.md` 对比首版、上次通过和本次结果。`PERF_RESULTS_DIR` 可以指定其他输出目录。

首次有效绘制、Canvas 绘制或缩放重绘耗时同时增加超过 15% 和 5 ms 时，该场景自动复测。复测仍超出阈值时返回非零退出码，基准和上次通过结果保持原样。画面检查失败也返回非零退出码。

### 手动更新固定性能基准

先生成并预览报告，再按需写入。

```sh
pnpm test:perf:baseline
pnpm test:perf:baseline:write
```

第一条命令顺序跑两次代表场景，将报告保存到 `test-results/baseline-candidates/representative/`。第二条直接读取这两份报告，写入 `tests/performance/ci-baselines/<配置目录>/baseline.json`。处理完整压测时，两条命令均加 `--stress`。使用已有报告时，也可直接给任一命令传入两个 JSON 路径。可用 `PERF_BASELINE_DIR` 指定其他基准目录，CI 不会自动写入。

脚本要求两份报告环境、场景和阈值一致，整组完整采样并成功。首次绘制、Canvas 绘制和缩放重绘各取两次中位数中较慢的值。任一已有指标变慢时保留整组基准。全部持平时无需写入。数据准备和配置耗时仍作为观察项。

## 编写用例

- 显式从 `vitest` 导入测试 API。默认使用 Node，需要 DOM 或依赖在加载时访问浏览器全局对象时，在文件首行添加 `// @vitest-environment jsdom`。
- 顶层 `describe` 写组件或模块名。组件测试按需用配置（`options`）、事件（`events`）、公开方法（`instanceFunctions`）和综合场景（`scenarios`）组织，按具体行为细分标线、缩放和悬停等场景。测试用「场景 + 预期行为」命名。优先断言公开输出、事件和生命周期。多个输入共享同一行为时用 `it.each`，浮点断言显式指定精度。
- 每个用例独立创建自己的状态和 DOM 容器，在钩子中卸载组件、销毁实例并恢复 spy。按需用 `vi.useFakeTimers()` 推进计时，在清理阶段调用 `vi.useRealTimers()`。
- Canvas mock 只实现当前测试需要的 API。需要验证像素、字体度量、DPR 或真实浏览器布局时，使用 Vitest Browser Mode 与 Playwright。
- 修复 bug 时，补一条能够复现问题的用例。异步操作应等待可观察的结果，例如 Vue 的 `nextTick()` 或可控计时器。

## 组件覆盖率和缺陷

- 每个图表模块（`widget/<图表>/`）的行覆盖率目标为超过 90%。通用组件（`component/<组件>/`）继续以 95% 为目标。覆盖率汇总按模块显示目标和达成状态，并单列分支覆盖率。先补数据边界、状态变化和绘制契约。一次完整图表初始化可验证的场景合并在同一个用例中，局部布局和逻辑优先直接测试对应模块。
- 共享夹具只保留断言需要的数据。地图边界夹具保存历史 GeoJSON 的四个极值点，适用于投影和外接矩形测试。
- 用稳定的缺陷标识在 `test.fails` 中保留已确认的回归用例。修复后去掉 `.fails` 并更新[已知缺陷清单](known-component-defects.md)。

## PR 测试与性能评论

CI 的覆盖率和浏览器性能在独立 job 中并行运行，包体积压缩检查也可以在独立 runner 上并行。每次 PR CI 和 `develop` 的推送 CI 都顺序执行代表场景及完整压测，并查找匹配的固定基准。本地 `pnpm test:report` 也顺序执行。每次浏览器采样由 Node.js 进程执行 30 秒超时，页面主线程卡顿时也能按时记为失败。压测失败会使性能检查失败，PR 评论仍会保留可用结果。

评论的组件表依次包含组件、首次绘制、变化、缩放重绘、变化、覆盖率、变化。主要耗时或行覆盖率有变化、场景失败或超限时显示对应组件。指标有变化时，在指标列展示上次和本次值，耗时两侧都带 ms 单位；变化列展示带正负号的绝对耗时及相对百分比，例如 `-2.20 ms / -16.92%`。覆盖率变化使用百分点，例如 `+0.16 pp`。耗时负值、覆盖率正值表示改善。持平显示 ➖，无可比数据时显示 ℹ️。折叠的「各组件行覆盖率」列出报告中的全部组件，使用相同的行覆盖率数据。完整压测单独成表，详细指标默认折叠，图例在表格下方。表格内的状态图标统一放在对应的变化列，指标值列只展示数值。固定基准超限显示 ❌，缺少基准显示「❌ 缺基准」，场景失败或超时也在变化列显示 ❌；失败标记优先于 ℹ️ 和 ➖。次要性能指标失败时，在首次绘制的变化列补充指标名称及 ❌，完整数据保留在折叠明细。变化与上次成功结果比较，浏览器版本、系统、CPU、采样配置和夹具指纹匹配时才对比性能。Istanbul HTML、Vitest JSON 和浏览器原始采样可通过运行链接下载。

即使检查失败也会上传可用数据，并更新同一条 PR 评论。缺失的报告会标明并链接日志。同仓 PR 在独立发布 job 中更新评论，fork PR 由默认分支上的发布工作流处理。覆盖率、代表场景和完整压测分别查找成功且可比的历史结果，优先使用目标分支，其次使用同仓 PR 的历史。某一项失败或跳过时，该项的历史成功结果继续保留。

固定基准保存在 `tests/performance/ci-baselines/<配置目录>/baseline.json`。仅匹配当前运行环境的场景和指标参与回退检查。首次绘制、Canvas 绘制或缩放重绘比基准同时增加超过 15% 和 5 ms，且同一指标在复测中仍超出这两个阈值时，检查失败。恰好等于阈值不算回退。CI 缺少匹配环境或任一已测指标的固定基准时失败。CI 在同一 runner 上额外采集一轮，候选报告随性能附件上传，下载后用本地基准命令核对并提交。基准不会由 CI 自动写入。新 CPU、浏览器或夹具版本需要重新采集对应基准。

旧版基准取自 PR #30 的 18 个代表场景和 4 个完成采样的压测场景，环境为 AMD EPYC 9V45、Chromium 145.0.7632.6。百万点无采样折线在该运行中超时，报告未生成中位数，待同环境成功采样后补录。原始报告保留了每次采样。[基准来源 CI](https://github.com/Tencent/tvision/actions/runs/47651413013)

Linux 上可手动执行 `pnpm test:perf --diagnose`，单独诊断百万点无采样折线。输出目录 `test-results/ci/diagnostic/` 中的 `timeline.jsonl` 记录浏览器阶段、每秒 Chromium 进程 CPU 与 RSS、可用内存和 cgroup 计数。CPU 的 100% 表示占满一个逻辑核，单个进程 RSS 可能包含共享内存。诊断有 90 秒宿主侧时限，超时仍保留采集记录。

缩放场景覆盖折线图的数据窗口、分组横向柱图的数值轴、热力图的类目窗口、地图的滚轮缩放，以及拓扑图的网络缩放。每次交互都等待实际绘制、检查 Canvas 有效像素，并校验数据窗口、数值域或地图几何结果。地图在初始化布局稳定后开始缩放计时，其他场景沿用首次绘制后的正常帧等待。折线还校验可见索引范围和实际绘制点数。双数值轴散点图当前不支持 dataZoom，HBar、泳道及其他独立布局图表没有适用的缩放接口，评论显示「不适用」。缺失的已声明缩放耗时会使场景失败。

目前仓库使用 GitHub 托管的 Ubuntu 24.04 runner。固定基准按 CPU、系统、浏览器、采样和夹具版本分别保存，CPU 不同的结果互不比较。仓库尚未注册专用 runner，因此新增环境需要先提交经过两轮采样验证的基准。

百万点无采样折线在 CI 中超过 30 秒时，会在同一 runner 上额外执行一次最多 30 秒的阶段诊断。阶段、Chromium 进程 CPU 和内存数据随性能附件的 diagnostic 目录上传，正式压测仍保持 30 秒超时。

Linux 基准按各 CPU 和夹具版本独立采集，两轮报告通过本地命令校验后提交。历史夹具的基准保留供复现，修复等待逻辑后的夹具使用独立基准，未用旧数据替代新测量。[9V45 采集来源](https://github.com/Tencent/tvision/actions/runs/47788073802)，[9V74 采集来源](https://github.com/Tencent/tvision/actions/runs/47786861091)，[Xeon 采集来源](https://github.com/Tencent/tvision/actions/runs/47789368116/attempts/2)。

EPYC 7763 的同机诊断显示，百万点无采样场景在缩放前发生了三次约 8 秒的离屏合成，而数据准备约 170 ms、像素读取约 3 ms。额外两帧等待原本用于地图初始化，却应用到了所有图表，耗尽整次场景的 30 秒预算。等待已限定为地图场景，折线保留百万点、关闭采样、像素检查及实际缩放窗口校验。[诊断运行](https://github.com/Tencent/tvision/actions/runs/47809551726)

修复等待逻辑后的夹具版本为 `e88eea923566`。EPYC 7763 已完成两轮 18 个代表场景与 5 个完整压测采样，并保存 41 个代表场景指标和 15 个压测指标的固定基准。两轮百万点无采样首次绘制中位数为 9206.40 ms、9285.90 ms，缩放重绘为 4231.30 ms、4405.90 ms，全部保留 30 秒超时。[修复后基准采集](https://github.com/Tencent/tvision/actions/runs/47811037054)

万点折线的 50.80 ms 基准与 66 ms 失败运行使用相同的组件和测试代码。原始采样存在运行波动，帧级诊断中相同事件批次也出现不同绘制耗时。同时发现独立的计时缺陷：首个缩放帧的管线矩阵尚未更新，像素检查却将该过渡帧记为完成，随后一帧才执行的断言掩盖了问题。缩放测量现要求坐标事件队列处理完毕、每条管线使用目标坐标矩阵，仍保留像素和点数校验。完成判定变更会更新夹具指纹，历史基准按原配置保留，CI 需要匹配当前夹具与 CPU 的固定基准。[原失败运行](https://github.com/Tencent/tvision/actions/runs/47812771391)，[帧级诊断](https://github.com/Tencent/tvision/actions/runs/47816444052)。

Linux 可运行 `pnpm test:perf --diagnose --scenario line-10000`。诊断保留两次预热和七次采样，timeline.jsonl 记录每一帧的矩阵是否匹配、可见索引、待处理事件以及绘制时间。诊断插桩只用于解释阶段，正式报告里的采样仍用于基准判定。

坐标矩阵完成判定修复后的夹具版本为 `df5080282a7b`。EPYC 9V74 的固定基准追加到代表场景目录 `representative-cb7e87a53953` 和压测目录 `stress-55c2c672ade4`，覆盖 18 个代表场景和 5 个压测场景。基准使用同一 runner 的两轮完整采样，每个指标取两轮中位数中的较大值，万点折线缩放重绘基准为 73.90 ms。[采集来源](https://github.com/Tencent/tvision/actions/runs/47820264469)

同一夹具 `df5080282a7b` 的 EPYC 7763 固定基准追加到 `representative-df251425424d` 和 `stress-14811e14ffcf`，同样来自一台 runner 的两轮完整采样。该 CPU 的万点折线缩放完成基准为 89.90 ms，单独与本 CPU 的后续结果比较。[采集来源](https://github.com/Tencent/tvision/actions/runs/47822364954)

同一夹具 `df5080282a7b` 的 EPYC 9V45 固定基准追加到 `representative-70ec7eeed6d4` 和 `stress-2e9246fe70c5`。来源为同一 runner 的两轮完整采样，18 个代表场景各采样 7 次、5 个压测场景各采样 3 次，没有场景错误或超时；原运行仅因缺少固定基准失败。41 个代表场景指标及 15 个压测指标均取两轮中位数中的较大值，保留历史基准及 15% 和 5 ms 的回退阈值。万点折线缩放基准为 60.70 ms，百万点无采样首次绘制为 6166.60 ms、缩放重绘为 3999.20 ms；万节点拓扑缩放两轮为 49.60 / 64.90 ms，基准取 64.90 ms。[采集来源](https://github.com/Tencent/tvision/actions/runs/47826543274)
