#!/usr/bin/env node
import { cases, runLab } from './lib/cases.mjs';
import { terminal } from './lib/copy.mjs';
import { html } from './lib/html.mjs';

const args = process.argv.slice(2);
const zh = args.includes('--zh');
const help = zh ? `用法  node lab.mjs [1|2|3|all] [--zh] [--json|--html]
默认运行全部案例。--html 输出独立网页，--json 输出实测数据。
退出码 0 表示所选误报都已复现，1 表示实验异常，2 表示参数错误。`
: `Usage  node lab.mjs [1|2|3|all] [--zh] [--json|--html]
Run all cases by default. Use --zh for Chinese, --html for an offline report,
or --json for machine-readable evidence. All output goes to stdout.
Exit 0 = all selected failures reproduced, 1 = lab error, 2 = invalid arguments.`;

const ids = args.filter(a => !a.startsWith('--'));
const flags = args.filter(a => a.startsWith('--'));
if (args.includes('--help') || args.includes('-h')) {
  console.log(help);
} else if (ids.length > 1 || (ids.length && ids[0] !== 'all' && !cases.some(c => String(c.id) === ids[0])) ||
  flags.some(a => !['--zh', '--html', '--json'].includes(a)) ||
  (args.includes('--html') && args.includes('--json'))) {
  console.error(help);
  process.exitCode = 2;
} else {
  const selected = !ids.length || ids[0] === 'all' ? cases : cases.filter(c => c.id === Number(ids[0]));
  const report = await runLab(selected);
  if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else if (args.includes('--html')) console.log(html(report, zh));
  else console.log(terminal(report, zh, process.stdout.isTTY && !('NO_COLOR' in process.env)));
  if (report.total !== report.reproduced) process.exitCode = 1;
}
