# Before saying “all tests passed”

Copy the following block into your project instructions or paste it into a code review. Apply the relevant questions. Leave unknowns explicit.

```text
For each claim that a fix works, include the command and the evidence.

1. Target — Which code answered?
   For a live test, compare expected and observed builds for each relevant
   service. If you can only verify a URL or a port, say which build is unknown.

2. Result — Which process succeeded?
   Report the test runner's exit status and the number of tests that ran.
   Keep the full output. In Bash, enable pipefail before filtering logs.
   If you ran a subset or no tests, say so.

3. Regression — Can the test see the original failure?
   When feasible, run the same test on the old and new code in isolation.
   Give the exact assertion that failed before and passed after. Distinguish
   setup errors from the original defect. Preserve local work.

Finish with what remains unverified. Omit secrets and private paths.
```

## 在汇报“测试已通过”之前

把下面这段复制到项目指令文件中，或者在代码评审时直接发给 Agent。只回答与任务有关的问题，无法验证的地方要写明。

```text
汇报修复结果时，给出运行命令和对应证据。

1. 测试目标
   测试运行中的服务时，逐个比较预期版本与实际响应版本。
   如果只确认了 URL 或端口，列出尚未确认版本的服务。

2. 测试结果
   报告测试进程的退出码和实际运行的测试数量，保留完整输出。
   在 Bash 中过滤日志前启用 pipefail。如果只跑了一部分或根本没有运行，请写清楚。

3. 回归验证
   条件允许时，把同一个测试分别跑在隔离的新旧版本上，保护本地未提交的改动。
   指出修复前失败、修复后通过的具体断言。区分原缺陷与环境错误。

最后列出仍未验证的部分。省略密钥、凭据和私有路径。
```

[English](README.md) · [简体中文](README.zh-CN.md)
