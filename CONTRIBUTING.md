# Contribute a case · 贡献案例

A useful case changes one thing and makes a misleading result visible. You can start with an [issue](https://github.com/LiKe-0228/Agent-Fail-Lab/issues/new?template=new-case.yml). English and Chinese are both welcome.

## What qualifies?

- A plausible check passes on a deliberately broken fixture.
- A control exposes the same defect. Record the actual output, status, or assertion.
- The example runs locally without credentials, external services, or model calls.
- Use original synthetic data. Exclude private source, session transcripts, personal information, and credentials.
- Cite a public discussion if it inspired you. Describe observed behavior separately from your interpretation.

## Pull request recipe

1. Create `cases/04-short-name/index.mjs`. Export `run()` returning JSON-safe measurements. An async function is fine. Assert both the misleading pass and the specific failure. Throw on unexpected errors.
2. Use temporary resources, bind any servers to `127.0.0.1` on port 0, set timeouts, and clean up in `finally`. Never modify the caller's project or shell configuration.
3. Register the case in `lib/cases.mjs`. Add its English and Chinese explanations in `lib/copy.mjs` and update the usage text in `lab.mjs`.
4. Update both READMEs and the expected results in `test/`. Include a control that fails if your fixture stops reproducing the bug.
5. Run the commands below. Include a short explanation of what changed and why the control catches it.

```bash
node lab.mjs
node lab.mjs --zh
node lab.mjs --json
node --test test/*.test.mjs
```

## 如何贡献

可以先[提交线索](https://github.com/LiKe-0228/Agent-Fail-Lab/issues/new?template=new-case.yml)。欢迎使用中文或英文。理想的案例只改一个条件，就能揭示一次误判。

- 保留能通过的原检查，用对照实验暴露同一个缺陷，记录具体输出、退出码或断言。
- 使用原创虚构数据。无需外部服务、密钥或模型调用。请移除私有代码、会话记录和个人信息。
- 标注启发你的公开讨论，区分观察结果与个人推断。
- 在 `cases/04-short-name/index.mjs` 导出 `run()`，返回可序列化的数据。验证原检查通过和对照失败的具体原因。遇到其他错误应抛出异常。
- 只用临时资源。本地服务绑定 `127.0.0.1` 的随机端口，设置超时，在 `finally` 中清理。不要更改调用者的项目和 Shell 配置。
- 在 `lib/cases.mjs` 注册新案例，在 `lib/copy.mjs` 补齐双语说明，同步更新 `lab.mjs` 帮助、两份 README 和测试。运行上面的四条命令后提交。

[MIT License](LICENSE)
