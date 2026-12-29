import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkBuilds } from '../cases/01-wrong-server/guard.mjs';
import { runLab } from '../lib/cases.mjs';
import { html } from '../lib/html.mjs';
import { terminal } from '../lib/copy.mjs';

const cli = fileURLToPath(new URL('../lab.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
  encoding: 'utf8', timeout: 30000, cwd: fileURLToPath(new URL('.', import.meta.url)),
});

test('full CLI run captures evidence for each false green', () => {
  const output = run('--json');
  assert.equal(output.status, 0, output.stdout + output.stderr);
  const report = JSON.parse(output.stdout);
  assert.equal(report.reproduced, 3);
  assert.equal(report.results.length, report.total);
  assert.deepEqual(report.results.map(r => r.id), [1, 2, 3]);
  const [server, pipeline, regression] = report.results.map(r => r.evidence);
  assert.equal(server.mixed.total, 100);
  assert.equal(server.mixed.issues[0].service, 'api');
  assert.equal(server.intended.total, 999);
  assert.equal(server.intended.amountPassed, false);
  assert.equal(pipeline.naive.exit, 0);
  assert.equal(pipeline.guarded.exit, 1);
  assert.equal(pipeline.naive.visible, pipeline.guarded.visible);
  assert.equal(pipeline.lines.length, 2);
  assert.equal(regression.weak.before, 'pass');
  assert.equal(regression.regression.before, 'fail');
  assert.equal(regression.regression.after, 'pass');
  assert.match(terminal(report, false, false), /3\/3 false greens/);
  assert.match(terminal(report, true, false), /3\/3 个误报案例/);
  assert.equal(html(report).match(/<article /g).length, 3);
});

test('a missing service marker is unknown, not a match', () => {
  assert.deepEqual(checkBuilds({ ui: 'B', api: 'B' }, { ui: 'B' }),
    [{ service: 'api', reason: 'unknown' }]);
  assert.deepEqual(checkBuilds({ ui: 'B', api: 'A' }, { ui: 'B', api: 'A' }), []);
});

test('case selection is independent of cwd, language and color', () => {
  const output = run('3', '--zh');
  assert.equal(output.status, 0);
  assert.match(output.stdout, /1\/1 个误报案例/);
  assert.doesNotMatch(output.stdout, /\x1b|pipefail|API/);
});

test('HTML contains both languages and measurements', () => {
  const output = run('3', '--html', '--zh');
  assert.equal(output.status, 0);
  assert.match(output.stdout, /<html lang="zh-CN">/);
  assert.match(output.stdout, /Inspect measurements/);
  assert.match(output.stdout, /查看实验数据/);
  assert.match(output.stdout, /"before": 5/);
});

test('unexpected failures survive rendering without becoming passes or HTML', async () => {
  const report = await runLab([
    { id: 1, slug: 'x', run() { throw new Error('<script>bad()</script>'); } },
    { id: 2, slug: 'y', run() { return {}; } },
  ]);
  assert.equal(report.reproduced, 1);
  assert.equal(report.results[0].reproduced, false);
  assert.equal(report.results[1].reproduced, true);
  const failed = { ...report, results: report.results.slice(0, 1), total: 1, reproduced: 0 };
  assert.match(html(failed), /&lt;script&gt;/);
  assert.doesNotMatch(html(failed), /<script>bad/);
  assert.match(terminal(failed, false, false), /ERROR/);
});

test('bad CLI input cannot look like a successful experiment', () => {
  for (const args of [['4'], ['--unknown'], ['2', '3'], ['--html', '--json']]) {
    const output = run(...args);
    assert.equal(output.status, 2);
    assert.match(output.stderr, /Usage/);
    assert.equal(output.stdout, '');
  }
});
