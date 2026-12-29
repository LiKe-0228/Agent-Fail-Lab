import assert from 'node:assert/strict';
import { shipping as before } from './before.mjs';
import { shipping as after } from './after.mjs';
import { weak, regression } from './checks.mjs';

function probe(check, shipping) {
  try {
    check(shipping);
    return 'pass';
  } catch (error) {
    // A missing dependency or an unrelated crash is not a successful reproduction.
    if (!(error instanceof assert.AssertionError)) throw error;
    assert.match(error.message, /free shipping at exactly 100/);
    assert.equal(error.actual, 5);
    assert.equal(error.expected, 0);
    return 'fail';
  }
}

export function run() {
  const matrix = {
    weak: { before: probe(weak, before), after: probe(weak, after) },
    regression: { before: probe(regression, before), after: probe(regression, after) },
    at100: { before: before(100), after: after(100) },
  };
  assert.deepEqual(matrix.weak, { before: 'pass', after: 'pass' });
  assert.deepEqual(matrix.regression, { before: 'fail', after: 'pass' });
  assert.deepEqual(matrix.at100, { before: 5, after: 0 });
  return matrix;
}
