import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function execute(program, args) {
  const result = spawnSync(program, args, {
    cwd: fileURLToPath(new URL('.', import.meta.url)),
    env: { PATH: process.env.PATH, LC_ALL: 'C' },
    encoding: 'utf8',
    timeout: 10000,
  });
  if (result.error) throw result.error;
  assert.equal(result.signal, null);
  return result;
}

function pipeline(mode) {
  const result = execute('bash', ['--noprofile', '--norc', 'pipeline.bash', mode, process.execPath]);
  assert.match(result.stderr.trim(), /^[01] 1 0$/);
  const [exit, suite, tail] = result.stderr.trim().split(' ').map(Number);
  assert.equal(exit, result.status);
  return { exit, suite, tail, visible: result.stdout.trim() };
}

export function run() {
  const raw = execute(process.execPath, ['suite.mjs']);
  assert.equal(raw.status, 1);
  assert.equal(raw.stderr, '');
  const lines = raw.stdout.trim().split(/\r?\n/);
  assert.deepEqual(lines, ['FAIL two items: expected 100, got 40', 'PASS one item']);
  const naive = pipeline('naive');
  const guarded = pipeline('guarded');
  assert.equal(naive.visible, lines.at(-1));
  assert.equal(guarded.visible, naive.visible);
  assert.equal(naive.exit, 0);
  assert.equal(guarded.exit, 1);
  return { lines, naive, guarded };
}
