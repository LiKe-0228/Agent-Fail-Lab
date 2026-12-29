![Agent Fail Lab. All tests passed. What broke? UI B passes against API A and fails against API B.](assets/cover.svg)

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a> ·
  <a href="CHECKLIST.md">Agent checklist</a> ·
  <a href="CONTRIBUTING.md">Contribute a case</a>
</p>

[![Lab](https://github.com/LiKe-0228/Agent-Fail-Lab/actions/workflows/lab.yml/badge.svg)](https://github.com/LiKe-0228/Agent-Fail-Lab/actions/workflows/lab.yml)
[![MIT](https://img.shields.io/badge/license-MIT-166448)](LICENSE)

# Agent Fail Lab

Your coding agent changed checkout. The test expects **100**. It got **100**. You ship.

Customers see **999**.

The test opened the new page, which still called the old API. The assertion was correct. The request went to the wrong place.

**Reproduce three ways a passing check can hide a bug.** Each case runs a real check, exposes what it missed, and runs a control that catches the problem. No AI account, API key, or npm install required.

## Run all three

Use Node.js 22+ on macOS, Linux, or WSL with Bash and `tail`.

```bash
git clone https://github.com/LiKe-0228/Agent-Fail-Lab.git
cd Agent-Fail-Lab
node lab.mjs
```

The first case starts four short-lived HTTP servers on `127.0.0.1` using OS-assigned ports. The second runs Bash. The third is pure JavaScript. After cloning, all three run offline.

```text
01  Right page, wrong API
  PASS    UI B / API A returned the expected 100.
  MISSED  Expected API B, reached API A.
  CHECK   UI B / API B returned 999. The amount check failed.
  FIX     Check the build ID on both responses. Treat a missing ID as unknown.
```

**`3/3 false greens reproduced.`** means the lab caught every misleading result. The fixtures contain intentional bugs. The lab does not inspect your code or rate an AI model.

## Pick a failure

| Run one | What looked green | What actually happened |
| --- | --- | --- |
| `node lab.mjs 1` | [The checkout total was correct](cases/01-wrong-server/index.mjs) | The UI and API came from different builds. |
| `node lab.mjs 2` | [The shell returned zero](cases/02-hidden-exit/pipeline.bash) | The test process failed. Only the last line was visible. |
| `node lab.mjs 3` | [The regression test passed](cases/03-weak-test/checks.mjs) | It also passed with the bug still present. |

### 01 · Which API answered?

Two copies of a project can share a backend even if they have separate frontend ports. The lab keeps the UI at B and changes only its upstream.

| UI | API | Amount | Amount check | Expected builds B / B |
| --- | --- | ---: | --- | --- |
| B | A | 100 | Pass | Wrong API |
| B | B | 999 | Fail | Match |

**Take it with you.** Add a test-only build marker to each service. Read it from the actual responses. Use [the small guard](cases/01-wrong-server/guard.mjs) to check each marker against an independent expectation. A shared backend can have its own expected ID. A proxy that stamps every response with the UI version defeats this check.

Inspired by a [worktree discussion](https://www.reddit.com/r/ChatGPTCoding/comments/1wrvhfb/git_worktrees_solved_our_parallelagent_file/) and a [preview server report](https://github.com/anthropics/claude-code/issues/63008).

### 02 · Whose exit code did you read?

The two-item test fails. The one-item test passes. Both commands below print `PASS one item`. Run them in Bash from the repo root.

```bash
( set +o pipefail; node cases/02-hidden-exit/suite.mjs | tail -n 1 )
echo "$?"  # 0

( set -o pipefail; node cases/02-hidden-exit/suite.mjs | tail -n 1 )
echo "$?"  # 1
```

**Take it with you.** Set `pipefail` before the pipeline and inspect its status immediately. Keep the full log. [The experiment](cases/02-hidden-exit/pipeline.bash) captures both component statuses and the pipeline status together. If your shell exits on failure, run `node lab.mjs 2` instead.

Inspired by a [report of stale and piped test results](https://github.com/anthropics/claude-code/issues/104504).

### 03 · Could this test ever catch the bug?

Shipping is free at 100 and above. [The old function](cases/03-weak-test/before.mjs) uses `>`. [The fix](cases/03-weak-test/after.mjs) uses `>=`.

| Identical test inputs | Before fix | After fix |
| --- | --- | --- |
| 99, 101 | Pass | Pass |
| 99, **100**, 101 | Fail · charged 5 | Pass · charged 0 |

**Take it with you.** Run the same regression test against both revisions. Check that the old failure matches the reported defect. A broken setup or a missing module proves nothing about the fix.

Inspired by [Bluefin's fail-on-base discussion](https://github.com/ublue-os/bluefin/discussions/4726).

## Bring it into a review

Copy the [three verification questions](CHECKLIST.md) into your agent instructions. Ask for evidence before accepting “all tests passed.”

```bash
node lab.mjs --html > report.html   # Open locally and expand the measurements
node lab.mjs --json                 # Structured evidence for scripts
node lab.mjs 2 --zh                 # Chinese output for one case
node --test test/*.test.mjs         # Check the lab itself
```

The HTML report includes both languages. Exit codes are `0` for a successful reproduction of every selected case, `1` for a lab error, and `2` for invalid arguments. A blocked local port or missing shell is an error. You can run case 3 in a restricted environment.

## Have a fourth case?

[Describe a misleading pass](https://github.com/LiKe-0228/Agent-Fail-Lab/issues/new?template=new-case.yml) or [contribute a small reproduction](CONTRIBUTING.md). The most useful example includes a check that passes, a defect it misses, and a second check that exposes it.

These examples are original, synthetic reproductions of failure patterns discussed in public. They make no claim about the frequency of a failure or the behavior of any specific model.

[MIT License](LICENSE)
