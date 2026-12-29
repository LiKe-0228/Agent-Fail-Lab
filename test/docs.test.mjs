import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { cases } from '../lib/cases.mjs';
import { terminal } from '../lib/copy.mjs';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');

test('all relative Markdown and HTML links resolve locally', () => {
  for (const name of ['README.md', 'README.zh-CN.md', 'CONTRIBUTING.md', 'CHECKLIST.md']) {
    for (const match of read(name).matchAll(/(?:\]\(|href=")([^")]+)[")]/g)) {
      const href = match[1];
      if (href.startsWith('https://')) continue;
      assert.ok(existsSync(new URL(href, root)), name + ' -> ' + href);
    }
  }
});

test('both README examples match live output and link every case', async () => {
  const first = cases[0];
  const evidence = await first.run();
  const report = { results: [{ ...first, reproduced: true, evidence }], total: 1, reproduced: 1 };
  for (const zh of [false, true]) {
    const doc = read(zh ? 'README.zh-CN.md' : 'README.md');
    const snippet = terminal(report, zh, false).split('\n\n')[1];
    assert.ok(doc.includes(snippet), snippet);
    for (const { slug } of cases) assert.ok(doc.includes('cases/' + slug + '/'), slug);
  }
});
