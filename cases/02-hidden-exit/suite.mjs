// A tiny test runner that keeps going after a failure.
import assert from 'node:assert/strict';

function price(items) {
  return items[0]; // Deliberate bug: ignores the rest of the cart.
}

for (const [name, items, expected] of [
  ['two items', [40, 60], 100],
  ['one item', [100], 100],
]) {
  try {
    assert.equal(price(items), expected);
    console.log('PASS ' + name);
  } catch (error) {
    if (!(error instanceof assert.AssertionError)) throw error;
    console.log('FAIL ' + name + ': expected ' + expected + ', got ' + error.actual);
    process.exitCode = 1;
  }
}
