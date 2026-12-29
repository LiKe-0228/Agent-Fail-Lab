![Agent Fail Lab。前端 B 接口 A 测试通过，换成目标接口 B 才发现错误。](assets/cover.svg)

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> ·
  <a href="CHECKLIST.md">验收清单</a> ·
  <a href="CONTRIBUTING.md">贡献案例</a>
</p>

[![自动测试](https://github.com/LiKe-0228/Agent-Fail-Lab/actions/workflows/lab.yml/badge.svg)](https://github.com/LiKe-0228/Agent-Fail-Lab/actions/workflows/lab.yml)
[![MIT](https://img.shields.io/badge/license-MIT-166448)](LICENSE)

# Agent Fail Lab · AI 编程翻车实验室

AI 改完结账功能，跑了一遍测试。预期金额 **100**，实际返回 **100**。你放心上线了。

用户看到的却是 **999**。

测试确实打开了新版页面。可它请求的是旧版接口，金额断言自然通过了。

**亲手复现三次“测试全绿，功能却坏了”。** 每个案例都跑一次原检查，找出漏掉的问题，再用对照实验抓住它。无需 AI 账号、API Key 或 npm 安装。

## 一次跑完三个案例

使用 Node.js 22 或更高版本，支持装有 Bash 和 `tail` 的 macOS、Linux 和 WSL。

```bash
git clone https://github.com/LiKe-0228/Agent-Fail-Lab.git
cd Agent-Fail-Lab
node lab.mjs --zh
```

第一个案例在 `127.0.0.1` 临时启动四个 HTTP 服务，端口由系统分配，运行结束后自动关闭。第二个案例调用 Bash。第三个只用 JavaScript。克隆后可以全程离线运行。

```text
01  页面对了，接口却连错了
  PASS    UI B / API A 返回了预期金额 100。
  MISSED  预期访问接口 B，实际访问了 A。
  CHECK   UI B / API B 返回 999，金额断言失败。
  FIX     分别核对页面和接口的版本。缺少版本标记时，报告无法确认。
```

看到 **`3/3 个误报案例已复现。`**，说明实验成功抓到了三次误判。示例代码故意保留了缺陷，运行范围仅限仓库里的样例，不扫描你的项目，也不对模型打分。

## 挑一个试试

| 单独运行 | 当时看到的结果 | 实际发生的事 |
| --- | --- | --- |
| `node lab.mjs 1 --zh` | [结账金额正确](cases/01-wrong-server/index.mjs) | 前端连到了另一版接口 |
| `node lab.mjs 2 --zh` | [命令退出码为零](cases/02-hidden-exit/pipeline.bash) | 测试进程失败，只显示了最后一行 |
| `node lab.mjs 3 --zh` | [回归测试通过](cases/03-weak-test/checks.mjs) | 带着原来的 Bug 跑一遍也通过 |

### 01 · 回应请求的是哪个接口？

两个工作目录即使用不同端口启动前端，也可能连到同一个后端。实验把前端固定在 B，只切换它请求的接口。

| 前端 | 接口 | 金额 | 金额断言 | 核对目标版本 B / B |
| --- | --- | ---: | --- | --- |
| B | A | 100 | 通过 | 接口版本错误 |
| B | B | 999 | 失败 | 版本一致 |

**带回项目试试。** 在测试环境中，为每个服务加版本标记。从实际响应里取出标记，用[这段检查函数](cases/01-wrong-server/guard.mjs)逐一核对。各服务可以有不同的预期版本。代理层如果给所有响应统一写入前端版本，就会把接口连错的问题藏起来。

案例灵感来自 [Reddit 并行开发讨论](https://www.reddit.com/r/ChatGPTCoding/comments/1wrvhfb/git_worktrees_solved_our_parallelagent_file/) 和 [Claude Code 预览服务问题反馈](https://github.com/anthropics/claude-code/issues/63008)。

### 02 · 退出码是谁的？

测两件商品时失败，测一件时通过。下面两组命令最后都显示 `PASS one item`。在仓库根目录用 Bash 试一下。

```bash
( set +o pipefail; node cases/02-hidden-exit/suite.mjs | tail -n 1 )
echo "$?"  # 0

( set -o pipefail; node cases/02-hidden-exit/suite.mjs | tail -n 1 )
echo "$?"  # 1
```

**带回项目试试。** 在 Bash 管道前开启 `pipefail`，及时读取退出码，并保留完整日志。[实验脚本](cases/02-hidden-exit/pipeline.bash)同时记录了两个进程和整个管道的退出码。如果你的 Shell 遇错就退出，直接运行 `node lab.mjs 2 --zh` 即可。

案例灵感来自 [Claude Code 用户关于管道和旧测试结果的反馈](https://github.com/anthropics/claude-code/issues/104504)。

### 03 · 这个测试能抓住原来的 Bug 吗？

满 100 免邮。[旧版代码](cases/03-weak-test/before.mjs)写的是 `>`，[新版](cases/03-weak-test/after.mjs)改成了 `>=`。

| 用同一组输入分别跑两版代码 | 修复前 | 修复后 |
| --- | --- | --- |
| 99、101 | 通过 | 通过 |
| 99、**100**、101 | 失败，收取 5 元 | 通过，运费为 0 |

**带回项目试试。** 把同一个回归测试放到新旧两版代码上运行。检查旧版是否因为原缺陷而失败。依赖缺失、环境启动失败等情况都不能证明这个测试有效。

案例灵感来自 [Bluefin 关于修复前验证的讨论](https://github.com/ublue-os/bluefin/discussions/4726)。

## 用在下一次代码验收里

把[三条验收问题](CHECKLIST.md)复制到项目的 Agent 指令文件中。下次 AI 说“测试已通过”，让它一起给出证据。

```bash
node lab.mjs --zh --html > report.html   # 本地打开，展开查看实测数据
node lab.mjs --json                      # 输出机器可读的证据
node lab.mjs 2                           # 单独运行案例 2，英文输出
node --test test/*.test.mjs              # 检查实验本身
```

HTML 报告可随时切换中英文。退出码 `0` 表示所选案例全部复现，`1` 表示实验异常，`2` 表示参数错误。禁止监听本机端口、缺少 Bash 等情况会明确报错。受限环境中可单独运行案例 3。

## 你遇到过第四种情况吗？

欢迎[提交案例线索](https://github.com/LiKe-0228/Agent-Fail-Lab/issues/new?template=new-case.yml)，也可以按[贡献指南](CONTRIBUTING.md)提交最小复现。请说明哪一步看似成功、它漏掉了什么，以及怎样才能发现这个问题。

本项目依据公开讨论中的故障模式独立编写模拟案例。实验结果不能用来估计真实发生率，也不能用来评价某个特定模型。

[MIT 许可证](LICENSE)
