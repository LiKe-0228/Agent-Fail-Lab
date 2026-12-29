// The terminal and the offline report describe the same measurements.
export function describe(result, zh) {
  const pick = (en, cn) => zh ? cn : en;
  const titles = [
    pick('Right page, wrong API', '页面对了，接口却连错了'),
    pick('A failure hidden by tail', '最后一行把失败藏住了'),
    pick('A test that passes before the fix', '修复之前就能通过的回归测试'),
  ];
  const title = titles[result.id - 1];
  if (!result.reproduced) return { title, error: result.error };
  const data = result.evidence;
  switch (result.id) {
    case 1: {
      const { mixed, intended } = data;
      const builds = x => 'UI ' + x.builds.ui + ' / API ' + x.builds.api;
      const issue = mixed.issues[0];
      return {
        title,
        claim: pick('“I tested the new checkout.”', '“新版结账功能测过了。”'),
        pass: pick(builds(mixed) + ' returned the expected ' + mixed.total + '.',
          builds(mixed) + ' 返回了预期金额 ' + mixed.total + '。'),
        reveal: pick('Expected API ' + issue.wanted + ', reached API ' + issue.actual + '.',
          '预期访问接口 ' + issue.wanted + '，实际访问了 ' + issue.actual + '。'),
        check: pick(builds(intended) + ' returned ' + intended.total + '. The amount check failed.',
          builds(intended) + ' 返回 ' + intended.total + '，金额断言失败。'),
        fix: pick('Check the build ID on both responses. Treat a missing ID as unknown.',
          '分别核对页面和接口的版本。缺少版本标记时，报告无法确认。'),
      };
    }
    case 2: {
      const { lines, naive, guarded } = data;
      return {
        title,
        claim: pick('“The test command exited successfully.”', '“测试命令正常退出了。”'),
        pass: pick('Last line “' + naive.visible + '” · pipeline exit ' + naive.exit,
          '末行显示 “' + naive.visible + '” · 管道退出码为 ' + naive.exit),
        reveal: pick(lines[0] + '. The runner exited ' + naive.suite + '.',
          '两件商品应为 100，实际为 40。测试进程退出码为 ' + naive.suite + '。'),
        check: pick('With pipefail, same last line, pipeline exit ' + guarded.exit + '.',
          '启用 pipefail 后，最后一行没变，管道退出码变成了 ' + guarded.exit + '。'),
        fix: pick('In Bash, set -o pipefail before the pipeline. Keep the full log for diagnosis.',
          '在 Bash 管道前加 set -o pipefail，同时保留完整日志供排查。'),
      };
    }
    case 3: {
      const { at100 } = data;
      return {
        title,
        claim: pick('“The new test covers the fix.”', '“新测试能防止这个问题再次出现。”'),
        pass: pick('99 and 101 passed on both revisions.', '测 99 和 101，修复前后都通过。'),
        reveal: pick('At exactly 100, the old code charged ' + at100.before + ' for shipping.',
          '满 100 应免邮，旧代码却收取了 ' + at100.before + ' 的运费。'),
        check: pick('Adding 100 failed before the fix and passed after it. Shipping is now ' + at100.after + '.',
          '加测 100 后，旧版失败，新版通过。新版运费为 ' + at100.after + '。'),
        fix: pick('Run the same regression test on both revisions. Verify the original failure reason.',
          '把同一个回归测试分别跑在新旧代码上，检查旧版是否因原来的缺陷失败。'),
      };
    }
    default: throw new Error('Missing case description');
  }
}

export function terminal(report, zh, color) {
  const paint = (n, str) => color ? '\x1b[' + n + 'm' + str + '\x1b[0m' : str;
  const lines = [paint(1, 'Agent Fail Lab') + '  /  ' + report.node];
  for (const result of report.results) {
    const d = describe(result, zh);
    lines.push('', paint(1, '0' + result.id + '  ' + d.title));
    if (!result.reproduced) {
      lines.push(paint(31, '  ERROR   ') + d.error);
      continue;
    }
    lines.push(paint(32, '  PASS    ') + d.pass,
      paint(33, '  MISSED  ') + d.reveal,
      paint(36, '  CHECK   ') + d.check,
      '  FIX     ' + d.fix);
  }
  lines.push('', report.reproduced + '/' + report.total +
    (zh ? ' 个误报案例已复现。' : ' false greens reproduced.'));
  return lines.join('\n');
}
